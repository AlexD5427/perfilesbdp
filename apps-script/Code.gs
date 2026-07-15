/**
 * ============================================================================
 *  PERFIL DE CARGO · Banco de Desarrollo Productivo BDP S.A.M.
 *  Backend de Google Apps Script — API JSON (v4, robusta)
 * ----------------------------------------------------------------------------
 *  Publica los datos de la pestaña "perfil_cargo_bdp" como JSON para que el
 *  frontend Next.js (en Vercel) los consuma.
 *
 *  ¿POR QUÉ ESTA VERSIÓN ARREGLA "NO EXTRAE NADA"?
 *   1) Cada campo acepta VARIOS nombres de cabecera posibles (alias). Si tu hoja
 *      usa "puesto", "cargo", "puesto_bdp", etc., igual lo encuentra.
 *   2) Las imágenes se detectan escaneando CUALQUIER cabecera que empiece por
 *      "link_img" / "imagen" / "img" y termine en número (1..10), sin importar
 *      mayúsculas, tildes, espacios ni guiones.
 *   3) Modo diagnóstico: abre la URL con  ?debug=1  para ver EXACTAMENTE qué
 *      cabeceras detectó y qué valores leyó. Así sabes si el problema es el
 *      nombre de una columna.
 *
 *  ⚠️ CAUSA MÁS COMÚN DEL PROBLEMA: no volver a IMPLEMENTAR.
 *     Apps Script sirve la ÚLTIMA versión *implementada*, no el código guardado.
 *     Tras pegar este código:  Implementar ▸ Gestionar implementaciones ▸ (lápiz)
 *     ▸ Versión: "Nueva versión" ▸ Implementar.  (o crea una Nueva implementación)
 *
 *  PUBLICACIÓN (primera vez):
 *     Implementar ▸ Nueva implementación ▸ Aplicación web
 *       - Ejecutar como: Yo (tu cuenta)
 *       - Quién tiene acceso: Cualquier persona   ← IMPORTANTE (no "con cuenta de Google")
 *     Copia la URL /exec y ponla en el frontend como APPS_SCRIPT_URL.
 * ============================================================================
 */

var CONFIG = {
  // '' = usar la hoja enlazada (activa). Si el proyecto es INDEPENDIENTE,
  // deja aquí el ID de tu hoja (el tramo entre /d/ y /edit de la URL).
  SPREADSHEET_ID: '1E9tHXsEEClAgHiVJcleGN6AxdSvEWW5_ITjTewEyO7E',
  SHEET_NAME: 'perfil_cargo_bdp',
  CACHE_SEGUNDOS: 20,
  MAX_IMAGENES: 10,
};

/**
 * Alias de cabeceras por campo lógico. Se comparan NORMALIZADOS (sin tildes,
 * en minúsculas, con "_" como separador). El primero que exista en la hoja gana.
 */
var ALIAS = {
  puesto: ['puesto_bdp', 'puesto', 'cargo', 'nombre_cargo', 'nombre_del_cargo'],
  area: ['area_cargo', 'area', 'area_bdp'],
  gestion: ['gestion_bdp', 'gestion', 'gestion_area'],
  formacion_principal: ['formacion_principal', 'formacion_academica', 'formacion'],
  formacion_complementaria: ['formacion_complementaria', 'formacion_comple', 'complementaria'],
  experiencia_general: ['experiencia_general', 'exp_general'],
  experiencia_especifica: ['experiencia_especifica', 'exp_especifica', 'experiencia_espec'],
  conocimientos_tecnicos: ['conocimientos_tecnicos', 'conoc_tecnicos', 'tecnicos'],
  conocimientos_genericos: ['conocimientos_genericos', 'conoc_genericos', 'genericos'],
  link: ['link_evaluar', 'link', 'url_postular', 'enlace', 'postular', 'link_postulacion'],
  convocatoria: ['convocatoria', 'titulo_convocatoria', 'nombre_convocatoria'],
};

