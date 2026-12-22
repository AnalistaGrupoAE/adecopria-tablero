/**
 * Tablero Afiliados PFCE 2026 - ADECOPRIA
 * API de datos para el tablero publicado en GitHub Pages.
 *
 * Lee las pestañas CERTIFICADOS AFILIADOS, PROYECTO GENERAL y EMBUDO CRM de este libro y devuelve los datos
 * solo a quien abre el tablero desde el enlace privado (termina en #k=LLAVE). La página de GitHub no
 * guarda ningún dato: todo se pide aquí cuando la persona da clic en "Ver resultados".
 *
 * Enlace privado:
 *   - Para verlo (la primera vez también lo crea): ejecutar enlacePrivado() y copiarlo del registro.
 *   - Para cambiarlo (los enlaces que ya se compartieron dejan de funcionar): ejecutar cambiarEnlacePrivado().
 *   - La llave queda en Propiedades del script como TABLERO_LLAVE.
 *
 * Implementar como: Aplicación web
 *   - Ejecutar como: Yo
 *   - Quién tiene acceso: Cualquier usuario
 */

const HOJA_UNIVERSO = 'CERTIFICADOS AFILIADOS';
const HOJA_GENERAL = 'PROYECTO GENERAL';
// Personas que llegaron por EduXcale CRM (pestaña Instituciones del tablero)
const HOJA_EMBUDO = 'EMBUDO CRM';
const URL_TABLERO = 'https://analistagrupoae.github.io/adecopria-tablero/';

function llave_() { return (PropertiesService.getScriptProperties().getProperty('TABLERO_LLAVE') || '').trim(); }
function nuevaLlave_() {
  const k = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40);
  PropertiesService.getScriptProperties().setProperty('TABLERO_LLAVE', k);
  return k;
}
// Muestra el enlace privado del tablero; la primera vez crea la llave
function enlacePrivado() { const k = llave_() || nuevaLlave_(); console.log('Enlace privado del tablero: ' + URL_TABLERO + '#k=' + k); }
// Cambia la llave: los enlaces que ya se compartieron dejan de funcionar
function cambiarEnlacePrivado() { const k = nuevaLlave_(); console.log('Nuevo enlace privado del tablero (el anterior ya no funciona): ' + URL_TABLERO + '#k=' + k); }

function doPost(e) {
  let body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}

  const k = llave_();
  if (!k) return json_({ ok: false, error: 'El enlace privado aún no está creado' });
  if (String(body.llave || '').trim() !== k) {
    Utilities.sleep(1200); // frena intentos repetidos
    return json_({ ok: false, error: 'Enlace no válido' });
  }

  // Precalienta la lista de certificados permitidos (se llama al entrar al tablero)
  if (body.accion === 'calentar') { idsPermitidos_(); return json_({ ok: true }); }
  // Certificado en PDF: solo se entregan archivos que estén en la columna LINK DRIVE de la hoja
  if (body.accion === 'pdf') {
    const id = String(body.id || '').replace(/[^\w-]/g, '');
    if (!id || idsPermitidos_().indexOf('|' + id + '|') < 0) return json_({ ok: false, error: 'Certificado no encontrado en la hoja' });
    try {
      const blob = DriveApp.getFileById(id).getBlob();
      return json_({ ok: true, nombre: blob.getName(), b64: Utilities.base64Encode(blob.getBytes()) });
    } catch (err) {
      return json_({ ok: false, error: 'No se pudo leer el certificado en Drive' });
    }
  }

  const ss = SpreadsheetApp.getActive();
  const nombreHoja = body.informe === 'general' ? HOJA_GENERAL : body.informe === 'embudo' ? HOJA_EMBUDO : HOJA_UNIVERSO;
  const sh = ss.getSheetByName(nombreHoja);
  if (!sh) return json_({ ok: false, error: 'No existe la pestaña ' + nombreHoja });
  const valores = sh.getDataRange().getDisplayValues();
  const encabezados = valores.shift();
  const filas = valores.filter(r => r.some(v => v !== ''));

  return json_({
    ok: true,
    generado: Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH:mm'),
    informe: body.informe === 'general' ? 'general' : body.informe === 'embudo' ? 'embudo' : 'afiliados',
    encabezados: encabezados,
    filas: filas
  });
}

function doGet() {
  return json_({ ok: true, servicio: 'Tablero Afiliados PFCE 2026', uso: 'POST con la llave del enlace privado' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Ejecutar una vez desde el editor para autorizar el acceso a Drive (certificados en PDF)
function autorizarDrive() { DriveApp.getRootFolder(); }


// Lista de IDs de Drive que aparecen en la columna LINK DRIVE de las dos pestañas.
// Se guarda 6 horas en caché para que cada certificado se entregue rápido.
function idsPermitidos_() {
  const cache = CacheService.getScriptCache();
  const enCache = cache.get('ids_pdf');
  if (enCache) return enCache;
  const ss = SpreadsheetApp.getActive();
  const ids = [];
  [HOJA_UNIVERSO, HOJA_GENERAL].forEach(n => {
    const h = ss.getSheetByName(n); if (!h) return;
    const enc = h.getRange(1, 1, 1, h.getLastColumn()).getDisplayValues()[0];
    const col = enc.indexOf('LINK DRIVE') + 1; if (!col || h.getLastRow() < 2) return;
    h.getRange(2, col, h.getLastRow() - 1, 1).getDisplayValues().forEach(r => {
      const m = String(r[0]).match(/\/d\/([\w-]+)/); if (m) ids.push(m[1]);
    });
  });
  const txt = '|' + Array.from(new Set(ids)).join('|') + '|';
  try { cache.put('ids_pdf', txt, 21600); } catch (err) {}
  return txt;
}
