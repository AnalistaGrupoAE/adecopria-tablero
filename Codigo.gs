/**
 * Tablero Afiliados PFCE 2026 - ADECOPRIA
 * API de datos para el tablero publicado en GitHub Pages.
 *
 * Lee la pestaña CERTIFICADOS AFILIADOS de este libro y devuelve los datos
 * solo si el usuario y la clave son correctos. La página de GitHub no
 * guarda ningún dato: todo se pide aquí después de iniciar sesión.
 *
 * Implementar como: Aplicación web
 *   - Ejecutar como: Yo
 *   - Quién tiene acceso: Cualquier usuario
 */

const HOJA_UNIVERSO = 'CERTIFICADOS AFILIADOS';

// Las credenciales se leen de Propiedades del script (Configuración del
// proyecto > Propiedades del script): TABLERO_USUARIO y TABLERO_CLAVE.
function credenciales_() {
  const p = PropertiesService.getScriptProperties();
  return {
    usuario: (p.getProperty('TABLERO_USUARIO') || '').trim(),
    clave: (p.getProperty('TABLERO_CLAVE') || '').trim()
  };
}

function doPost(e) {
  let body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}

  const c = credenciales_();
  // El usuario no distingue mayúsculas ni espacios: "ADECOPRIA PFCE 2026" = "adecopriapfce2026"
  const norm = s => String(s || '').replace(/\s+/g, '').toUpperCase();
  if (!c.usuario || !c.clave) {
    return json_({ ok: false, error: 'Faltan TABLERO_USUARIO y TABLERO_CLAVE en Propiedades del script' });
  }
  const okUser = norm(body.usuario) === norm(c.usuario);
  const okPass = String(body.clave || '').trim() === c.clave;
  if (!okUser || !okPass) {
    Utilities.sleep(1200); // frena intentos repetidos
    return json_({ ok: false, error: 'Usuario o clave incorrectos' });
  }

  const sh = SpreadsheetApp.getActive().getSheetByName(HOJA_UNIVERSO);
  if (!sh) return json_({ ok: false, error: 'No existe la pestaña ' + HOJA_UNIVERSO });

  const valores = sh.getDataRange().getDisplayValues();
  const encabezados = valores.shift();
  const filas = valores.filter(r => r.some(v => v !== ''));

  return json_({
    ok: true,
    generado: Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH:mm'),
    encabezados: encabezados,
    filas: filas
  });
}

function doGet() {
  return json_({ ok: true, servicio: 'Tablero Afiliados PFCE 2026', uso: 'POST con usuario y clave' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
