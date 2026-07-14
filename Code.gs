/**
 * ============================================================================
 *  PERFIL DE CARGO · Banco de Desarrollo Productivo BDP S.A.M.
 *  Backend de Google Apps Script
 * ----------------------------------------------------------------------------
 *  Sirve una página web premium (estética "Liquid Glass") que muestra un
 *  perfil de cargo tomando los datos de la hoja de cálculo conectada.
 *
 *  La pestaña de origen se llama "perfil_cargo_bdp" y en su primera fila tiene
 *  las cabeceras de las columnas. Este script busca las columnas por nombre de
 *  forma tolerante (ignora mayúsculas, tildes y espacios), lee una fila de
 *  datos y la inyecta directamente en el HTML para que la carga sea rápida y
 *  fiable (sin llamadas asíncronas adicionales).
 * ============================================================================
 */

/** CONFIGURACIÓN --------------------------------------------------------------
 *  Si este proyecto de Apps Script está ENLAZADO a la hoja (creado desde
 *  Extensiones ▸ Apps Script dentro de la propia hoja), deja SPREADSHEET_ID
 *  vacío ('') y se usará la hoja activa automáticamente.
 *
 *  Si el proyecto es INDEPENDIENTE (standalone), pega aquí el ID de tu hoja
 *  (el tramo que va entre /d/ y /edit en la URL de Google Sheets).
 */
var CONFIG = {
  SPREADSHEET_ID: '',                 // '' = usar la hoja enlazada (activa)
  SHEET_NAME: 'perfil_cargo_bdp',     // Nombre exacto de la pestaña
  CACHE_SEGUNDOS: 30,                 // Cache para acelerar recargas
  TITULO_PAGINA: 'Perfil de Cargo · BDP S.A.M.',

  /* Carrusel de fotos: edita libremente estas URLs (imágenes públicas .jpg/.png/.webp).
   * Puedes añadir o quitar elementos. Si lo dejas vacío, el carrusel se oculta. */
  CARRUSEL: [
    { url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1600&auto=format&fit=crop', titulo: 'Innovación financiera' },
    { url: 'https://images.unsplash.com/photo-1554469384-e58fac16e23a?q=80&w=1600&auto=format&fit=crop', titulo: 'Desarrollo productivo' },
    { url: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1600&auto=format&fit=crop', titulo: 'Equipo humano' },
    { url: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1600&auto=format&fit=crop', titulo: 'Crecimiento sostenible' }
  ]
};

/** Nombres de las columnas en la hoja (clave lógica -> cabecera esperada). */
var COLUMNAS = {
  area:                    'area_cargo',
  puesto:                  'puesto_bdp',
  gestion:                 'gestion_bdp',
  formacion_principal:     'formacion_principal',
  formacion_complementaria:'formación_complementaria',
  experiencia_general:     'experiencia_general',
  experiencia_especifica:  'experiencia_especifica',
  conocimientos_tecnicos:  'conocimientos_tecnicos',
  conocimientos_genericos: 'conocimientos_genéricos',
  link:                    'link_evaluar'
};

/**
 * Punto de entrada de la aplicación web.
 * Parámetro opcional ?fila=N para elegir qué fila de datos mostrar (1 = primera
 * fila de datos, debajo de las cabeceras). Por defecto muestra la fila 1.
 */
function doGet(e) {
  var datos = obtenerPerfil(e);

  var tmpl = HtmlService.createTemplateFromFile('Index');
  tmpl.PERFIL_JSON = jsonSeguro(datos);
  tmpl.CONFIG_JSON = jsonSeguro({ carrusel: CONFIG.CARRUSEL });

  return tmpl.evaluate()
    .setTitle(CONFIG.TITULO_PAGINA)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Lee la hoja y devuelve el objeto con los datos del perfil solicitado.
 * Cachea el resultado unos segundos para acelerar recargas.
 */
function obtenerPerfil(e) {
  var fila = 1;
  if (e && e.parameter && e.parameter.fila) {
    fila = Math.max(1, parseInt(e.parameter.fila, 10) || 1);
  }

  var cache = CacheService.getScriptCache();
  var claveCache = 'perfil_v2_' + fila;
  var enCache = cache.get(claveCache);
  if (enCache) {
    try { return JSON.parse(enCache); } catch (err) { /* cache corrupta: recalcular */ }
  }

  var resultado = leerHoja(fila);

  try { cache.put(claveCache, JSON.stringify(resultado), CONFIG.CACHE_SEGUNDOS); } catch (err) {}
  return resultado;
}

/** Abre la hoja y extrae los valores de la fila indicada. */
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

    // Mapa: cabecera normalizada -> índice de columna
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

    function valor(claveLogica) {
      var idx = indice[normalizar(COLUMNAS[claveLogica])];
      if (idx === undefined || idx === null) return '';
      var v = filaDatos[idx];
      return (v === null || v === undefined) ? '' : String(v).trim();
    }

    var datos = {
      area:                     valor('area'),
      puesto:                   valor('puesto'),
      gestion:                  valor('gestion'),
      formacion_principal:      valor('formacion_principal'),
      formacion_complementaria: valor('formacion_complementaria'),
      experiencia_general:      valor('experiencia_general'),
      experiencia_especifica:   valor('experiencia_especifica'),
      conocimientos_tecnicos:   valor('conocimientos_tecnicos'),
      conocimientos_genericos:  valor('conocimientos_genericos'),
      link:                     valor('link'),
      fila: fila,
      error: ''
    };
    return datos;

  } catch (err) {
    vacio.error = 'Error al leer la hoja: ' + err;
    return vacio;
  }
}

function perfilVacio() {
  return {
    area: '', puesto: '', gestion: '',
    formacion_principal: '', formacion_complementaria: '',
    experiencia_general: '', experiencia_especifica: '',
    conocimientos_tecnicos: '', conocimientos_genericos: '',
    link: '', fila: 1, error: ''
  };
}

/**
 * Normaliza un texto de cabecera para comparar sin importar mayúsculas,
 * tildes ni espacios/guiones bajos sobrantes.
 *   "Formación_Complementaria " -> "formacion_complementaria"
 */
function normalizar(texto) {
  if (texto === null || texto === undefined) return '';
  return String(texto)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // quita tildes
    .toLowerCase()
    .replace(/[\s._-]+/g, '_')                         // espacios/puntos -> _
    .replace(/[^a-z0-9_]/g, '')                        // limpia lo demás
    .replace(/^_+|_+$/g, '');
}

/**
 * Serializa a JSON de forma segura para inyectar dentro de una etiqueta
 * <script> del HTML (evita romper el documento o inyecciones).
 */
function jsonSeguro(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
