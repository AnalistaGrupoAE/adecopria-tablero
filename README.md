# Tablero Afiliados PFCE 2026 · ADECOPRIA

Tablero de inscritos vs certificados de las instituciones afiliadas (AF1 a AF7),
convenio CO1.PCCNTR.10056264.

- La página (`index.html`) no guarda datos: después de iniciar sesión los pide a la
  aplicación web de Apps Script del libro *ESTADO AFILIADOS PCFE 2026 ADECOPRIA*.
- Los datos salen de las pestañas **CERTIFICADOS AFILIADOS** (informe de afiliados), **PROYECTO GENERAL** (informe general)
  y **EMBUDO CRM** (personas que llegaron por EduXcale CRM, en la vista Instituciones) de ese libro.
- El usuario y la clave se configuran en Apps Script > Configuración del proyecto >
  Propiedades del script (`TABLERO_USUARIO`, `TABLERO_CLAVE`).
- `Codigo.gs` es una copia del código de Apps Script, como referencia.