/** Punto de entrada. ?fila=N (fila de datos) · ?debug=1 (diagnóstico). */
function doGet(e) {
  var datos = obtenerPerfil(e);
  return ContentService.createTextOutput(JSON.stringify(datos)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function obtenerPerfil(e) {
  var fila = 1;
  var debug = false;
  if (e && e.parameter) {
    if (e.parameter.fila) fila = Math.max(1, parseInt(e.parameter.fila, 10) || 1);
    if (e.parameter.debug) debug = String(e.parameter.debug) === '1';
  }

  // El modo debug NO usa caché (siempre queremos el estado actual).
  if (!debug) {
    var cache = CacheService.getScriptCache();
    var clave = 'perfil_json_v4_' + fila;
    var enCache = cache.get(clave);
    if (enCache) {
      try {
        return JSON.parse(enCache);
      } catch (err) {
        /* caché corrupta: recalcular */
      }
    }
    var resultado = leerHoja(fila, false);
    try {
      cache.put(clave, JSON.stringify(resultado), CONFIG.CACHE_SEGUNDOS);
    } catch (err) {
      /* ignore */
    }
    return resultado;
  }

  return leerHoja(fila, true);
}

/** Abre la hoja y extrae la fila indicada (una sola lectura). */
function leerHoja(fila, debug) {
  var vacio = perfilVacio();

  try {
    var ss = CONFIG.SPREADSHEET_ID
      ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();

    if (!ss) {
      vacio.error =
        'No se encontró la hoja de cálculo. Si el proyecto es independiente, ' +
        'pon el ID en CONFIG.SPREADSHEET_ID.';
      return vacio;
    }

    var hoja = ss.getSheetByName(CONFIG.SHEET_NAME);
    if (!hoja) {
      // Ayuda: enumera las pestañas disponibles para diagnóstico.
      var nombres = ss.getSheets().map(function (s) {
        return s.getName();
      });
      vacio.error =
        'No existe la pestaña "' +
        CONFIG.SHEET_NAME +
        '". Pestañas disponibles: ' +
        nombres.join(', ');
      return vacio;
    }

    var rango = hoja.getDataRange().getValues();
    if (rango.length < 2) {
      vacio.error = 'La pestaña no tiene filas de datos debajo de las cabeceras.';
      return vacio;
    }

    // Mapa: cabecera normalizada -> índice de columna.
    var cabeceras = rango[0];
    var indice = {};
    var cabecerasNorm = [];
    for (var c = 0; c < cabeceras.length; c++) {
      var norm = normalizar(cabeceras[c]);
      if (norm) {
        indice[norm] = c;
        cabecerasNorm.push(norm);
      }
    }

    var filaDatos = rango[fila] || rango[1];
    if (!rango[fila]) fila = 1;

    function leerAlias(campo) {
      var candidatos = ALIAS[campo] || [];
      for (var i = 0; i < candidatos.length; i++) {
        var idx = indice[normalizar(candidatos[i])];
        if (idx !== undefined && idx !== null) {
          var v = filaDatos[idx];
          return v === null || v === undefined ? '' : String(v).trim();
        }
      }
      return '';
    }

    // Imágenes: cualquier cabecera tipo link_img_N / imagen_N / img_N (1..MAX).
    var imagenes = leerImagenes(indice, filaDatos);

    var datos = {
      convocatoria: leerAlias('convocatoria') || 'Convocatoria',
      puesto: leerAlias('puesto'),
      area: leerAlias('area'),
      gestion: leerAlias('gestion'),
      formacion_principal: leerAlias('formacion_principal'),
      formacion_complementaria: leerAlias('formacion_complementaria'),
      experiencia_general: leerAlias('experiencia_general'),
      experiencia_especifica: leerAlias('experiencia_especifica'),
      conocimientos_tecnicos: leerAlias('conocimientos_tecnicos'),
      conocimientos_genericos: leerAlias('conocimientos_genericos'),
      link: leerAlias('link'),
      imagenes: imagenes,
      fila: fila,
      error: '',
    };

    if (debug) {
      datos._debug = {
        pestana: CONFIG.SHEET_NAME,
        filas_totales: rango.length,
        cabeceras_detectadas: cabecerasNorm,
        imagenes_encontradas: imagenes.length,
      };
    }

    return datos;
  } catch (err) {
    vacio.error = 'Error al leer la hoja: ' + err;
    return vacio;
  }
}

/**
 * Detecta columnas de imagen de forma flexible: recorre TODAS las cabeceras y
 * captura las que empiezan por link_img / imagen / img y terminan en un número;
 * las ordena por ese número y devuelve las URLs http(s) no vacías.
 */
function leerImagenes(indice, filaDatos) {
  var pares = []; // { n: number, url: string }
  for (var norm in indice) {
    if (!Object.prototype.hasOwnProperty.call(indice, norm)) continue;
    var m = norm.match(/^(?:link_?img|imagen|img|foto|image)_?(\d{1,2})$/);
    if (!m) continue;
    var n = parseInt(m[1], 10);
    if (!n || n > CONFIG.MAX_IMAGENES) continue;
    var v = filaDatos[indice[norm]];
    var url = v === null || v === undefined ? '' : String(v).trim();
    if (url && /^https?:\/\//i.test(url)) {
      pares.push({ n: n, url: url });
    }
  }
  pares.sort(function (a, b) {
    return a.n - b.n;
  });
  return pares.map(function (p) {
    return p.url;
  });
}

function perfilVacio() {
  return {
    convocatoria: 'Convocatoria',
    puesto: '',
    area: '',
    gestion: '',
    formacion_principal: '',
    formacion_complementaria: '',
    experiencia_general: '',
    experiencia_especifica: '',
    conocimientos_tecnicos: '',
    conocimientos_genericos: '',
    link: '',
    imagenes: [],
    fila: 1,
    error: '',
  };
}

/**
 * Normaliza una cabecera: sin tildes, en minúsculas, con "_" como separador.
 *   "Formación Complementaria " -> "formacion_complementaria"
 *   "Link Img 1"                -> "link_img_1"
 *   "puesto_bdp"                -> "puesto_bdp"
 */
function normalizar(texto) {
  if (texto === null || texto === undefined) return '';
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita tildes
    .toLowerCase()
    .replace(/[\s.\-]+/g, '_') // espacios/puntos/guiones -> _
    .replace(/[^a-z0-9_]/g, '') // limpia lo demás
    .replace(/_+/g, '_') // colapsa "__"
    .replace(/^_+|_+$/g, '');
}
