/**
 * ============================================================================
 *  PERFIL DE CARGO · Banco de Desarrollo Productivo BDP S.A.M.
 *  Backend de Google Apps Script — API JSON
 * ----------------------------------------------------------------------------
 *  Este script publica los datos de la pestaña "perfil_cargo_bdp" como JSON,
 *  para que el frontend en Next.js (desplegado en Vercel) los consuma.
 *
 *  Novedades frente a la versión anterior:
 *    • Devuelve JSON (ya no inyecta HTML): el frontend vive aparte en Vercel.
 *    • Lee las columnas de imágenes link_img_1 … link_img_10 y descarta las
 *      celdas vacías automáticamente (arreglo "imagenes").
 *    • Búsqueda de columnas tolerante (ignora mayúsculas, tildes y separadores).
 *    • Caché breve + lectura de una sola pasada para respuestas rápidas y estables.
 *    • Manejo de errores robusto: siempre responde un JSON válido.
 *
 *  Publicación: Implementar ▸ Nueva implementación ▸ Aplicación web
 *    - Ejecutar como: tú mismo
 *    - Quién tiene acceso: cualquier persona
 *  Copia la URL /exec y ponla en el frontend como NEXT_PUBLIC_APPS_SCRIPT_URL.
 * ============================================================================
 */

var CONFIG = {
  // '' = usar la hoja enlazada (activa). Si el proyecto es independiente,
  // pega aquí el ID de la hoja (el tramo entre /d/ y /edit de la URL).
  SPREADSHEET_ID: '1E9tHXsEEClAgHiVJcleGN6AxdSvEWW5_ITjTewEyO7E',
  SHEET_NAME: 'perfil_cargo_bdp',
  CACHE_SEGUNDOS: 30,
  MAX_IMAGENES: 10,
};

/** Cabeceras esperadas por clave lógica (búsqueda tolerante). */
var COLUMNAS = {
  area: 'area_cargo',
  puesto: 'puesto_bdp',
  gestion: 'gestion_bdp',
  formacion_principal: 'formacion_principal',
  formacion_complementaria: 'formación_complementaria',
  experiencia_general: 'experiencia_general',
  experiencia_especifica: 'experiencia_especifica',
  conocimientos_tecnicos: 'conocimientos_tecnicos',
  conocimientos_genericos: 'conocimientos_genéricos',
  link: 'link_evaluar',
};

/**
 * Punto de entrada. Parámetros opcionales:
 *   ?fila=N   → fila de datos a mostrar (1 = primera fila bajo las cabeceras).
 * Siempre responde JSON.
 */
function doGet(e) {
  var datos = obtenerPerfil(e);
  return ContentService.createTextOutput(JSON.stringify(datos)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/** Lee el perfil (con caché breve para acelerar recargas). */
function obtenerPerfil(e) {
  var fila = 1;
  if (e && e.parameter && e.parameter.fila) {
    fila = Math.max(1, parseInt(e.parameter.fila, 10) || 1);
  }

  var cache = CacheService.getScriptCache();
  var clave = 'perfil_json_v3_' + fila;
  var enCache = cache.get(clave);
  if (enCache) {
    try {
      return JSON.parse(enCache);
    } catch (err) {
      /* caché corrupta: recalcular */
    }
  }

  var resultado = leerHoja(fila);

  try {
    cache.put(clave, JSON.stringify(resultado), CONFIG.CACHE_SEGUNDOS);
  } catch (err) {
    /* ignore */
  }
  return resultado;
}

/** Abre la hoja y extrae la fila indicada (lectura de una sola pasada). */
function leerHoja(fila) {
  var vacio = perfilVacio();

  try {
    var ss = CONFIG.SPREADSHEET_ID
      ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();

    if (!ss) {
      vacio.error = 'No se encontró la hoja de cálculo. Configura SPREADSHEET_ID en Code.gs.';
      return vacio;
    }

    var hoja = ss.getSheetByName(CONFIG.SHEET_NAME);
    if (!hoja) {
      vacio.error = 'No existe la pestaña "' + CONFIG.SHEET_NAME + '".';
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
    for (var c = 0; c < cabeceras.length; c++) {
      indice[normalizar(cabeceras[c])] = c;
    }

    var filaDatos = rango[fila]; // rango[1] = primera fila de datos
    if (!filaDatos) {
      filaDatos = rango[1];
      fila = 1;
    }

    function valorPorClave(claveLogica) {
      var idx = indice[normalizar(COLUMNAS[claveLogica])];
      if (idx === undefined || idx === null) return '';
      var v = filaDatos[idx];
      return v === null || v === undefined ? '' : String(v).trim();
    }

    function valorPorCabecera(cabecera) {
      var idx = indice[normalizar(cabecera)];
      if (idx === undefined || idx === null) return '';
      var v = filaDatos[idx];
      return v === null || v === undefined ? '' : String(v).trim();
    }

    // Imágenes: link_img_1 … link_img_10, descartando vacías, en orden.
    var imagenes = [];
    for (var i = 1; i <= CONFIG.MAX_IMAGENES; i++) {
      var url = valorPorCabecera('link_img_' + i);
      if (url && /^https?:\/\//i.test(url)) {
        imagenes.push(url);
      }
    }

    return {
      convocatoria: 'Convocatoria',
      puesto: valorPorClave('puesto'),
      area: valorPorClave('area'),
      gestion: valorPorClave('gestion'),
      formacion_principal: valorPorClave('formacion_principal'),
      formacion_complementaria: valorPorClave('formacion_complementaria'),
      experiencia_general: valorPorClave('experiencia_general'),
      experiencia_especifica: valorPorClave('experiencia_especifica'),
      conocimientos_tecnicos: valorPorClave('conocimientos_tecnicos'),
      conocimientos_genericos: valorPorClave('conocimientos_genericos'),
      link: valorPorClave('link'),
      imagenes: imagenes,
      fila: fila,
      error: '',
    };
  } catch (err) {
    vacio.error = 'Error al leer la hoja: ' + err;
    return vacio;
  }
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
 * Normaliza una cabecera para comparar sin importar mayúsculas, tildes ni
 * espacios/guiones bajos sobrantes.
 *   "Formación_Complementaria " -> "formacion_complementaria"
 *   "link img 1"                -> "link_img_1"
 */
function normalizar(texto) {
  if (texto === null || texto === undefined) return '';
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita tildes
    .toLowerCase()
    .replace(/[\s._-]+/g, '_') // espacios/puntos -> _
    .replace(/[^a-z0-9_]/g, '') // limpia lo demás
    .replace(/^_+|_+$/g, '');
}
