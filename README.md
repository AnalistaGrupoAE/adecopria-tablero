# Tablero Afiliados PFCE 2026 · ADECOPRIA

Tablero de inscritos vs certificados de las instituciones afiliadas (AF1 a AF7),
convenio CO1.PCCNTR.10056264.

- La página (`index.html`) no guarda datos: cuando la persona da clic en **Ver resultados** los pide a la
  aplicación web de Apps Script del libro *ESTADO AFILIADOS PCFE 2026 ADECOPRIA*.
- Los datos salen de las pestañas **CERTIFICADOS AFILIADOS** (informe de afiliados), **PROYECTO GENERAL** (informe general)
  y **EMBUDO CRM** (personas que llegaron por EduXcale CRM, en la vista Instituciones) de ese libro.
- No hay usuario ni clave: el acceso es por **enlace privado** (la dirección del tablero terminada en `#k=` y una llave).
  Sin ese enlace, Ver resultados no muestra datos. La llave está en Apps Script > Configuración del proyecto >
  Propiedades del script (`TABLERO_LLAVE`). Para ver el enlace se ejecuta `enlacePrivado()`; para cambiarlo
  (los enlaces anteriores dejan de funcionar) se ejecuta `cambiarEnlacePrivado()`. La llave nunca va en este repositorio.
- `Codigo.gs` es una copia del código de Apps Script, como referencia.
