# Personalizaciones de los formularios (GitHub vs JotForm)

Este documento recoge **todo lo que tienen los HTML de este repo que NO viene de JotForm**.
Sirve para que, cuando cambies un formulario en JotForm y lo vuelvas a exportar, se pueda
rehacer la versión de GitHub sin perder nada.

## 1. Qué se añade a mano (no es configurable en JotForm)

JotForm no permite meter código propio en sus formularios, así que todo esto vive **solo** en GitHub.
En los 37 formularios son bloques `<script>` pegados **al final del HTML, después del formulario**.
El contenido del formulario (campos, textos, diseño, lógica condicional) **no se ha tocado**: eso sigue
saliendo tal cual de JotForm.

| Bloque | Qué hace | Dónde está |
|---|---|---|
| **Autorrelleno Airtable** | Al escribir la REFERENCIA, busca en Airtable (base DH, tabla CARTERA INMUEBLES) y rellena los campos del formulario según una tabla «columna de Airtable → campo de JotForm» (sección 5). En la mayoría también bloquea el botón y los campos hasta confirmar la referencia y muestra ✅/❌. **Desde el 09/12/2026 no lleva token:** pregunta al intermediario de Cloudflare (ver «Intermediario Cloudflare» abajo). | Bloque con `FIELD_MAP` |
| **DH EXTRA PROXY** | Una sola línea que dice a qué dirección del intermediario debe preguntar ese formulario: `window.DH_PROXY="https://dh-datos.curly-math-056c.workers.dev/f/<FORMULARIO>/"`. Va justo antes del primer bloque personalizado. | Bloque que empieza por `/* DH EXTRA PROXY` |
| **DH EXTRA** (solo algunos formularios) | Lógica propia de un formulario concreto (DATOS_RESERVA, PAGO_RESERVA y CONFIRMAR_FECHA_SALIDA). En CONFIRMAR_FECHA_SALIDA (desde 08/12/2026; desde el 10/12/2026 la REFERENCIA va la primera y la casilla NO RENOVAR de CARTERA INMUEBLES se comprueba al escribirla, a través de DH-DATOS, que da a este formulario el campo `NO RENOVAR`), «¿QUIERES RENOVAR?» queda oculta hasta comprobar la referencia (sale solo si la referencia existe y no tiene NO RENOVAR); una nueva fecha posterior al fin del contrato se avisa y se borra al momento, y además se bloquea el envío. si el piso tiene marcado NO RENOVAR o el enlace lleva `?norenovar=1&fin=AAAA-MM-DD` (emails 00–02.DL): oculta la pregunta ¿QUIERES RENOVAR? (`id_389`, la responde NO) y el botón RENOVAR CONTRATO (`id_397`), muestra el aviso de fin de contrato y no deja enviar una nueva fecha de salida (`input_372` + fecha `376`) posterior a `fin`; una anterior sí. Si en JotForm se borran o recrean los campos 389, 397, 372 o 376, hay que ajustar este bloque. En DATOS_RESERVA: no deja pulsar «IR A PAGO RESERVA» si falta algún campo obligatorio visible (excepto la firma, que se hace después en JotForm Sign) y lista lo que falta; y ajusta la altura de los textos 1)–5) para que se lean enteros sin scroll. | Bloque que empieza por `/* DH EXTRA` |
| **GUARDA REFERENCIA** | Quita todos los espacios y pone MAYÚSCULAS en la REFERENCIA mientras se escribe. Si no coincide **exactamente** con Airtable: vacía los datos rellenados, bloquea el envío y muestra ❌. Repite la comprobación al pulsar enviar. | Último bloque, empieza por `/* GUARDA REFERENCIA (DH)` |

Lo que **sí** puedes hacer en JotForm sin perder nada en GitHub: cambiar textos, diseño, añadir o quitar campos
que **no** estén en la tabla de autorrelleno, cambiar condiciones, notificaciones, etc.

Lo que **rompe** la versión de GitHub si lo haces en JotForm: borrar o volver a crear un campo que aparece en
la sección 4 (su `input_XXX` cambia), borrar o recrear el campo REFERENCIA, o duplicar el formulario
(cambia el ID del formulario).

### Intermediario Cloudflare (dh-datos) — desde el 09/12/2026

Los formularios **ya no hablan con Airtable directamente ni llevan ningún token**. Preguntan a un
intermediario («worker») de Cloudflare, que es quien tiene el token y consulta Airtable.

```
Formulario (GitHub)  →  dh-datos.curly-math-056c.workers.dev/f/<FORMULARIO>/...  →  Airtable (base DH)
```

- **Dónde está:** Cloudflare (dash.cloudflare.com), cuenta info@dreamshappen.es, dada de alta el 09/12/2026 → Workers & Pages → **dh-datos** (`https://dh-datos.curly-math-056c.workers.dev`).
  Copia del código en `herramientas/cloudflare/worker.js`.
- **Token:** «DH-DATOS Cloudflare», de **solo lectura** (`data.records:read`, solo base DH), guardado como
  secreto `AIRTABLE_TOKEN` en dh-datos → Settings → Variables and Secrets. No está en ningún HTML ni manual.
- **Qué protege:** solo responde a páginas de `https://alquiler.dreamshappen.es` y `https://dreamshappen.github.io` (lista `ORIGENES` de `worker.js`, desde el 19/12/2026); solo busca **por REFERENCIA**
  (una ficha cada vez, nunca listados); cada formulario recibe **solo los campos de su lista** (`REGLAS` en
  `worker.js`); limita las consultas por persona (60 por minuto y 40 referencias distintas por hora).
- **Tablas permitidas:** CARTERA INMUEBLES, DATOS INQUILINOS (solo con CHECK IN HECHO) y DOCUMENTACION INQUILINOS
  (solo para VERIFICACION_PERFIL_SOLVENCIA).
- **VERIFICACION_PERFIL_SOLVENCIA** (uso interno): además pide la clave secreta `CLAVE_SOLVENCIA`. Se abre una vez
  con `?clave=TU_FRASE` al final del enlace; el navegador la recuerda después.

**Cuándo hay que tocar el intermediario:**
- Si a un formulario se le añade un campo que debe rellenarse desde Airtable, además de añadirlo a su `FIELD_MAP`
  hay que añadir la columna de Airtable a la lista de ese formulario en `REGLAS` (`worker.js`) y volver a
  desplegar dh-datos (Cloudflare → dh-datos → Edit code → pegar → Deploy). Si no, el campo llega vacío.
- Si se crea un formulario nuevo con autorrelleno: añadirlo a `REGLAS` y ponerle su bloque DH EXTRA PROXY.
- Si se cambia el nombre de una columna en Airtable: cambiarlo también en `REGLAS`.
- Si Airtable da error 401 en dh-datos: el token se ha revocado o caducado → crear otro de solo lectura y
  sustituir el secreto `AIRTABLE_TOKEN` en Cloudflare. **No hay que tocar ningún HTML.**

`reconstruir.py` no necesita cambios: el bloque DH EXTRA PROXY lleva la marca «DH EXTRA», así que se copia
solo al HTML nuevo cuando se reexporta un formulario.

### Dominio propio alquiler.dreamshappen.es — desde el 19/12/2026

Todo el repositorio (formularios, fichas de pisos en `pisos/`, `MI_ALQUILER.html`, `faq.html` y `faq/`) se sirve en
**`https://alquiler.dreamshappen.es/<PÁGINA>.html`**, sin `/jotform-airtable/` en la ruta.

- **Enlaces antiguos:** `https://dreamshappen.github.io/jotform-airtable/<PÁGINA>.html?…` siguen funcionando. GitHub los
  redirige a la dirección nueva con la misma ruta y los mismos parámetros (`?referencia=`, `?ref=`, `?c=`, `?lang=`).
  Probado el 19/12/2026: DATOS_RESERVA con `?referencia=M73A` (autorrelleno completo desde el dominio nuevo),
  `pisos/M73A.html`, `MI_ALQUILER.html?ref=M73A` y `faq.html`.
- **Archivo `CNAME`** en la raíz (contenido: `alquiler.dreamshappen.es`). Lo creó GitHub al poner el dominio en
  Settings → Pages (commit 8f82398). **No borrarlo ni renombrarlo**: sin él se pierde el dominio.
- **DNS:** en IONOS (dreamshappen.es → DNS) un registro `CNAME` `alquiler` → `dreamshappen.github.io`.
- **dh-datos:** acepta los dos orígenes (`ORIGENES` en `herramientas/cloudflare/worker.js`) y devuelve en
  `Access-Control-Allow-Origin` el que pregunta. Versión desplegada 0cec87de; la anterior, 3623b8b4.
- **Enlaces dentro de las páginas:** usar rutas relativas (`../DATOS_RESERVA.html?referencia=M73A`,
  `faq/descuentos/`) o la dirección nueva. No poner `/jotform-airtable/` en rutas que empiecen por `/`: con el dominio
  propio esa carpeta no existe.
- **Borradores del navegador** (DATOS RESERVA, PAGO RESERVA y demás con localStorage): son por dominio; lo guardado en
  github.io no aparece en alquiler.dreamshappen.es.
- **HTTPS:** Settings → Pages → «Enforce HTTPS» activado (19/12/2026); `http://` redirige a `https://`.
- **Migración de enlaces hecha (19/12/2026).** Todo apunta ya a `https://alquiler.dreamshappen.es/`:
  - Repositorio: 60 archivos con URL absoluta (commit dd90ca4), `EMAIL.html` (8e0acc9), copia del buscador de IONOS
    `herramientas/web/buscador-pisos.html` (718a70b).
  - JotForm: 36 formularios (redirecciones de «gracias», textos, CSS, emails, 2 traducciones al inglés) y las apps
    MYHOME, MYPROPERTY y OUR. Ojo: `POST /API/form/{id}/translations` **sustituye el idioma entero**; enviar siempre
    el juego completo de traducciones.
  - Make: 39 escenarios (blueprint por API con el escenario temporal 10374907, hoy desactivado). No se tocaron los
    envíos masivos ya enviados (decreto ley y aviso de ventilación).
  - Airtable: fórmulas ENLACE ENTRADA y ENLACE SALIDA de CARTERA INMUEBLES y 9 prompts de PROMPTS CLAUDE. La tabla
    RESUMEN conserva direcciones antiguas solo en mensajes ya enviados (historial; siguen funcionando).
  - Artefacto PANEL POR REFERENCIA.
  - Web IONOS (22 enlaces): Alquiler (foto y «Ver ficha completa» de M73A, módulo «Selector de alojamientos» con el
    buscador y módulo «Mapa 1 hab»), Quiero reservar (botón y módulo con buscador + bloques 2-7), MANUALES,
    Preguntas frecuentes y 5 entradas del blog. Los módulos HTML se guardan **codificados en base64** en la página
    publicada: para buscar enlaces en la web hay que decodificarlos (una búsqueda de texto normal no los ve).
- **Lo que queda con github.io a propósito:** `ORIGENES` del worker (debe aceptar los dos orígenes siempre), copias
  de seguridad (`herramientas/make/`, `herramientas/myhome_backup_*`) y este apartado.
- **Volver atrás:** Settings → Pages → Custom domain → Remove. Las páginas vuelven a servirse en github.io (los
  enlaces nuevos dejarían de funcionar; habría que deshacer la migración).

### Protección de datos (desde 09/12/2026)

ALTA_PROPIEDAD, DATOS_RESERVA, DATOS_CONTRATO, DOCUMENTACION_CONTRATO y AUTORIZACION_COMERCIALIZACION llevan, justo antes del botón
de envío, el texto «INFORMACIÓN BÁSICA SOBRE PROTECCIÓN DE DATOS» y la casilla **obligatoria**
«Protección de datos» → «He leído la información sobre protección de datos». Son campos normales de JotForm
(no código propio), así que salen solos en cada exportación:

| Formulario | Texto | Casilla |
|---|---|---|
| ALTA_PROPIEDAD | `id_375` | `q376_proteccionDe` |
| DATOS_CONTRATO | `id_372` | `q373_proteccionDe` |
| DATOS_RESERVA | `id_304` | `q303_proteccionDe` |
| DOCUMENTACION_CONTRATO | `id_363` | `q362_proteccionDe` |
| AUTORIZACION_COMERCIALIZACION | `id_49` | `q21_aceptoQue` (la casilla que ya existía, con el texto nuevo) |

AUTORIZACION_COMERCIALIZACION incluye además el **anexo de encargo del tratamiento** (v1, diciembre 2026): una frase y el enlace «Ver anexo» en `id_49`, y la casilla dice «He leído la información sobre protección de datos y acepto el anexo de encargo del tratamiento». El anexo está en `encargo-tratamiento.html`; si se cambia su contenido, subir la versión (v2, fecha) para poder saber qué texto aceptó cada propietario.

Al ser obligatoria, JotForm no deja enviar el formulario sin marcarla.

En todos el texto es corto (para que sean rápidos de rellenar) y enlaza con «Más información» a la información completa en `faq.html#privacidad` (sección «Documentación y contrato», en español e inglés). Inquilinos (DATOS_RESERVA, DATOS_CONTRATO, DOCUMENTACION_CONTRATO) de tú; propietarios (ALTA_PROPIEDAD, AUTORIZACION) de usted.

### Conservación y limpieza de datos (desde 09/12/2026)

- **Regla:** candidatos que no llegan a firmar → se borran a los **30 días**. Inquilinos → se conservan hasta el **fin del contrato + 3 años**. Se aplica también a las copias de Dropbox (BACKUP JOTFORM `… - ENVIOS.json` y BACKUP FICHEROS).
- **Excepción:** casilla **CONSERVAR DATOS** (`fldcYT4mtpsH2fv33`) en CARTERA INMUEBLES. Si está marcada, no se borra nada de esa referencia (p. ej. reclamación abierta).
- **Aviso mensual:** escenario Make **LIMPIEZA DATOS (solo lista)** (ID 10316918), día 3 a las 04:30. Consulta DATOS RESERVA, PAGO RESERVA, DATOS CONTRATO y DOCUMENTACIÓN CONTRATO y manda a info@dreamshappen.es los envíos que han cumplido 30 días ese mes (entre hoy−61 y hoy−30 días). **No borra nada.**
- **Revisión y borrado:** se pide a Claude «revisa la LIMPIEZA DATOS de este mes». Claude cruza los envíos (pago, check-in, renovaciones, nombres) y entrega una hoja «¿Borrar? SÍ/NO». Solo se borra lo marcado SÍ: los envíos van a la papelera de JotForm y se quitan de los `ENVIOS.json` y de BACKUP FICHEROS.
- **Fuera del borrado automático:** emails del buzón, contratos de Dropbox (CONTRATOS/ENVIADOS) y JotForm Sign.
- **Primera limpieza (09/12/2026):** 58 envíos borrados (20 candidatos + 38 antiguos sin referencia de nov 2025 a mar 2026).

## 2. Cómo actualizar un formulario después de cambiarlo en JotForm

1. En JotForm: **Publicar → Plataformas → Código fuente → descargar HTML**. Si esa opción ya no aparece (así estaba el 09/12/2026), sirve igual el HTML de la página publicada `https://eu.jotform.com/ID_FORMULARIO`: Claude lo descarga desde Chrome como `NOMBRE_export.html` (probado el 09/12/2026 con DOCUMENTACIÓN CONTRATO: mismo formato que el código fuente).
2. Pásame ese HTML y dime de qué formulario es (y si quieres, qué has cambiado).
3. Yo ejecuto `herramientas/reconstruir.py`, que:
   - copia los bloques personalizados del HTML actual del repo al HTML nuevo, y también los `<script src="…">` propios del repo (p. ej. `i18n.js`, el botón ES | EN; antes del 09/12/2026 se perdía al reexportar);
   - comprueba que el ID del formulario y el campo REFERENCIA son los mismos;
   - comprueba que **todos** los campos que usa el autorrelleno siguen existiendo;
   - si algo no cuadra, **no escribe nada** y dice exactamente qué campo falta.
4. Si has añadido un campo nuevo que quieres que se rellene desde Airtable, dime qué columna
   de Airtable va en qué campo y lo añado a su tabla.

```
python3 herramientas/reconstruir.py RUTA_DEL_HTML_NUEVO.html NOMBRE_FORMULARIO
```

**Diseño (CSS):** el diseño visual va en el CSS personalizado de JotForm (Diseñador → Estilos → Inyectar CSS), así viene ya dentro del export.
La copia de cada CSS está en `herramientas/css/`. Si un export llega SIN el bloque «DH DISEÑO…» que tenía la versión del repo,
`reconstruir.py` se para y avisa (para no perder el diseño por accidente).

**Formulario totalmente nuevo:** dime qué campo es la REFERENCIA, si debe bloquear el envío cuando no
existe en Airtable, y qué columnas de Airtable van en qué campos.

## 3. Resumen por formulario y excepciones

Lo estándar en todos: botón de envío `input_81`, la REFERENCIA se limpia y, si no existe en Airtable, se bloquea el envío.
La columna «Excepciones» indica lo que se sale de eso.

| Formulario | ID JotForm | Campo REFERENCIA | Campos que rellena | Excepciones |
|---|---|---|---|---|
| AGENCIA_AL_INQUILINO | 260466908725365 | `input_414` | 10 | desplegable «¿ENVIAR TAMBIÉN AL PROPIETARIO?» (`input_418`, NO por defecto) y campo oculto ID INCIDENCIA (`input_419`); bloque DH EXTRA INQUILINO Y PROPIETARIO lee `?ref=`, `?propietario=1` e `?incidencia=` (botón «INQUILINO Y PROPIETARIO» del email de COMUNICAR INCIDENCIA) |
| AGENCIA_AL_PROPIETARIO | 260747140199360 | `input_416` | 8 | — |
| ALTA_MODIFICACION_BAJA_ANUNCIO | 263526692147060 | `input_3` | 16 | lo rellena la agencia; intermediario `/f/ANUNCIO/` (solo campos del anuncio, sin datos personales); EXTRAS como casillas `q13_q13_checkbox11[]`; ESTANCIA MÍNIMA «larga» → «Larga estancia»; bloque DH EXTRA lee `?referencia=` y `?accion=ALTA|MODIFICACION|BAJA`; los nombres de campo de JotForm son genéricos (`q3_q3_textbox1`…) y el escenario Make «18.JF-AT. ALTA / MODIFICACIÓN / BAJA ANUNCIO» (10376712, webhook 4600787) los usa tal cual: si se recrean campos en JotForm, revisar el escenario. Enlaces: Our App (FORMULARIOS) y PANEL POR REFERENCIA → Formularios → Agencia → «Fichas y anuncio» |
| REVISION_LIMPIEZA_ALBARAN (antes ALBARAN_FINALIZACION_ALQUILER; la ruta antigua redirige aquí) | 261296771911362 | `input_486` | 8 | — |
| ALTA_PROPIEDAD | 253353585653363 | `input_135` | 0 | NO bloquea el envío (solo limpia la referencia) |
| APROBAR_PRESUPUESTO | 260155708263355 | `input_406` | 8 | sin webhook a Make (solo email de JotForm); el widget de referencia antiguo (input_125) queda oculto |
| AUTORIZACION_COMERCIALIZACION | 263225564982061 | `input_2` | 14 | botón de JotForm Sign; el autorrelleno localiza los campos por ETIQUETA (no por input_XXX); oculta Propietario 2/3 si no existen; lee `?ref=` del enlace; diseño y orden en el CSS personalizado de JotForm (bloque «DH DISEÑO») |
| VERIFICACION_PERFIL_SOLVENCIA | 262793349901062 | `input_3` | 0 | lo rellena Juan; autorrelleno por número de pregunta (Q en el script) desde DOCUMENTACION INQUILINOS (tblDEOgGd0gJ1sFGb, alimentada por el escenario Make «12.JF-AT. DOCUMENTACIÓN CONTRATO…») + DIRECCIÓN de CARTERA; pone Nº de inquilinos y dispara las condiciones; lee `?ref=` |
| CALCULAR_DEVOLUCION_FIANZA | 261166944755366 | `input_440` | 9 | — |
| CAMBIO_SUMINISTROS | 261265033882356 | `input_317` | 3 | CUPS rellenados con retardo según el desplegable input_316 |
| CHECK-IN | 253224147452351 | `input_351` | 18 | — |
| CHECK-OUT | 253274824796369 | `input_414` | 11 | — |
| COMUNICAR_INCIDENCIA | 253325706428357 | `input_420` | 8 | — |
| CONFIRMAR_FECHA_ENTRADA | 261462969334365 | `input_351` | 8 | — |
| CONFIRMAR_FECHA_SALIDA | 260404957152355 | `input_378` | 3 | botón de envío input_408; fechas de Airtable convertidas a DD/MM/AAAA |
| CONTACTO_PROPIEDAD | 253393126842358 | `input_306` | 1 | — |
| DATOS_CONTRATO | 252986821301357 | `input_357` | 31 | bloque DH EXTRA CONFIANZA (pasos con el 3 «Firma contrato» activo, ficha del piso, agente y pie); diseño en el CSS personalizado de JotForm (bloque «DH DISEÑO CONTRATO», copia en `herramientas/css/DATOS_CONTRATO.css`) |
| DATOS_RESERVA | 252701841871356 | `input_298` | 13 | botón de JotForm Sign; bloque DH EXTRA (campos obligatorios completos + altura de los textos 1–5); diseño en el CSS personalizado de JotForm (bloque «DH DISEÑO RESERVA», copia en `herramientas/css/DATOS_RESERVA.css`) |
| DATOS_SUMINISTROS | 260874819333364 | `input_317` | 1 | — |
| DEVOLUCION_DE_FIANZA | 261116538998369 | `input_455` | 10 | fechas de Airtable convertidas a DD/MM/AAAA |
| DOCUMENTACION_CONTRATO | 253184377345362 | `input_345` | 1 | bloque DH EXTRA CONFIANZA (pasos con el 3 activo, ficha con la dirección, agente y pie); diseño en el CSS personalizado de JotForm (bloque «DH DISEÑO DOCUMENTACION», copia en `herramientas/css/DOCUMENTACION_CONTRATO.css`) |
| ENVIAR_PRESUPUESTO | 260155622830350 | `input_415` | 8 | Make 09 lee `q415_referencia`; el widget de referencia antiguo (input_125) queda oculto |
| ENVIAR_INCIDENCIA | 253332405677357 | `input_411` | 8 | — |
| ENVIO_SUMINISTROS | 253313682276358 | `input_407` | 9 | — |
| FINALIZAR_INCIDENCIA | 253337261889367 | `input_410` | 9 | — |
| INFORMAR_INQUILINO | 253396425090358 | `input_417` | 10 | desplegable «¿QUIÉN ENVÍA ESTE MENSAJE?» (`input_421`, PROPIETARIO por defecto): con AGENCIA no salen las copias al propietario (condición de email en JotForm) |
| INFORMAR_PROPIETARIO | 260036857117356 | `input_416` | 8 | desplegable «CONFIRMA QUE ERES EL INQUILINO ACTUAL» (`input_419`, SÍ por defecto): con «NO, YA HE SALIDO DEL PISO» se oculta el formulario y el botón y aparece aviso con enlace a info@dreamshappen.es (condición de JotForm); bloque DH EXTRA MAIL ANTIGUO INQUILINO pone en el asunto del email «REFERENCIA - ANTIGUO INQUILINO» |
| INQUILINO_A_LA_AGENCIA | 260466528141355 | `input_416` | 8 | — |
| LIQUIDACION | 253404784219359 | `input_368` | 8 | — |
| MODIFICAR_DATOS | 260076834888370 | `input_135` | 0 | desde el 26/12/2026 SÍ bloquea las referencias que no existen (GUARDA REFERENCIA `validar: true`); lleva el bloque DH EXTRA - REFERENCIA DESDE EL ENLACE para comprobar la que llega con `?referencia=` (Mi propiedad) |
| PAGO_RESERVA | 253172214183349 | `input_296` | 18 | bloque DH EXTRA (no deja enviar si faltan campos obligatorios visibles; el adjunto lo valida JotForm); bloque DH EXTRA CONFIANZA (pasos, ficha del piso con FOTO ANUNCIO y URL ANUNCIO de Airtable, a quién pagas, botones Copiar, aviso antiestafa, qué pasa después, contacto y pie; textos editables en el objeto `TXT` al principio del bloque); diseño en el CSS personalizado de JotForm (bloque «DH DISEÑO PAGO RESERVA», copia en `herramientas/css/PAGO_RESERVA.css`) |
| RESCISION | 253421851530349 | `input_408` | 14 | botón de JotForm Sign |
| RESOLVEMOS_TUS_DUDAS | 261755783472367 | `input_416` | 2 | admite enlace prellenado `?referencia=XXX&emailHasta=EMAIL&resolvemosTus=…&resolvemosTus418=…&resolvemosTus419=…` (RESPUESTA 1/2/3; el email del enlace —otroEmail si viene relleno, si no emailHasta— manda sobre el de Airtable); bloque DH EXTRA lanza el autorrelleno al llegar la referencia en el enlace |
| RESOLVER_INCIDENCIA | 253336812383357 | `input_405` | 8 | — |
| RESUELVE_TUS_DUDAS | 261755390907364 | `input_416` | 2 | — |
| REVISION_Y_LIMPIEZA | 253404965104353 | `input_399` | 8 | — |
| SOLICITUD_SUMINISTROS | 253294271940358 | `input_387` | 8 | desplegable «CONFIRMA QUE ERES EL INQUILINO ACTUAL» (`input_389`, SÍ por defecto): con «NO, YA HE SALIDO DEL PISO» se oculta el formulario y el botón y aparece aviso con enlace a info@dreamshappen.es (condición de JotForm); bloque DH EXTRA MAIL ANTIGUO INQUILINO pone en el asunto del email «REFERENCIA - ANTIGUO INQUILINO» |

**Visitas (desde 21/12/2026, ficha.js v39, opción B de Juan):** cada piso tiene su propio evento de cal.com `cal.com/dreamshappen/visita-<ref>` con sus días y horas, que crea Juan cuando tiene fechas (ubicaciones: presencial, número de teléfono del asistente —le llamamos por WhatsApp— y Cal Video). Los pisos con evento van en `var CON_CAL` de pisos/ficha.js; la tarea diaria /ficha-web-idealista compara CON_CAL con los eventos visita-<ref> activos de cal.com y la corrige. En un piso libre con evento, el botón abre su calendario y debajo sale «¿Ningún horario te encaja? Propón otra fecha»; SIN evento, el botón lleva al formulario «Propón una fecha» (nunca a un calendario sin fechas). Pisos alquilados, reservados o en larga estancia: nunca abren el calendario (aviso).

**Pisos dados de baja (desde 20/12/2026):** si en CARTERA INMUEBLES está marcada la casilla BAJA, dh-datos (versión 280704e3) no devuelve el piso a DATOS_RESERVA ni a PAGO_RESERVA: GUARDA REFERENCIA muestra ❌ y no deja enviar. Los demás formularios lo siguen encontrando. Probado con TEST1.

## 4. Problemas encontrados en la revisión (no afectan al envío)

- **ALTA_PROPIEDAD**: ~~bloque de autorrelleno sobrante que apuntaba a `input_378`~~ — quitado el 26/12/2026 (desde el 24/12 `input_378` era la firma del propietario 2).
- **CONFIRMAR_FECHA_SALIDA**: la columna «Fecha prevista de salida» apunta a `input_377`, que no existe en el formulario (ese dato no se rellena).
- **CONTACTO_PROPIEDAD**: contiene un bloque de autorrelleno copiado de otra plantilla que apunta a `input_378` (no existe aquí). No hace nada; se puede borrar.
- **DATOS_SUMINISTROS**: contiene un bloque de autorrelleno copiado de otra plantilla que apunta a `input_378` (no existe aquí). No hace nada; se puede borrar.
- **DEVOLUCION_DE_FIANZA**: contiene un bloque de autorrelleno copiado de otra plantilla que apunta a `input_378` (no existe aquí). No hace nada; se puede borrar.
- **MODIFICAR_DATOS**: contiene un bloque de autorrelleno copiado de otra plantilla que apunta a `input_378` (no existe aquí). No hace nada; se puede borrar.

## 5. Tabla de autorrelleno de cada formulario

### AGENCIA_AL_INQUILINO

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |
| EMAIL INQUILINO | `input_410` | EMAIL INQUILINO |
| EMAIL INQUILINO ANTERIOR | `input_416` | EMAIL INQUILINO ANTERIOR |

### AGENCIA_AL_PROPIETARIO

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### REVISION_LIMPIEZA_ALBARAN

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_437` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### ALTA_PROPIEDAD

No rellena datos desde Airtable.

### APROBAR_PRESUPUESTO

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### AUTORIZACION_COMERCIALIZACION

El autorrelleno busca cada campo por su etiqueta, así que no se rompe si cambian los `input_XXX`; solo hay que mantener las etiquetas.
El orden de los campos, los textos y el diseño están en JotForm (CSS personalizado, bloque «DH DISEÑO»). Enlace para el email: `AUTORIZACION_COMERCIALIZACION.html?ref=REFERENCIA`.

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_23` | DIRECCIÓN |
| NOMBRE P1 | `input_26` | NOMBRE P1 |
| DNI P1 | `input_27` | DNI P1 |
| EMAIL P1 | `input_29` | EMAIL P1 |
| NOMBRE P2 | `input_32` | NOMBRE P2 |
| DNI P2 | `input_33` | DNI P2 |
| EMAIL P2 | `input_35` | EMAIL P2 |
| NOMBRE P3 | `input_38` | NOMBRE P3 |
| DNI P3 | `input_39` | DNI P3 |
| EMAIL P3 | `input_41` | EMAIL P3 |
| TITULAR PROPIEDAD | `input_16` | TITULAR PROPIEDAD |
| BANCO | `input_17` | BANCO |
| IBAN | `input_18` | IBAN |
| SWIFT/BIC | `input_19` | SWIFT/BIC |

### VERIFICACION_PERFIL_SOLVENCIA
Al escribir la REFERENCIA (o con `?ref=`):
| Campo | Origen |
|---|---|
| DIRECCIÓN (`input_4`) | CARTERA INMUEBLES · DIRECCIÓN |
| Nº de inquilinos (`input_32`) | nº de inquilinos distintos en DOCUMENTACION INQUILINOS (máx. 4) |
| Inquilino N – Nombre / Motivo del alquiler / Centro / Empresa / Especificar / Documento aportado / Solvencia / Avalista nombre y relación | DOCUMENTACION INQUILINOS: filas con esa REFERENCIA, enviadas en los últimos 60 días (variable DIAS del script) y sin «USADO EN INFORME», orden FECHA ENVÍO; si un inquilino envió varias veces, su último envío |
Si no hay documentación recibida solo carga la dirección y lo avisa. Todo queda editable.

### CALCULAR_DEVOLUCION_FIANZA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_437` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |
| EMAIL INQUILINO ANTERIOR | `input_436` | EMAIL INQUILINO ANTERIOR |

### CAMBIO_SUMINISTROS

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_300` | DIRECCIÓN |
| Nº CUPS LUZ | `input_321` | Nº CUPS LUZ |
| Nº CUPS GAS | `input_322` | Nº CUPS GAS |

### CHECK-IN

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_331` | EMAIL P1 |
| NAME P1 | `input_335` | NAME P1 |
| EMAIL P2 | `input_332` | EMAIL P2 |
| NAME P2 | `input_336` | NAME P2 |
| EMAIL P3 | `input_333` | EMAIL P3 |
| NAME P3 | `input_337` | NAME P3 |
| COMPAÑIA SUMINISTRADORA LUZ | `input_334` | COMPAÑIA SUMINISTRADORA LUZ |
| COMPAÑIA SUMINISTRADORA GAS | `input_362` | COMPAÑIA SUMINISTRADORA GAS |
| Nº CUPS LUZ | `input_358` | Nº CUPS LUZ |
| Nº CUPS GAS | `input_363` | Nº CUPS GAS |
| NOMBRE TITULAR LUZ | `input_359` | NOMBRE TITULAR LUZ |
| NOMBRE TITULAR GAS | `input_364` | NOMBRE TITULAR GAS |
| DNI TITULAR LUZ | `input_360` | DNI TITULAR LUZ |
| DNI TITULAR GAS | `input_365` | DNI TITULAR GAS |
| FACTURA LUZ | `input_371` | FACTURA LUZ |
| FACTURA GAS | `input_372` | FACTURA GAS |
| NOMBRE AGENTE | `input_361` | NOMBRE AGENTE |

### CHECK-OUT

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| Nº CUPS LUZ | `input_403` | Nº CUPS LUZ |
| Nº CUPS GAS | `input_404` | Nº CUPS GAS |
| EMAIL INQUILINO | `input_402` | EMAIL INQUILINO |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### COMUNICAR_INCIDENCIA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### CONFIRMAR_FECHA_ENTRADA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_331` | EMAIL P1 |
| NAME P1 | `input_335` | NAME P1 |
| EMAIL P2 | `input_332` | EMAIL P2 |
| NAME P2 | `input_336` | NAME P2 |
| EMAIL P3 | `input_333` | EMAIL P3 |
| NAME P3 | `input_337` | NAME P3 |
| NOMBRE AGENTE | `input_361` | NOMBRE AGENTE |

### CONFIRMAR_FECHA_SALIDA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| Fecha prevista de salida | `input_377` | ⚠️ NO EXISTE |
| DIRECCIÓN | `input_135` | DIRECCIÓN |

### CONTACTO_PROPIEDAD

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_300` | DIRECCIÓN |

### DATOS_CONTRATO

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| REF. CATASTRAL | `input_258` | REF. CATASTRAL |
| NOMBRE P1 | `input_136` | NOMBRE P1 |
| DNI P1 | `input_137` | DNI P1 |
| DIRECCIÓN P1 | `input_332` | DIRECCIÓN P1 |
| TELÉFONO P1 | `input_299` | TELÉFONO P1 |
| EMAIL P1 | `input_300` | EMAIL P1 |
| NOMBRE P2 | `input_293` | NOMBRE P2 |
| DNI P2 | `input_296` | DNI P2 |
| DIRECCIÓN P2 | `input_333` | DIRECCIÓN P2 |
| TELÉFONO P2 | `input_301` | TELÉFONO P2 |
| EMAIL P2 | `input_302` | EMAIL P2 |
| NOMBRE P3 | `input_295` | NOMBRE P3 |
| DNI P3 | `input_294` | DNI P3 |
| DIRECCIÓN P3 | `input_334` | DIRECCIÓN P3 |
| TELÉFONO P3 | `input_303` | TELÉFONO P3 |
| EMAIL P3 | `input_304` | EMAIL P3 |
| IBAN | `input_138` | IBAN |
| TITULAR PROPIEDAD | `input_356` | TITULAR PROPIEDAD |
| BANCO | `input_139` | BANCO |
| SWIFT/BIC | `input_298` | SWIFT/BIC |
| Nº CUPS LUZ | `input_350` | Nº CUPS LUZ |
| Nº CUPS GAS | `input_353` | Nº CUPS GAS |
| COMPAÑIA SUMINISTRADORA LUZ | `input_361` | COMPAÑIA SUMINISTRADORA LUZ |
| COMPAÑIA SUMINISTRADORA GAS | `input_362` | COMPAÑIA SUMINISTRADORA GAS |
| NOMBRE TITULAR LUZ | `input_351` | NOMBRE TITULAR LUZ |
| NOMBRE TITULAR GAS | `input_354` | NOMBRE TITULAR GAS |
| DNI TITULAR LUZ | `input_352` | DNI TITULAR LUZ |
| DNI TITULAR GAS | `input_355` | DNI TITULAR GAS |
| ALQUILER | `input_140` | ALQUILER |
| ALQUILER LETRA | `input_297` | ALQUILER LETRA |

### DATOS_RESERVA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| ALQUILER | `input_140` | ALQUILER |
| REF. CATASTRAL | `input_258` | REF. CATASTRAL |
| TITULAR PROPIEDAD | `input_302` | TITULAR PROPIEDAD |
| NOMBRE P1 | `input_136` | NOMBRE P1 |
| DNI P1 | `input_137` | DNI P1 |
| EMAIL P1 | `input_295` | EMAIL P1 |
| EMAIL P2 | `input_296` | EMAIL P2 |
| EMAIL P3 | `input_297` | EMAIL P3 |
| AGENTE | `input_210` | AGENTE |
| BANCO | `input_139` | BANCO |
| IBAN | `input_138` | IBAN |
| SWIFT/BIC | `input_259` | SWIFT/BIC |

### DATOS_SUMINISTROS

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_300` | DIRECCIÓN |

### DEVOLUCION_DE_FIANZA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_415` | DIRECCIÓN |
| EMAIL P1 | `input_416` | EMAIL P1 |
| EMAIL P2 | `input_417` | EMAIL P2 |
| EMAIL P3 | `input_418` | EMAIL P3 |
| NAME P1 | `input_419` | NAME P1 |
| NAME P2 | `input_420` | NAME P2 |
| NAME P3 | `input_421` | NAME P3 |
| NOMBRE AGENTE | `input_422` | NOMBRE AGENTE |
| EMAIL INQUILINO | `input_423` | EMAIL INQUILINO |
| Fecha CHECK OUT | `input_453` | Fecha CHECK OUT |

### DOCUMENTACION_CONTRATO

(09/12/2026) Temporalidad: «Motivo del alquiler» (`q354`) obligatorio; nuevo campo obligatorio «Domicilio habitual» (`q364_domicilioHabitual`) debajo; obligatorios según el motivo la carta de admisión/matrícula (`q314`), el documento justificativo (`q355`) y «Especificar motivo» (`q361`). Hecho en JotForm (sale solo al reexportar).

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |

### ENVIAR_PRESUPUESTO

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### ENVIAR_INCIDENCIA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### ENVIO_SUMINISTROS

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL INQUILINO | `input_380` | EMAIL INQUILINO |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### FINALIZAR_INCIDENCIA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| EMAIL INQUILINO | `input_407` | EMAIL INQUILINO |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### INFORMAR_INQUILINO

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |
| EMAIL INQUILINO | `input_410` | EMAIL INQUILINO |
| EMAIL INQUILINO ANTERIOR | `input_418` | EMAIL INQUILINO ANTERIOR |

### INFORMAR_PROPIETARIO

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### INQUILINO_A_LA_AGENCIA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### LIQUIDACION

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### MODIFICAR_DATOS

No rellena datos desde Airtable.

### PAGO_RESERVA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| ALQUILER | `input_285` | ALQUILER |
| NOMBRE P1 | `input_136` | NOMBRE P1 |
| TITULAR PROPIEDAD | `input_308` | TITULAR PROPIEDAD |
| IBAN | `input_138` | IBAN |
| SWIFT/BIC | `input_262` | SWIFT/BIC |
| BANCO | `input_139` | BANCO |
| AGENTE | `input_289` | AGENTE |
| IBAN AGENCIA | `input_290` | IBAN AGENCIA |
| SWIFT/BIC AGENCIA | `input_291` | SWIFT/BIC AGENCIA |
| BANCO AGENCIA | `input_292` | BANCO AGENCIA |
| EMAIL P1 | `input_278` | EMAIL P1 |
| NAME P1 | `input_279` | NAME P1 |
| EMAIL P2 | `input_280` | EMAIL P2 |
| NAME P2 | `input_281` | NAME P2 |
| EMAIL P3 | `input_282` | EMAIL P3 |
| NAME P3 | `input_283` | NAME P3 |
| NOMBRE AGENTE | `input_284` | NOMBRE AGENTE |

### RESCISION

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE P1 | `input_379` | NOMBRE P1 |
| DNI P1 | `input_380` | DNI P1 |
| NOMBRE P2 | `input_387` | NOMBRE P2 |
| DNI P2 | `input_389` | DNI P2 |
| NOMBRE P3 | `input_390` | NOMBRE P3 |
| DNI P3 | `input_392` | DNI P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### RESOLVEMOS_TUS_DUDAS

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL HASTA CHECK IN | `input_360` | EMAIL HASTA CHECK IN |

### RESOLVER_INCIDENCIA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### RESUELVE_TUS_DUDAS

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL HASTA CHECK IN | `input_360` | EMAIL HASTA CHECK IN |

### REVISION_Y_LIMPIEZA

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

### SOLICITUD_SUMINISTROS

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_135` | DIRECCIÓN |
| EMAIL P1 | `input_354` | EMAIL P1 |
| NAME P1 | `input_355` | NAME P1 |
| EMAIL P2 | `input_356` | EMAIL P2 |
| NAME P2 | `input_357` | NAME P2 |
| EMAIL P3 | `input_358` | EMAIL P3 |
| NAME P3 | `input_359` | NAME P3 |
| NOMBRE AGENTE | `input_360` | NOMBRE AGENTE |

## 6. INFORME_SOLVENCIA.html (informe para el propietario)

No es un formulario de JotForm: es la página que ve el propietario con el informe de solvencia.

- Flujo: la agencia envía el formulario **VERIFICACIÓN PERFIL DE SOLVENCIA** (JotForm 262793349901062) →
  webhook de Make → escenario **20.- Enviar informe de solvencia** (carpeta CONTRATOS): busca los emails
  P1/P2/P3 en CARTERA INMUEBLES por la REFERENCIA, guarda el envío en el Data Store **INFORMES SOLVENCIA**
  con un código aleatorio y envía el email (desde reservas@) con el enlace `INFORME_SOLVENCIA.html?id=CÓDIGO`.
- La página pide los datos al escenario **21.- Mostrar informe de solvencia** (webhook en `WEBHOOK_INFORME`),
  que devuelve solo el registro de ese código. La página no lleva claves de JotForm ni de Airtable.
- Lee las respuestas por número de pregunta (`q17_`, `q34_`…): si se cambian textos en JotForm no pasa nada;
  si se borra y se recrea una pregunta, cambia su número y hay que actualizar la tabla `Q` del script.
- `INFORME_SOLVENCIA.html?ejemplo` muestra el diseño con datos de muestra.
- Tras la CONCLUSIÓN lleva un recuadro fijo «Causa de temporalidad: acreditada y archivada» (verificamos, archivamos y
  aportamos la documentación de la causa si se solicita). Es texto fijo en la página: no depende de JotForm (09/12/2026).


### DATOS_RESERVA — DH EXTRA CONFIANZA
Igual que en PAGO_RESERVA: barra de pasos (paso 1 activo), ficha del piso debajo de la REFERENCIA (foto y anuncio desde Airtable: FOTO ANUNCIO / URL ANUNCIO; dirección input_135, entrada lite_mode_260, salida lite_mode_261, alquiler input_140), caja del agente (input_210) con WhatsApp/llamar, universidades y Telemadrid, y pie. Estilos en la sección «Bloque de confianza» de herramientas/css/DATOS_RESERVA.css.

### DATOS_CONTRATO y DOCUMENTACION_CONTRATO — mismo aspecto que DATOS/PAGO RESERVA (11/12/2026)
- Diseño en JotForm (Diseño → CSS): bloques «DH DISEÑO CONTRATO» y «DH DISEÑO DOCUMENTACION» (fondo beige, tarjeta blanca, cabecera con foto del salón, REFERENCIA destacada, títulos de sección en granate pequeño, campos a dos columnas, botón degradado). Copias en `herramientas/css/`. Los títulos de sección siguen siendo los textos de JotForm: el CSS solo cambia su aspecto. En DOCUMENTACIÓN, el aviso IMPORTANTE (texto `id_325`) se muestra en caja por CSS.
- GitHub: bloque DH EXTRA CONFIANZA copiado de DATOS_RESERVA con pasos 1–2 hechos (✓) y 3 «Firma contrato» activo, etiqueta «TU CONTRATO · REF», ficha después de la REFERENCIA (DATOS_CONTRATO: dirección input_135, entrada lite_mode_307, salida lite_mode_308, alquiler input_140; DOCUMENTACIÓN: solo dirección). La foto y el enlace al anuncio solo salen si el intermediario dh-datos permite FOTO ANUNCIO y URL ANUNCIO para estos formularios (hoy no: la ficha sale sin foto).
- Inglés en i18n.js (v=7 en los 6 formularios): textos del agente, «TU CONTRATO · …», y Entrada/Salida/Alquiler (también faltaban en DATOS_RESERVA).
- El campo DIRECCIÓN (`id_135`) se oculta por CSS en los dos formularios: ya sale en la ficha «TU CONTRATO».
- Foto en la ficha: la copia `herramientas/cloudflare/worker.js` ya incluye FOTO ANUNCIO y URL ANUNCIO en las REGLAS de DATOS_CONTRATO y DOCUMENTACION_CONTRATO; hay que pegarla en Cloudflare (dh-datos → Edit code → Deploy).
- Nota: JotForm guarda el CSS del panel Diseño → CSS al salir del editor (clic fuera del cuadro). No hacer clic en el formulario con el panel CSS abierto: activa el selector de elementos y sustituye el contenido del editor.

### Cambios 21/11/2026
- Caja del agente (DATOS y PAGO): título fijo «Tu agente» y logo DH Homes (`img/logo-dh.png`, servido desde GitHub Pages).
- PAGO_RESERVA: quitada la caja «¿Qué pasa después?» (ya está en la barra de pasos).
- PAGO_RESERVA: «📄 Ver certificado de titularidad de la cuenta» debajo de la cuenta del propietario (solo si se ve la cuenta del propietario y CERTIFICADO TITULARIDAD tiene archivo) y «✍ Ver la autorización firmada por X, titular de la cuenta» en la ficha del piso (campos AUTORIZACION FIRMADA y FIRMANTE AUTORIZACION; Make solo guarda la autorización del propietario P1/P2/P3 cuyo nombre coincide con TITULAR PROPIEDAD). Ambos son adjuntos de Airtable que rellena el escenario de Make «20.JF-AT. AUTORIZACIÓN COMERCIALIZACIÓN» (el PDF de la autorización lo genera JotForm con getSubmissionPDF). Se abren en el navegador.

### AUTORIZACION_COMERCIALIZACION — DH EXTRA firmas
Cada propietario firma por separado en su casilla. «Firma Propietario 1» ya no es obligatoria (también en JotForm, q43 required=No) y el script DH EXTRA no deja enviar si no hay al menos una de las tres firmas (input_43/44/45), mostrando un aviso junto a la firma 1.
El PDF que guarda Make (getSubmissionPDF) sale del documento del Editor de PDF de JotForm (id 10263242863509057), editado para el inquilino: sin textos de ayuda, sin DNI/email de propietarios y sin datos bancarios; título «AUTORIZACIÓN DE COMERCIALIZACIÓN».

### DH EXTRA — referencia desde la URL (DATOS, PAGO, AUTORIZACION)
JotForm rellena la REFERENCIA desde la URL (?referencia=XXX) después de que carguen nuestros scripts, así que un pequeño DH EXTRA lanza el evento input sobre el campo REFERENCIA durante los primeros segundos para que GUARDA REFERENCIA y el autorrelleno funcionen. La redirección de DATOS RESERVA a PAGO RESERVA (JotForm → Ajustes → Página de agradecimiento → URL) incluye `&referencia={referencia}`.

### Botón FAQ (borrador automático de RESOLVEMOS TUS DUDAS)
- El email de JotForm de RESUELVE TUS DUDAS («{referencia} - RESOLVER DUDA») tiene dos botones: CONTESTAR AL CLIENTE (RESOLVEMOS con referencia y email) y FAQ.
- FAQ abre `borrador-duda.html?sid={id}&ref={referencia}`: llama al webhook del escenario de Make «04.- FAQ. Borrador automático de RESOLVEMOS TUS DUDAS con Claude» (id 10263097), que lee el envío, Airtable (CARTERA INMUEBLES, DATOS INQUILINOS, prompt /RESOLVEMOS-TUS-DUDAS de PROMPTS CLAUDE), `faq.html` y `fuentes/quiero-reservar.txt`, redacta con Claude (módulo Anthropic de Make, sin clave propia) y devuelve el enlace a RESOLVEMOS ya relleno + estado + motivo.
- `fuentes/quiero-reservar.txt` es copia en texto de la página Quiero reservar de IONOS (Make no puede leerla porque se pinta con JavaScript): si cambia la página, hay que actualizar este fichero.

## Idioma ES | EN (dic 2026)

- `i18n.js` añade el botón ES | EN en DATOS_RESERVA, PAGO_RESERVA, DATOS_CONTRATO, DOCUMENTACION_CONTRATO, CHECK-IN y CHECK-OUT. **Desde el 25/12/2026 también en otros 12 formularios de inquilino (18 en total): ver el apartado «25/12/2026» al final.**
- Solo traduce textos visibles (etiquetas, ayudas, opciones, botones, mensajes de error). Los nombres de campo y los valores enviados no cambian: Make recibe lo mismo en los dos idiomas (comprobado comparando el envío ES y EN en los 6).
- Idioma: `?lang=en` o `?lang=es` en el enlace > el último elegido > idioma del móvil (es/ca/gl/eu = ES; resto = EN).
- **REGLA OBLIGATORIA (Juan, 9 dic 2026): SIEMPRE que se haga cualquier cambio en DATOS_RESERVA, PAGO_RESERVA, DATOS_CONTRATO, DOCUMENTACION_CONTRATO, CHECK-IN o CHECK-OUT (añadir o quitar un campo, cambiar una etiqueta, ayuda, opción, botón, aviso, texto de un script o de la hoja de estilos…), hay que pasarlo TAMBIÉN a inglés en el mismo cambio.** No se da un cambio por terminado sin su versión en inglés.
- Cómo: añadir la traducción al diccionario `EN` de `i18n.js` (textos con datos variables, en `RX`; textos puestos con CSS `content:`, en `CSS`), subir la versión `i18n.js?v=N` en los 6 HTML, abrir el formulario con `?lang=en` y comprobar que no queda nada en español y que el envío ES y EN es idéntico (los valores de desplegables y casillas nunca se traducen, solo el texto visible).

## Reducción de fotos al subirlas (dic 2026)
- `subidas.js` reduce en el móvil las fotos antes de subirlas (lado largo 2000 px, JPG 0,8) y muestra bajo cada campo de subida «Máximo N MB por archivo…». Tras elegir la foto indica cuánto se ha reducido. Los PDF no se tocan; si superan el máximo, se avisa.
- Está en 12 formularios: CHECK-OUT, COMUNICAR INCIDENCIA, DOCUMENTACIÓN CONTRATO, CHECK-IN, INQUILINO A LA AGENCIA, CAMBIO SUMINISTROS, DATOS SUMINISTROS, PAGO RESERVA, RESUELVE TUS DUDAS, AUTORIZACIÓN COMERCIALIZACIÓN, REVISIÓN LIMPIEZA ALBARÁN y REVISIÓN Y LIMPIEZA.
- Al regenerar uno de estos formularios desde JotForm, volver a poner `<script src="subidas.js?v=1"></script>` antes de `</body>` (antes de i18n.js si lo tiene).
- Sus textos en inglés están en i18n.js (RX + EN). Si se cambia un texto de subidas.js, cambiarlo también allí.

## Guardado del borrador en el navegador (09/12/2026)

Solo en **DATOS_RESERVA** y **PAGO_RESERVA** (decisión de Juan: hasta el pago; DOCUMENTACIÓN y los formularios posteriores, no).

- Bloque `DH EXTRA (GUARDADO …)`: lo que el inquilino escribe se guarda en su navegador (`localStorage`, clave `dh_borrador_DATOS_RESERVA` / `dh_borrador_PAGO_RESERVA`) y se recupera si vuelve a abrir el formulario en el mismo dispositivo durante 7 días. Sale un aviso verde (ES/EN) con «Empezar de cero».
- No guarda: archivos adjuntos, firma, citas, widgets, cálculos ni los campos que rellena Airtable (lista `AUTO` del bloque). Si la REFERENCIA ya escrita es otra, no mezcla datos.
- Se borra al salir de la página tras pulsar el botón de envío o de firma (15 min de margen).
- Nada pasa por JotForm ni Make hasta que se envía.
- Se descartó «Guardar y continuar después» de JotForm: probado el 09/12/2026 en una copia en GitHub, falla («Your submission couldn't be saved») porque JotForm no guarda borradores desde páginas fuera de su web, y además obliga a crear cuenta de JotForm.
- `reconstruir.py` lo copia solo al reexportar (es un bloque `DH EXTRA`).

## Referencia de pruebas TEST1 (09/12/2026)

- Fila **TEST1** en CARTERA INMUEBLES: dirección «PISO DE PRUEBAS», todos los emails (P1, P2, P3, EMAIL INQUILINO, EMAIL INQUILINO ANTERIOR, EMAIL HASTA CHECK IN) = info@dreamshappen.es, sin fechas, importes ni datos bancarios. Así ningún deadline la coge y /sistemas no la marca como incoherencia.
- No está en ENVÍOS MASIVOS (nunca recibe envíos masivos).
- Para probar un formulario de GitHub: REFERENCIA `TEST1` y, en los campos de email del formulario, también info@. Si la prueba llega a enviarse, borrar después el envío en JotForm.


## Renovaciones y cambios de inquilino (10/12/2026)

### DATOS_CONTRATO — DH EXTRA PRECARGA RENOVACIÓN
- Si el enlace trae `?ref=XXX&p208=…` (lo genera Make 02.- en las renovaciones), el bloque rellena los campos de inquilinos y avalistas con esos valores: `pNNN` = campo `input_NNN`; teléfonos `pNNN=+34|600000000` (prefijo|número); los emails rellenan también su campo `_confirm`. Primero pone nº de inquilinos (186) y nº de avalistas (260) para que se muestren las secciones; la referencia la pone al final para que se dispare la búsqueda en Airtable (propietario, IBAN, renta…).
- No precarga fechas (son las del contrato nuevo) ni servicios opcionales.
- Make 02.- (ruta renovación) busca el último envío de DATOS CONTRATO de esa REFERENCIA con la API de JotForm (módulo «Make an API call», conexión DATOS CONTRATO, `GET /form/252986821301357/submissions?limit=1000&orderby=created_at&filter={"status:ne":"DELETED"}` + `map(…; "answers"; "answers.357.answer"; REF)`) y monta el enlace. Si no hay envío anterior, el enlace solo lleva la referencia.

### CAMBIO_INQUILINO.html (nuevo, formulario JotForm 263435693521056)
- Formulario montado a mano (no pasa por `reconstruir.py` la primera vez). Bloques `DH EXTRA PROXY` y `DH EXTRA CAMBIO DE INQUILINO`.
- `?ref=XXX` rellena la referencia (enlace del email de PAGO RESERVA «Cambio de inquilino (sin renovar)»).
- Comprueba la referencia en CARTERA (DIRECCIÓN, Fecha CHECK OUT) y carga en un desplegable los inquilinos actuales de DATOS INQUILINOS (los que tienen CHECK IN HECHO). El desplegable escribe en el campo de texto oculto `input_4` «Inquilino que sale».
- La fecha del cambio no puede ser posterior a Fecha CHECK OUT: se borra al momento y se avisa. Email y confirmación deben coincidir. Si algo falla, no deja enviar.
- Worker dh-datos: regla `CAMBIO_INQUILINO` (CARTERA: DIRECCIÓN, Fecha CHECK OUT, REFERENCIA; DATOS INQUILINOS: INQUILINO, REFERENCIA). Desplegada el 10/12/2026.
- Solo en español (no está en la lista de formularios bilingües).
- Make **17.JF-AT. CAMBIO DE INQUILINO** (10326119): quita al que sale de DATOS INQUILINOS, añade al que entra (CHECK IN HECHO marcado, entrada = fecha del cambio, salida = Fecha CHECK OUT), envía «Enviar documentación» solo al que entra, rellena `MAIN/ANEXO CAMBIO INQUILINO.docx` (documento del que sale sacado del último DATOS CONTRATO), lo guarda en CONTRATOS/ENVIADOS y lo manda a reservas@ con el resumen.

### Otros cambios del 10/12/2026
- CONTRATO en CARTERA: `RENOVACION` o `RENOVACION CON CAMBIO` (antes `RENOVACION CON SALIDA`; 12.JF-AT y 16.DL aceptan los tres).
- 03.-: en renovaciones genera además `MAIN/RESCISION RENOVACION.docx` con los inquilinos del contrato anterior (último DATOS CONTRATO anterior al actual) y la manda a reservas@. El contrato nuevo ya no lleva cláusula de extinción.
- 07.JF-AT ya no envía el formulario RESCISIÓN INQUILINO SALIENTE (RESCISION_SALIENTE.html queda sin uso).
- CONFIRMAR_FECHA_SALIDA (10/12/2026, noche): en JotForm, DIRECCIÓN va justo debajo de la REFERENCIA y «Fecha CHECK OUT» + «Confírmanos esta fecha» solo salen si «¿Quieres renovar?» = NO. En GitHub, si la referencia llega por el enlace (?ref=), se busca igualmente al cargar para mostrar la dirección.

- 10/12/2026 (noche): CAMBIO_INQUILINO — teléfonos q11 y q24 sin máscara: ahora son Prefijo Pais + Número de teléfono (`[area]`/`[phone]`, como DATOS CONTRATO); reexportado de JotForm. 17.JF-AT mapea `area` + `phone` (antes `full`) y el email «Enviar documentación» lleva asunto «REF - Enviar documentación - cambio de inquilino dd/mm/aaaa».
- 11/12/2026: ANEXO CAMBIO INQUILINO.docx (/MAIN, copia .backup_2026-12-11) — P2/P3 solo si existen ({{#NOMBRE P2}}…), tratamiento real (TRATAMIENTO SALIENTE/ENTRANTE/AVALISTA, «Don/Doña» si falta), «con {{TIPO DOC SALIENTE}} {{DOC SALIENTE}}», numeración SÉPTIMA/OCTAVA según haya avalista ({{^AVALISTA}}). 17.JF-AT: variables TIPOSAL y TRATSAL (campos 317–320 y 363–366 del último DATOS CONTRATO). Notificaciones JotForm de CAMBIO DE INQUILINO: push «Referencia - Título del formulario» y email «Referencia - CAMBIO DE INQUILINO».
- 11/12/2026: PAGO_RESERVA — bloque «REFERENCIAS BLOQUEADAS» (antes de i18n.js): `var BLOQUEADAS = ["M73A"]`. Con esas referencias muestra aviso rojo, oculta y desactiva el adjunto del pago y bloquea el envío. Para desbloquear, quitar la referencia de la lista. i18n v8.
- 12/12/2026: quitado el bloqueo de M73A (BLOQUEADAS vacía; el bloque se queda para usarlo otra vez).
- 14/12/2026: cambio de inquilino — «anexo» pasa a «ADENDA»: /MAIN/ADENDA CAMBIO INQUILINO.docx (FECHA ADENDA; la plantilla ANEXO antigua se queda sin uso), 17.JF-AT (ruta, archivo «REF - ADENDA CAMBIO INQUILINO», textos, asunto «revisar adenda», nombre), 02.- PAGO RESERVA (textos de 60, 62–64) y /PREPARAR-CONTRATOS («REF adenda», acepta «anexo»).
- 14/12/2026: 00.DL (9271379) módulo 10 — «REF - DECIDIR SI PUEDE RENOVAR Y REVISAR PRECIO» con bloque de revisión de precio (alquiler actual). Programación diaria 04:10 intacta.

## 14/12/2026 — Búsquedas a dh-datos: solo `{REFERENCIA}='X'`
El intermediario dh-datos solo acepta `filterByFormula` con `{REFERENCIA}='X'` o `REFERENCIA='X'`; cualquier otra fórmula (p. ej. `TRIM(REFERENCIA)='X'`) devuelve 400 «Referencia no válida» y el formulario no rellena nada. AUTORIZACION_COMERCIALIZACION usaba `TRIM(...)` y se corrigió. Revisados los 38 formularios con intermediario: todos responden 200 con sus campos.

## 14/12/2026 — «Mi alquiler»: página de estado del inquilino (`MI_ALQUILER.html`)
Página para que el inquilino vea en qué punto está y qué le toca hacer, sin escribir a RESUELVE TUS DUDAS. Enlace: `https://dreamshappen.github.io/jotform-airtable/MI_ALQUILER.html?c=<CÓDIGO>`. Se envía como botón en los emails al inquilino (ver «Botón Mi alquiler en los emails», abajo).
- **Dos vistas según el código.** Empieza por `E` → ENTRADA (reserva pagada → datos del contrato → documentación «x de y compañeros» → firma → fecha de entrega de llaves → CHECK-IN; tras el CHECK-IN manda a MY HOME). Empieza por `S` → SALIDA (fecha de salida confirmada → franja horaria y datos para la fianza → CHECK-OUT + rescisión → revisión y devolución de la fianza, con el límite de 30 días). Sin incidencias: eso es MY HOME.
- **Códigos** (CARTERA INMUEBLES, vistas 🔑 ALQUILERES y 🤖 CONTROL DEL SISTEMA): desde el 14/12 noche los crea **Make**, no Airtable. `CÓDIGO ENTRADA` lo crea 02.- (PAGO RESERVA, rutas primera vez y renovación) justo antes del email «Confirmación Reserva»: variable `COD = E + 19 caracteres de un uuid`, se guarda en el registro del piso y el email lleva ya el enlace. `CÓDIGO ENTRADA DESDE` guarda cuándo (no tocar). `CÓDIGO SALIDA` lo crea 04.JF-AT (CONFIRMAR FECHA SALIDA, ruta «CONFIRMACION FECHA SALIDA = NO») igual, con `S`. No hay automatizaciones de Airtable para los códigos: solo Make los crea. Son 20 caracteres al azar; con cada reserva o salida nueva el enlace anterior deja de servir («Este enlace ya no está activo»). Si un enlace se filtra: escribir otro código a mano (E o S + 15 o más letras/números). El 14/12 se rellenaron a mano los pisos en curso: entrada CONS1, QUIN1 y TEST1; salida SR7, QUIN1, M73A, M72B, BAR15, RICCI7, PL34, DRC77 y TEST1.
- **Intermediario dh-datos, ruta `/estado?c=`** (desplegada el 14/12, versión 6a594ded). Busca el código y calcula los pasos sin campo FASE: datos del contrato = filas de DATOS INQUILINOS con FECHA ENTRADA desde 7 días antes del código; documentación = envíos de DOCUMENTACION INQUILINOS de los últimos 60 días sin USADO EN INFORME frente a nº de esas filas (renovación `CONTRATO = RENOVACION`: no hace falta); firma y llaves = `CONFIRMACION FECHA ENTRADA = SI` (la fecha solo se pide tras firmar); CHECK-IN = CHECK IN HECHO. Salida: franja = `CONFIRMACION FRANJA HORARIA = SI`; CHECK-OUT = `CONFIRMACION CHECK OUT = SI`; fianza no tiene casilla, se muestra «en curso» con el límite (salida + 30 días) y, pasado ese plazo, «¿No has recibido la liquidación?». Si un paso posterior está hecho, los anteriores se dan por hechos. Devuelve solo referencia, primera línea de la dirección, pasos y fechas: nunca nombres, DNI, emails, teléfonos ni importes.
- **Botón «Lo siguiente que tienes que hacer»** con el formulario que toca y `?referencia=REF`: DATOS_CONTRATO, DOCUMENTACION_CONTRATO, CONFIRMAR_FECHA_ENTRADA (solo como enlace secundario mientras se firma), CHECK-IN (solo desde el día de entrega de llaves, para que nadie lo envíe antes), DEVOLUCION_DE_FIANZA y CHECK-OUT (desde 3 días antes de la salida). Debajo, la lista de pasos y en cada paso las preguntas de `faq.html` que le tocan (anclas reserva, contrato, checkin, cuenta, pagos, estancia, salida, fianza, descuentos; en inglés `en-…`). ES | EN guarda el idioma en `dh_lang`, como el resto de formularios.
- **Enlace listo por piso**: campos fórmula `ENLACE ENTRADA` y `ENLACE SALIDA` de CARTERA INMUEBLES (vistas 🔑 ALQUILERES y 🤖 CONTROL DEL SISTEMA, junto a los códigos). Para un email de Make basta con leer ese campo del piso y ponerlo en el texto; vacío = ese piso no tiene enlace todavía.

## 14/12/2026 — Botón «Mi alquiler» en los emails
Recuadro naranja claro (#FDF0E9, borde naranja #C84E16) **justo antes de la firma** (antes de «Un saludo»), centrado, con título en azul marino «¿Quieres saber en qué punto está tu alquiler?» (salida: «…tu salida?»), botón azul marino (#102F46) «VER EN QUÉ PUNTO ESTÁ MI ALQUILER» / «…MI SALIDA» y debajo, en 15 px: «Desde aquí puedes consultar en cualquier momento cómo va el proceso de tu alquiler y resolver cualquier duda que te surja.» (salida: «…cómo va tu salida y la devolución de tu fianza, y resolver cualquier duda que te surja.»). Elegido por Juan el 14/12 tras probar azul marino a la izquierda y naranja centrado. En Make va justo antes de «Un saludo» y la firma (cambiado el 16/12/2026 a petición de Juan; antes iba al final, después de la firma). En los emails sin firma (ON DEMAND documentación pendiente, Informe de solvencia → «Recibirás el contrato») sigue al final. Solo en español, como el resto del email.
- **Make, entrada**: 02.- Confirmación Reserva (rutas primera vez y renovación; enlace con `{{300.COD}}` / `{{301.COD}}`), 03.- Enviar documentación (4 emails a inquilinos; se añadió una búsqueda en CARTERA, módulo 200, antes del router), ON DEMAND documentación pendiente (ahora empieza con un módulo «REFERENCIA» que se cambia a mano y una búsqueda en CARTERA; la referencia del asunto y del texto salen de ahí; los destinatarios siguen a mano), Informe de solvencia → «RECIBIRÁS EL CONTRATO PARA FIRMAR» (módulo 12, enlace de la búsqueda 4), Al firmarse el CONTRATO y FORZAR (confirmar fecha de entrega de llaves).
- **Make, salida**: 04.JF-AT «TU FECHA DE SALIDA ESTÁ CONFIRMADA» (crea el código), 04.DL y 05.DL (devolución de fianza 25 y 7 días antes), 14.- CHECK OUT (devolución de fianza), 07.DL (los 3 avisos de CHECK-OUT) y 15A ENTREGA VIVIENDA (se añadió una búsqueda en CARTERA, módulo 20). Los demás leen `ENLACE SALIDA` de su búsqueda en CARTERA.
- **No llevan botón**: 06, 12.DL, 13.DL, 08.DL, 09.DL (CHECK IN) ni MY HOME.
- **EMAILS POR REFERENCIA** (artefacto) y `EMAIL.html` (iPhone, parámetro `mi`): botón al final, después de los demás botones, en Dudas antes del check-in, Formalizar contrato, Documentación pendiente, Recibirás contrato, Firma pendiente y Confirmar llaves (entrada) y Email CHECK OUT y Devolución fianza (salida). Si el piso no tiene enlace, no sale.
- **Cómo se editaron los escenarios**: en el editor de Make, menú ⋮ › «Copy blueprint to clipboard», cambio del JSON y «Paste blueprint from clipboard», Guardar. Ojo: al pegar, los escenarios con disparador instantáneo (webhook/JotForm) vuelven a «Every 15 minutes»: hay que poner otra vez «Immediately» (máx. 100 por minuto) antes de guardar. Las versiones anteriores están en el historial de versiones de cada escenario.
- Probado con FORZAR y TEST1 (el email lleva el botón y el enlace de TEST1). La creación de códigos de 02.- y 04.JF-AT se comprobará con la próxima reserva o salida real.

## 15/12/2026 — DOCUMENTACION_CONTRATO: al menos una red social obligatoria
En JotForm (253184377345362) la pregunta de redes sociales (`id_340`, casillas, obligatoria) pierde la opción «No tengo» y pasa a decir «INDÍCANOS AL MENOS UN PERFIL PÚBLICO DE REDES SOCIALES PARA VERIFICAR TU IDENTIDAD (Autorizo a utilizar los perfiles facilitados exclusivamente para su seguimiento)». Hay que marcar al menos una de INSTAGRAM, FACEBOOK, TIKTOK o LINKEDIN, y cada una abre su casilla obligatoria. Ninguna condición dependía de «No tengo». En GitHub se aplicó el mismo cambio sobre el HTML actual (sin reexportar). Inglés en i18n.js, v=9 en los 6 formularios.

## 15/12/2026 — AUTORIZACION_COMERCIALIZACION: sin el paso de Jotform Sign
Los campos de firma de JotForm (263225564982061, «Firma Propietario 1/2/3», tipo E-Signature «Powered by Jotform Sign») hacen que la exportación lleve `JotForm.useJotformSign = "Yes"`: el botón visible abre «Preview Sign Document», que pide el documento a `api.jotform.com/sign/…/generateSignIntegrationPDF`. Desde GitHub el navegador bloquea esa petición (CORS) y la ventana se queda cargando: no se enviaba. En JotForm no hay ajuste para quitarlo (la API tampoco lo permite), así que se resuelve solo en GitHub con un bloque DH EXTRA antes de `subidas.js`:
- pone `JotForm.useJotformSign = "No"`, oculta el botón de Jotform Sign y muestra el botón normal `input_11` con `type="submit"` (la exportación lo deja como `type="button"`);
- exige al menos una firma (`input_43`, `input_44` o `input_45`): si no hay, no envía y muestra «Firme al menos uno de los propietarios (el titular de la cuenta) antes de enviar.».
La firma va en el PDF normal del envío, que es el que guarda 13.JF-AT en AUTORIZACION FIRMADA (no cambia nada en Make). Probado con TEST1 el 15/12/2026. Si se reexporta, `reconstruir.py` conserva el bloque (lleva «DH EXTRA»).

## 15/12/2026 — DATOS_RESERVA, RESCISION y RESCISION_SALIENTE: también sin el paso de Jotform Sign
Mismo problema y misma solución que AUTORIZACION_COMERCIALIZACION (ver arriba): bloque DH EXTRA (antes de i18n.js en DATOS_RESERVA; antes de `</body>` en las rescisiones) que pone `JotForm.useJotformSign = "No"`, oculta el botón de Sign y muestra `input_81` con `type="submit"`. Las firmas ya eran obligatorias en JotForm; el bloque comprueba además que cada firma obligatoria visible (`li.jf-required[data-type="control_signature"]`) tenga valor y, si falta, no envía y muestra «Falta la firma. Firma en el recuadro antes de enviar.» (inglés en i18n.js, v=10). Probado con TEST1: DATOS RESERVA enviado completo (pasa a PAGO RESERVA y la firma llega como PNG); RESCISIÓN y RESCISIÓN SALIENTE bloquean sin firma y con firma pasan a la validación normal de JotForm (no se llegaron a enviar).

## 15/12/2026 — «Mi alquiler»: firma del contrato y tarjeta MY HOME
- **Campo nuevo `FECHA FIRMA CONTRATO`** (CARTERA INMUEBLES, fecha, fldrFoy3IxaflwE1c). Lo escriben «Al firmarse el CONTRATO…» (9402100) y FORZAR (9424847) con un módulo Airtable «Update a record» (id 50) justo antes del email de confirmar fecha de entrega de llaves: `formatDate(now; "YYYY-MM-DD"; "Europe/Madrid")`. No hay otra forma de saber cuándo han firmado todos (Jotform Sign no deja nada en Airtable). Probado con FORZAR y TEST1.
- **Intermediario dh-datos** (versión 66e5d091, 15/12): el paso «Firma del contrato» se da por hecho si `FECHA FIRMA CONTRATO` es de este ciclo (desde 7 días antes de `CÓDIGO ENTRADA DESDE`), además de con la fecha de llaves confirmada o el CHECK-IN.
- **Página**: en el paso de firma pone «Te enviaremos el contrato para firmar» (vale tanto si se está revisando la documentación como si ya es conforme) y ya **no** enlaza a confirmar la fecha de llaves. Tras la firma, el paso actual es «Elige la fecha de entrega de llaves» con el botón al formulario CONFIRMAR_FECHA_ENTRADA.
- **Tarjeta MY HOME** (azul marino, icono de casa naranja): aparece desde que hay fecha de entrega de llaves (paso CHECK-IN) con «Tu portal a partir de la entrada: MY HOME» y el consejo de guardarlo en la pantalla de inicio; tras el CHECK-IN es lo primero de la página, en grande («¡Bienvenido a tu piso!»).

## 15/12/2026 — «Mi alquiler»: renovaciones y cambios de inquilino
Caso PD320: el cambio de inquilino sin renovar no generaba código y el email «Recibirás el contrato» salió con el recuadro sin enlace.
- **El caso va en el código** (sin campos nuevos): 2.º carácter `Z` = cambio de inquilino sin renovar (02.- ruta «Cambio de inquilino», módulos nuevos 302 SetVariables `EZ…`, 303 búsqueda y 304 update de `CÓDIGO ENTRADA`; el filtro de la ruta pasó al 302); `R` = renovación con o sin cambio (módulo 301 ahora `ER…`). Normal: `E` + hexadecimal. PD320 recibió a mano `EZ5624c5075b734290ad`.
- **Recorridos de la página** (dh-datos versión 42eabfd4, 15/12): renovación = reserva → datos (llegan rellenos) → firma del contrato nuevo y de la rescisión → «Tu contrato está renovado» con MY HOME. Renovación con cambio = reserva → datos del contrato nuevo → documentación del que entra (basta 1 envío) → firma → cambio en el piso (hecho desde `Fecha CHECK IN`) → MY HOME. Cambio sin renovar = reserva → formulario CAMBIO DE INQUILINO → documentación del que entra → firma de la adenda → día del cambio (`FECHA ENTRADA` del nuevo en DATOS INQUILINOS) → MY HOME; solo muestra la fecha del cambio (no la de fin, que en PD320 es la salida del que se va). Si 16.DL ya vació `CONTRATO` de una renovación con código `ER`, la página la da por terminada.
- **Documentación** (todos los casos): ahora cuenta los envíos de DOCUMENTACION INQUILINOS de la referencia con `FECHA ENVÍO` desde 7 días antes de `CÓDIGO ENTRADA DESDE` (antes: no usados en informe y de los últimos 60 días, que fallaba tras enviar el informe).
- **«Al firmarse el CONTRATO…» (9402100)**: la búsqueda ya no exige `CONTRATO` vacío; el módulo 50 (`FECHA FIRMA CONTRATO`) se salta si el título del documento firmado contiene RESCISI; el email «confirma la fecha de entrega de llaves» solo sale con `CONTRATO` vacío y si el título no contiene ADENDA (antes, al firmarse la adenda de un cambio sin renovar habría pedido la fecha de llaves). FORZAR (9424847) no cambia: es manual.
- **17.JF-AT** (10326119): el email «Enviar documentación» al que entra lleva al final el recuadro «Mi alquiler» (`{{2.ENLACE ENTRADA}}`).
- **Red de seguridad**: las fórmulas `ENLACE ENTRADA` / `ENLACE SALIDA` llevan a `faq.html#reserva` / `faq.html#salida` si no hay código, para que el botón de ningún email quede vacío.

### 15/12/2026 — DOCUMENTACIÓN CONTRATO: bloque Easy Living (SÍ/NO + firma)
En JotForm (253184377345362), al final, después de «Protección de datos»: MODALIDAD (`q365`, oculto), EASY LIVING POR RESIDENTE (`q366`, oculto), párrafo informativo con el sello (`q367`, clase `dh-easyliving`), «Confirmo el servicio Easy Living» (`q368`, obligatorio, SÍ/NO), «Firma Easy Living» (`q369`, obligatoria) y aviso del NO (`q370`, clase `dh-easyliving-no`). Condiciones en JotForm: MODALIDAD = «EASY LIVING» → muestra 367, 368 y 369; respuesta NO → muestra 370. Con MODALIDAD vacío u HONORARIOS el formulario queda igual que antes.
En GitHub (reexportado): el autorrelleno añade `MODALIDAD → input_365` y `EASY LIVING POR RESIDENTE → input_366` (el intermediario dh-datos ya los permite para DOCUMENTACION_CONTRATO); bloque DH EXTRA de Jotform Sign copiado de DATOS_RESERVA (botón normal `input_81`, exige la firma visible); inglés en i18n.js, v=11 en los 6 formularios.

### 15/12/2026 — Easy Living en DATOS_RESERVA, PAGO_RESERVA y CONFIRMAR_FECHA_SALIDA (conviven con honorarios)
Todo va en bloques DH EXTRA de GitHub (no hay campos nuevos en JotForm). Cada formulario pide al intermediario dh-datos la MODALIDAD (y el IMPORTE RESERVA) de la referencia en CARTERA INMUEBLES; con MODALIDAD vacía u HONORARIOS no cambia nada. Intermediario: versión 41e63f4c (DATOS_RESERVA y PAGO_RESERVA + IMPORTE RESERVA y MODALIDAD; CONFIRMAR_FECHA_SALIDA + MODALIDAD).
- **DATOS_RESERVA** (EASY LIVING): `input_283` = IMPORTE RESERVA (en vez del ALQUILER que copia el cálculo de JotForm), y los textos 2) `input_282` y 4) `input_287` pasan a la versión Easy Living (reserva del 30 % a cuenta de la fianza; el día de entrada se abona el resto de la fianza y, en su caso, el Easy Living confirmado por cada residente). Se envían así en el formulario. El recuadro de dudas dice «Fianza, reserva, documentación, contrato…» para todos (cambiado también en JotForm, q274).
- **PAGO_RESERVA** (EASY LIVING): primera vez, `input_140` = IMPORTE RESERVA con etiqueta propia; renovación, se oculta la media mensualidad (q295, se vacía) y se muestra q300 «te lo indicamos nosotros» con la nota «Easy Living: 36 € + IVA por residente y mes renovado». Cambio de inquilino y renovación con cambio: q300 como hoy, con la nota «Easy Living: 36 € + IVA por residente y mes que queda de contrato. Te indicamos el importe.»
- **CONFIRMAR_FECHA_SALIDA** (EASY LIVING): el texto de q397 «Los honorarios de renovacion son de media mensualidad» pasa a «La renovación no tiene honorarios: se abona el servicio Easy Living (36 € + IVA por residente y mes) por los meses renovados».
- Inglés en i18n.js, v=13 en los 6 formularios.

- (15/12/2026) DATOS_RESERVA: la casilla q283 se llama «IMPORTE RESERVA» en JotForm y en GitHub para los dos modelos (antes «IMPORTE DEPÓSITO»).
- (15/12/2026) Revisión 3.7 (correos y PDF de JotForm): DATOS_RESERVA, PAGO_RESERVA, CONFIRMAR_FECHA_SALIDA y DOCUMENTACION_CONTRATO no tienen autorespuesta al inquilino, solo «Notificación 1» a reservas@. DATOS_RESERVA: casilla q283 renombrada «IMPORTE RESERVA» y recuadro q274 «Fianza, reserva, documentación, contrato…» (hecho en JotForm). DOCUMENTACION_CONTRATO: al PDF «DOCUMENTACION CONTRATO» (adjunto a la notificación) se le añadieron al final «Confirmo el servicio Easy Living» (q368) y «Firma Easy Living» (q369); el bloque informativo (q367) se quitó para que no salga en los PDF de honorarios. El PDF tiene «Ocultar campos vacíos», así que con honorarios no salen la respuesta ni la firma.

## Easy Living — email CHECK IN en EMAILS POR REFERENCIA y EMAIL.html (15/12/2026)
- En la plantilla `checkin` de `EMAIL.html`, el punto 3 es ahora `{{PAGO_LLAVES}}` (parámetro `v_PAGO_LLAVES`).
- El artefacto EMAILS POR REFERENCIA lo calcula con MODALIDAD, FIANZA PENDIENTE y EASY LIVING POR RESIDENTE de CARTERA INMUEBLES: con HONORARIOS sale el texto de siempre (honorarios de una mensualidad en efectivo); con EASY LIVING, «Pago del resto de la fianza (X €) y, en su caso, del servicio Easy Living confirmado por cada residente (Y € por residente, por el total de los meses del contrato), en efectivo, a pagar en el momento de la entrega de llaves.» Es el mismo texto que el 08.DL de Make.
- Si se abre EMAIL.html sin ese parámetro, el punto 3 sale como «(pago llaves)» para rellenarlo a mano.

## 15/12/2026 (noche) — CONTRATO: primer pago proporcional y sin huecos de propietarios, inquilinos y avalistas
- **Campos nuevos en CARTERA INMUEBLES**: `PRIMER PAGO` (número, fldS9Ail4wItWo6FD) y `PRIMER PAGO LETRA` (fórmula fld6T8WhTOGCjPRIF, copia de la de ALQUILER LETRA).
- **03.- (8026355)**: módulo nuevo 301 (Airtable Update, `{{60.id}}`) entre la búsqueda 60 y la plantilla 5. Escribe `PRIMER PAGO` = `round(q140_alquiler × (días del mes − día de entrada + 1) / días del mes)`, con los días reales del mes (febrero 29 si el año es múltiplo de 4; ojo, hace falta el paréntesis `(año mod 4) = 0`). La plantilla recibe `PRIMER PAGO` y `PRIMER PAGO LETRA` de la salida del 301. Probado con TEST1: entrada 16/02/2027 y 1.500 € → 696 €.
- **Plantilla /MAIN/CONTRATO.docx** (copias `.backup_2026-12-15b` y `c`): la frase «Asimismo… como pago del presente mes» usa `{{PRIMER PAGO LETRA}} ({{PRIMER PAGO}}.-€)`; la renta mensual de la CUARTA sigue con ALQUILER.
- **Sin huecos**: condiciones de la plantilla (tipo «Condition» en el módulo 5) `HAY P2`, `HAY P3`, `HAY I2`–`HAY I4`, `HAY A1`–`HAY A4` = `length(trim(ifempty(nombre; ""))) > 0`. Cada condición se abre al final del párrafo anterior y se cierra al final del último párrafo de esa persona, así que, si no hay esa persona, desaparecen sus párrafos enteros (REUNIDOS, INTERVIENEN «La tercera…» si no hay avalistas, NOTIFICACIONES y FIRMAS). Puntuación con `FIN P1`, `FIN P2`, `FIN I1`–`FIN I3`, `FIN A1`–`FIN A3` («,» si hay uno detrás, «.» si no). En la SEGUNDA: `Que {{LISTA PROPIETARIOS}} {{VERBO ARRIENDA}} a {{LISTA INQUILINOS}}` (listas con comas y «y» calculadas en Make; «arriendan» si hay más de un propietario). Probado con TEST1 (1 propietario, 2 inquilinos, 1 avalista).
- **Emails con el importe del primer mes**: 08.JF-AT (módulos 6 y 7, `{{2.PRIMER PAGO}}`), 08.DL y 09.DL (módulo 2, `{{1.PRIMER PAGO}}`) añaden a «el justificante del pago de la renta del mes» el importe y, si es menor que ALQUILER, «parte proporcional desde tu fecha de entrada». Si el campo está vacío (reservas anteriores) no se añade nada. 08.DL y 09.DL siguen diarios a las 5:10 y 5:20.

### 15/12/2026 (noche) — ACUERDO RESERVA rediseñado y enlace a PAGO RESERVA
- `/MAIN/ACUERDO RESERVA.docx` nuevo diseño (una hoja; cabecera con logo y referencia, REUNIDOS, recuadro DATOS DE LA RESERVA, EXPONEN 1–5, firma del agente). Inquilinos 2–4 dentro del mismo párrafo con secciones `{{#Nombre y Apellidos INQUILINO n}}…{{/…}}`. Copias en Dropbox /PROCESOS/BACKUP MAKE/ («ANTES EASY LIVING» y «ANTES DISENO»).
- Make 01 (7402510): nueva clave REFERENCIA (q298), TITULAR PROPIEDAD = ifempty(q302; q136), nombre del archivo con q298 (antes q125, vacío). El AGENTE sigue saliendo del campo AGENTE de CARTERA INMUEBLES (Juan u Olga con DNI): si un piso no lo tiene, el acuerdo sale sin agente.
- JotForm DATOS RESERVA → Página de confirmación (redirección a PAGO_RESERVA.html): `importeA={importeDeposito}` (antes `{alquiler}`). Con EASY LIVING lleva el 30 %; con HONORARIOS, la mensualidad. PAGO_RESERVA.html ya lo corregía desde Airtable con EASY LIVING.


## 16/12/2026 — Recuadro «Mi alquiler» justo antes de la firma

Juan: el recuadro tiene que ir justo antes de la firma, no después. Movido en todos los emails que lo llevan y tienen firma: 02.- (24, 42, 60), 03.- (67, 69, 70, 71), Al firmarse el CONTRATO (4), FORZAR (4), 04.JF-AT (6), 04.DL (2), 05.DL (2), 14.- (14), 07.DL (2, 3, 6), 15A (3) y 17.JF-AT (10). Queda entre el último texto/botón y «Un saludo». Sin cambios en ON DEMAND documentación pendiente ni en Informe de solvencia (no tienen firma). Programaciones comprobadas tras pegar el blueprint (instantáneos en Immediately, diarios con su hora, FORZAR en On demand).

### 16/12/2026 — arreglos tras la prueba real de Easy Living
- CHECK-IN: bloque DH EXTRA que lanza la comprobación de la REFERENCIA cuando llega en el enlace (?referencia=). Antes no se rellenaban DIRECCIÓN ni EMAIL P1–P3 y el escenario 05 no mandaba el CHECK-IN REALIZADO al propietario.
- DOCUMENTACION_CONTRATO: la «Firma Easy Living» (id_369) solo aparece con MODALIDAD = EASY LIVING **y** «SÍ, solicito…»; con NO ya no se pide firma. Texto del NO (id_370): «Has indicado que no deseas el servicio Easy Living. Si cambias de opinión, escríbenos a info@dreamshappen.es.» Cambiado en setConditions de la página exportada: si se reexporta desde JotForm hay que repetirlo (o cambiar la condición en JotForm).
- DATOS_CONTRATO: bloque DH EXTRA EASY LIVING que oculta «QUIERO WIFI (19€/MES)» (id_315) y lo deja en NO si la referencia es EASY LIVING. Worker dh-datos: MODALIDAD añadida a la regla DATOS_CONTRATO (desplegado el 16/12/2026).
- CONFIRMAR EASY LIVING (JotForm 263485345194061, se usa directamente en JotForm, no en GitHub, porque lleva la firma de JotForm Sign y la referencia/nombre/ID de línea vienen en el enlace): al marcar «NO, no deseo el servicio Easy Living.» aparece un párrafo (condición en JotForm) «Has indicado que no deseas el servicio Easy Living. Si cambias de opinión, escríbenos a info@dreamshappen.es.» + versión en inglés. Con SÍ aparece la firma (como antes).
- REENVIAR SOLICITUD: automatización de Airtable «Easy Living · REENVIAR SOLICITUD → Make 18.AT-MK» (encendida) → Make 18 (10353757) busca el email en DATOS INQUILINOS por referencia y nombre aproximado y manda «REF - CONFIRMA EL SERVICIO EASY LIVING / CONFIRM…» con el enlace a CONFIRMAR EASY LIVING; si no hay email, avisa a reservas@ con el enlace para mandarlo a mano. Make 19 (10353769) recoge la respuesta y pone la línea en SÍ – RECTIFICADO o NO – CONFIRMADO (filtro con operador `text:startwith`).
- Emails de Make en el iPhone (16/12/2026): revisados los de 03 «Enviar documentación» y 18; todos van en HTML con versión de texto limpia. Prueba real de «Enviar documentación» y de 18 vistas bien en el iPhone (bandeja y Enviados). Si vuelve a salir alguno con etiquetas, pedir captura antes de borrarlo.
- Make: los créditos se renuevan el día 16 de cada mes hacia las 19:54 (10.000/mes, plan Core).

## 16/12/2026 — «Mi alquiler»: sin RESUELVE TUS DUDAS ni reservas@ después del check-in

Juan: cuando el inquilino ya ha hecho el check-in y la página le muestra MY HOME, no debe salir el botón RESUELVE TUS DUDAS (solo es hasta el check-in) ni el email de reservas@ (tienen que escribir por MY HOME). En `MI_ALQUILER.html`, `ayuda()` tiene un tercer tipo `estancia` (entrada terminada, también la renovación y el cambio terminados): preguntas frecuentes + MY HOME, sin reservas@, con el texto «…escríbenos siempre desde MY HOME». En la vista de salida también se quita el email de reservas@ del recuadro de dudas (queda FAQ + MY HOME). Antes del check-in sigue igual: RESUELVE TUS DUDAS y reservas@.

## 16/12/2026 — MYHOME en 6 páginas, pantalla previa a la incidencia y justificante de pago

- **App MYHOME (JotForm 260037377245356)**: página «Inicio» con «¿Qué necesitas?» y 5 tarjetas que llevan a páginas internas (Emergencias y manuales, Durante tu estancia, Suministros, Tu salida, Ayuda); cada página empieza con «← Menú principal». Quitadas CONTACTO PROPIEDAD, CONTRATO DE ALQUILER (su texto va a Ayuda), COMUNICAR CON LA AGENCIA (ahora «Tengo una duda») y los separadores. Copia del estado anterior (orden y enlaces): `myhome_backup_2026-12-16.md` (en `herramientas/` si existe esa carpeta).
- **COMUNICAR_INCIDENCIA.html**: bloque `DH EXTRA ANTES DE LA INCIDENCIA` al final del body. Pantalla a pantalla completa con Soluciones rápidas (manual-de-soluciones-rapidas), Manuales del piso, botón «Sí, comunicar la incidencia» (cierra la pantalla) (sin el contacto de la propiedad: Juan, 16/12, lo quiere solo en la página de gracias del formulario de JotForm 253325706428357, tras enviar la incidencia) Al reexportar el formulario hay que volver a pegar este bloque.
- **INFORMAR_PROPIETARIO.html**: bloque `DH EXTRA JUSTIFICANTE`; con `?que=pago` deja elegido «ENVIAR INFORMACION» en ¿QUÉ NECESITAS? (input_415) y pone un texto de ejemplo en input_385. Sin cambios en Make.
- EASY_LIVING.html (16/12/2026): página informativa de Easy Living en ES/EN (botón ES | EN, `?lang=en`), con sello, los 6 servicios de la cláusula PRIMERA de /MAIN/EASY LIVING.docx, bloque destacado «MYHOME: todo tu alquiler en una sola app» (5 puntos + captura del menú de 5 botones `img/easy-living/myhome_menu.jpg` junto al sello), pasos de la reserva a la salida, tabla de precios por duración y preguntas frecuentes. Frase de cierre del bloque MYHOME: «Un único canal: MYHOME.» (aprobada por Juan). Aún no está enlazada desde ningún sitio.
- **16/12/2026 — Página «Easy Living» en MYHOME** (página 303): sexta tarjeta en «Inicio» con el sello (`img/easy-living/easy_living_sello_300.png`) y «Tus servicios incluidos con Easy Living». La página tiene «← Menú principal», el sello, el título y 4 tarjetas: Wi-Fi y Ayuda en la llegada → INQUILINO_A_LA_AGENCIA.html; Seguro de hogar y Vivienda equipada → COMUNICAR_INCIDENCIA.html. No sale en la barra inferior. PENDIENTE PARA EL LANZAMIENTO (no antes): una línea bajo el logo de la portada: «Tu alquiler, gestionado desde el móvil · incluido en Easy Living by Dreams Happen».
- Enlaces a EASY_LIVING.html (16/12/2026), solo donde la referencia es EASY LIVING:
  - DOCUMENTACION_CONTRATO.html (y el formulario de JotForm 253184377345362): «Ver todos los servicios» del bloque de Easy Living → EASY_LIVING.html (antes faq.html#reserva). El bloque solo se ve con MODALIDAD = EASY LIVING (condición de JotForm).
  - CONFIRMAR EASY LIVING (JotForm 263485345194061): enlace «Ver todos los servicios» bajo el precio. Solo llega a residentes de referencias EASY LIVING (REENVIAR SOLICITUD).
  - Make 18.AT-MK: «Ver todos los servicios» / «See all services» en el email al residente. Make 08.DL, 09.DL y 08.JF-AT (rutas ≤7 y ≤2 días): «Qué incluye Easy Living» dentro del texto del punto 3 que solo sale con MODALIDAD = EASY LIVING. Copias previas en /PROCESOS/BACKUP MAKE/ESCENARIOS/ («ANTES ENLACE EASY LIVING 2026-12-16»).
  - MI_ALQUILER.html: tarjeta «Easy Living by Dreams Happen · Ver qué incluye» (función easy(d)) en la vista de entrada y en renovaciones/cambios, solo si dh-datos /estado devuelve easyLiving = true. dh-datos lee MODALIDAD en /estado (desplegado en Cloudflare el 16/12/2026).
  - MYHOME no se ha tocado: es una app común sin referencia, así que no puede mostrar u ocultar nada según la modalidad.

## 16/12/2026 — «Mi alquiler» con la referencia (enlace genérico)

Juan: un enlace que se pueda mandar por email al inquilino y, al entrar, escriba su REFERENCIA; y lo mismo para consulta interna (botón en EMAILS POR REFERENCIA y en la app OUR). Sin clave ni email: decisión de Juan, sabiendo que las referencias son cortas y se pueden adivinar (la página no muestra datos personales: solo pasos, fechas y la primera línea de la dirección).
- Enlace genérico: `https://dreamshappen.github.io/jotform-airtable/MI_ALQUILER.html` (sin `?c=`) → formulario «Referencia del piso». Con `?ref=HE4A` se rellena y carga sola.
- dh-datos: `/estado?ref=<REF>[&t=entrada|salida]`. Busca la referencia en CARTERA INMUEBLES y usa CÓDIGO ENTRADA o CÓDIGO SALIDA. Si tiene los dos y no se dice cuál, devuelve `{elige:true}` y la página pregunta «Mi llegada al piso / Mi salida del piso». Sin códigos → «Todavía no hay seguimiento». Límite: 40 referencias distintas por IP y hora (el mismo de siempre).
- Los enlaces con código (`?c=`) de los emails siguen igual.
- Consulta interna: botón «Ver «Mi alquiler» de REF ›» en EMAILS POR REFERENCIA (abre `MI_ALQUILER.html?ref=REF`) y tarjeta «MI ALQUILER (ESTADO DEL PISO)» en la app OUR (sección PROCESOS, después de MYPROPERTY) → `MI_ALQUILER.html`. dh-datos con `/estado?ref=` desplegado el 16/12/2026.

## 17/12/2026 — «Mi alquiler»: pisos con el alquiler en curso (sin entrada ni salida en marcha)
- Con `?ref=` y sin CÓDIGO ENTRADA ni CÓDIGO SALIDA (dh-datos responde `sincodigo`), ya no sale solo «Todavía no hay seguimiento»: título «No hay ninguna entrada ni salida en marcha», texto que remite a MY HOME si ya vive en el piso (o «vuelve en unos minutos» si acaba de reservar), tarjeta grande MY HOME y ayuda de estancia (FAQ + MY HOME). En inglés igual.
- `&ag=1` (lo añade el botón «Ver «Mi alquiler» de REF» de EMAILS POR REFERENCIA): en ese caso añade una nota para la agencia: las incidencias y comunicaciones durante el alquiler están en EMAILS POR REFERENCIA, sección «Durante el alquiler» (lee JotForm y SEGUIMIENTO INCIDENCIAS desde el artefacto, no desde dh-datos).

## 17/12/2026 — Campo oculto SID INCIDENCIA en ENVIAR PRESUPUESTO, APROBAR PRESUPUESTO, RESOLVER y FINALIZAR
- En JotForm se añadió a cada uno un campo de texto oculto «SID INCIDENCIA» (nombre `sidIncidencia`) justo después de REFERENCIA, como el que ya tenía ENVIAR INCIDENCIA (`q416`). IDs: FINALIZAR_INCIDENCIA `q412`, ENVIAR_PRESUPUESTO `q416`, APROBAR_PRESUPUESTO `q407`, RESOLVER_INCIDENCIA `q408`.
- En GitHub no se reexportó: se insertó el mismo `<li>` que genera JotForm (copiado de la página publicada) tras el campo REFERENCIA. Si se reexportan, el campo ya viene en el export.
- Se rellena desde el enlace (`&sidIncidencia=ID del envío de COMUNICAR INCIDENCIA`): lo ponen los botones de siguiente paso del PANEL POR REFERENCIA. Así cada paso queda enlazado a su incidencia sin asociarlo por fecha.
- Make (17/12): los botones de los emails al propietario ya llevan referencia y SID:
  - 08.- ENVIAR INCIDENCIA (8199866), módulos 75/76/77 → `RESOLVER_INCIDENCIA.html?referencia={{37.request.q411_referencia}}&sidIncidencia={{37.request.q416_sidIncidencia}}` (antes, sin parámetros).
  - 09.- PRESUPUESTO (8491583), módulos 75/76/77 (con adjunto) y 85/86/88 (sin adjunto) → `APROBAR_PRESUPUESTO.html?referencia={{37.request.q415_referencia}}&sidIncidencia={{37.request.q416_sidIncidencia}}`.
  - Copia previa del 09 en `herramientas/make/backups/09_ENVIAR_PRESUPUESTO_emails_ANTES_SID_2026-12-17.json`.
  - Si el SID viene vacío (envío antiguo sin SID), el formulario se abre igual con la referencia.

## 17/12/2026 — DH EXTRA «REFERENCIA DESDE EL ENLACE» en 32 formularios
- Problema: al abrir un formulario con `?referencia=XXX` (pestaña Formularios del PANEL POR REFERENCIA, botones de incidencias), JotForm escribe la referencia después de nuestros scripts y en muchos formularios (FINALIZAR, RESOLVER, AGENCIA AL INQUILINO/PROPIETARIO…) no se lanzaba el autorrelleno de Airtable hasta tocar el campo.
- Solución: bloque `DH EXTRA - REFERENCIA DESDE EL ENLACE` justo antes de `</body>`. Solo actúa si la URL trae `referencia=`; a los 0,6 / 1,5 / 3 s lanza una vez el evento `input` sobre el campo `q…_referencia` si la DIRECCIÓN sigue vacía (si otro DH EXTRA ya lo rellenó, no hace nada).
- Formularios: todos los de la pestaña Formularios del panel salvo AUTORIZACION_COMERCIALIZACION y CAMBIO_INQUILINO (su campo de referencia no se llama `referencia`), ALTA_PROPIEDAD, MODIFICAR_DATOS y VERIFICACION_PERFIL_SOLVENCIA.
- **Al reexportar cualquiera de estos formularios desde JotForm, volver a poner este bloque.**

## 17/12/2026 — EMAILS POR REFERENCIA pasa a ser PANEL POR REFERENCIA (fase 1)
- El artefacto de Claude se llama ahora PANEL POR REFERENCIA (mismo enlace: los enlaces de los emails de las skills siguen funcionando y abren la pestaña Emails con el email marcado).
- Tres pestañas: **Seguimiento** (fase del piso, botón «Mi alquiler» y «Durante el alquiler»: avisos, incidencias, SEGUIMIENTO INCIDENCIAS, hitos y cronología, leídos de JotForm y Airtable solo al abrir esta pestaña), **Emails y teléfonos** (contactos y tarjetas de email de siempre) y **Formularios** (todos los de GitHub con `?referencia=REF`, separados en Agencia, Inquilino y Propietario, con «Copiar enlace» para reenviarlos).
- Aviso para la agencia en MI_ALQUILER.html (`&ag=1`) actualizado: «PANEL POR REFERENCIA, pestaña Seguimiento».
- Fase 2 (17/12): tarjetas Entrada y Salida en Seguimiento, calculadas en el panel con la misma lógica que dh-datos `/estado` (worker.js) leyendo CARTERA INMUEBLES, DATOS INQUILINOS y, solo con CÓDIGO ENTRADA, DOCUMENTACION INQUILINOS. Si se cambia la lógica de pasos en worker.js, cambiarla también en el panel (función `pasosMi`).
- «Durante el alquiler» solo se carga al pulsar «Cargar incidencias y comunicaciones» (lo que más consume: filtro IA de JotForm + lectura de cada envío).
- Fase 3 (17/12): cada incidencia lleva botones de siguiente paso según su estado (abierta: ENVIAR INCIDENCIA con `sidIncidencia` y AGENCIA AL INQUILINO con `idIncidencia`; trasladada: ENVIAR PRESUPUESTO / AGENCIA AL PROPIETARIO; en resolución: FINALIZAR INCIDENCIA…). En el enlace solo van la referencia y el ID de la incidencia. ENVIAR PRESUPUESTO, APROBAR PRESUPUESTO, RESOLVER y FINALIZAR no tienen campo de ID de incidencia: para enlazarlos de verdad habría que añadir en JotForm un campo oculto «SID INCIDENCIA» y reexportar. → Hecho el 17/12 (sección «Campo oculto SID INCIDENCIA»).

## 17-18/12/2026 — PANEL POR REFERENCIA: cabecera, Cartera y anotaciones
- Emails y teléfonos: en el menú de accesos, Reservas, Documentación y Contratos van en una misma fila (`div.mrow`).
- Cabecera de Seguimiento: chips 💶 Renta (ALQUILER `fldt7IZp3RqfBgjFF`), 📝 modalidad (MODALIDAD; vacío = Honorarios) y 📄 Contrato (Fecha CHECK IN → Fecha CHECK OUT). Son las fechas de la reserva en curso en CARTERA INMUEBLES.
- Títulos «Entrada» y «Salida» de Mi alquiler como etiqueta de color (el de la tarjeta).
- **Cartera** es la primera pestaña (`#cartera`, `data-tab="car"`) y la que sale al abrir. Al buscar o abrir un piso se pasa a Seguimiento; en la pestaña Cartera se ocultan la cabecera y los datos de la referencia, sin borrarlos.
- «Revisar cartera» sin referencia: revisa todos los pisos de los últimos N días. Con una referencia escrita: abre su Seguimiento y carga directamente sus incidencias de esos N días (`CAR.viaRev` → `CAR.dirN` → `loadDurante`). «Buscar» no carga incidencias (para no consumir); «Desde» queda en la entrega de llaves.
- «Abrir REF ›» en una tarjeta de la Cartera reutiliza lo ya leído en la revisión (`CAR.por`, `CAR.from`, `CAR.segTodo`): las incidencias salen cargadas con el mismo periodo, sin volver a consultar JotForm.
- «✎ Anotar actualización» (añadido en otra conversación, permiso `create_records_for_table`): escribe una fila en SEGUIMIENTO INCIDENCIAS. Desde el 18/12, la anotación más reciente con el mismo OBJETO que la incidencia (el que sale prerrellenado) y de fecha igual o posterior a su último paso de JotForm manda sobre el estado de la tarjeta («Cerrada / resuelta» → cerrada) y se muestra como «✎ Anotado el … por …». La Cartera aplica lo mismo, así que esos avisos desaparecen al volver a revisar.
- AGENCIA AL INQUILINO (responder al inquilino) no avanza la incidencia: para cerrarla, FINALIZAR INCIDENCIA o anotación «Cerrada / resuelta».

## 16/12/2026 (tarde) — Easy Living: precio sin IVA, iconos y DATOS RESERVA
- Textos al inquilino sin IVA: «36 € por residente y mes» en EASY_LIVING.html (tabla: una sola columna «Total por residente», 36 € × meses), DOCUMENTACION_CONTRATO.html, PAGO_RESERVA.html, CONFIRMAR_FECHA_SALIDA.html, i18n.js, formularios JotForm DOCUMENTACIÓN CONTRATO y CONFIRMAR EASY LIVING, email del escenario 18.AT-MK (copia previa en BACKUP MAKE) y flyer. El texto de HONORARIOS («más el IVA correspondiente») no se toca.
- Decidido por Juan: 36 € por residente y mes, sin mencionar nunca el IVA. Fórmula de EASY LIVING POR RESIDENTE (CARTERA INMUEBLES) cambiada de meses × 36 × 1,21 a meses × 36 (TEST1: 9,5 meses → 342 €). Es el importe que sale en los emails de CHECK IN (08.DL, 09.DL, 08.JF-AT).
- DOCUMENTACION_CONTRATO.html: 4 iconos bajo el sello (Wi-Fi, Seguro de hogar, Menaje de cocina y textil, App MYHOME). La opción SÍ muestra los servicios entre paréntesis; el VALOR que se envía no cambia (lo usan las condiciones y Make).
- DATOS_RESERVA.html: recuadro «Easy Living · Precio: 36 € por residente y mes. Se abona de una vez en la entrega de llaves. Ver todos los servicios», debajo del texto 4), solo si MODALIDAD = EASY LIVING (no se envía).
- MYHOME, página Ayuda: «¿Buscas tu contrato?» → «Lo tienes en el email de Jotform Sign que recibiste al firmar.» (+ inglés) e icono PDF outline.

## 16/12/2026 (tarde) — Prueba completa TEST1 (contrato nuevo, Easy Living): DATOS RESERVA → PAGO RESERVA → DATOS CONTRATO → DOCUMENTACIÓN CONTRATO
- Make 02.- (CONFIRMACIÓN PAGO) estaba DESACTIVADO desde el 15/12 a las 23:51; Juan pidió activarlo. Al activarlo salió la cola: TEST1 y un pago real de DRC77 (confirmación enviada al inquilino con ~18 h de retraso).
- 02.- ruta primera vez: el texto Easy Living decía «36 € + IVA»; corregido a «36 € por residente y mes» (blueprint reimportado, inmediato y activo; copia previa en BACKUP MAKE).
- DATOS_CONTRATO.html: con EASY LIVING, la pregunta del Wi-Fi (315) se ocultaba con JotForm.hideField y el servidor rechazaba el envío («QUIERO WIFI… is required»). Ahora solo se oculta a la vista y se envía NO. Probado: envío correcto.
- Resto OK: 01.- (documento de reserva y enlace de pago, importe 450 €), 10.JF-AT, 03.- (email con enlace a DOCUMENTACIÓN y contrato en Dropbox), 12.JF-AT (línea en DOCUMENTACION INQUILINOS con EASY LIVING = SÍ y aviso a reservas@).
- /MAIN/EASY LIVING.docx (cláusula TERCERA: «36 € + IVA», desglose base + IVA 21 %): plantilla interna que no usa ninguna automatización ni ve el inquilino. Juan decide mantenerla así (16/12/2026). Si algún día se envía al inquilino, hay que quitarle el IVA antes.

## 16/12/2026 (noche) — Archivo de autorizaciones Easy Living y Easy Rental → Easy Living
- Dropbox: carpeta /🟠 DREAMSHAPPEN/EASY LIVING creada para guardar las autorizaciones.
- JotForm, DOCUMENTACIÓN CONTRATO (253184377345362): PDF propio «AUTORIZACIÓN SERVICIO EASY LIVING» (PDF Editor, id 10263495327845065) con referencia, dirección, nombre, bloque Easy Living, SÍ, firma y fecha. El PDF del informe de solvencia (10253183614864058) no se toca.
  Descarga: https://eu.jotform.com/API/pdf-editor/generatePDF?type=PDFv2&formid=253184377345362&reportid=10263495327845065&submissionid=<ID>&useNew=1&forDownload=1 (probado con sesión; falta probar desde Make con la conexión de JotForm).
- Make 12.JF-AT: nueva ruta 3 del router 9 «Easy Living: ha marcado SÍ» → módulo 11 Jotform «Make an API call» (conexión DATOS CONTRATO, GET /pdf-editor/generatePDF con type=PDFv2, formid, reportid, submissionid={{1.submissionID}}, useNew=1, forDownload=1) → módulo 12 Dropbox subir {{11.body}} a /🟠 DREAMSHAPPEN/EASY LIVING como «REF - NOMBRE - EASY LIVING - AAAA-MM-DD.pdf». Probado (repetición del envío de TEST1): PDF correcto en la carpeta; la línea duplicada de Airtable se borró.
- Make 19.JF-AT (rectificaciones de CONFIRMAR EASY LIVING): tras el email, filtro «Ha dicho SÍ» → módulo 4 igual con formid 263485345194061 y reportid 10263496619736069 (PDF por defecto del formulario: referencia, nombre, bloque Easy Living, confirmación y firma) → módulo 5 Dropbox «REF - NOMBRE - EASY LIVING RECTIFICADO - AAAA-MM-DD.pdf». PDF comprobado desde el navegador; sin prueba real (no hay envío de rectificación con línea viva).
- Copias previas: BACKUP MAKE «12.JF-AT … ANTES PDF EASY LIVING» y «19.JF-AT … ANTES PDF EASY LIVING». Ambos escenarios inmediatos y activos.
- «Easy Rental» cambiado a «Easy Living» en faq.html (ES/EN), fuentes/quiero-reservar.txt y el manual de procesos. Web de IONOS: Juan pide cambiar SOLO el nombre «Easy Rental» por «Easy Living» (nada más). HECHO 17/12 y publicado:
  - «Quiero reservar» (módulo HTML #dhr-reservar, franja .gar): «Easy Rental / Garantía de seguro de hogar» → «WIFI / Contratando Easy Living»; «Seguro de hogar / coberturas básicas de daños para inquilinos» → «Seguro de hogar por daños / Contratando Easy Living»; «Respuesta en el día / reservas@dreamshappen.es (mailto)» → «App MYHOME: respuestas en el día / Contratando Easy Living» (por petición de Juan). Tarjeta «Durante tu estancia»: solo «Easy Rental» → «Easy Living». Para deshacer: estos son los textos originales exactos.
  - Página oculta «EASY RENTAL» (URL /viviendas-de-alquiler/student-living-fee, sin cambiar): título y título SEO → «EASY LIVING»; en el contenido, los dos titulares y «nuestro Easy Rental» → Easy Living. OJO: esa página sigue diciendo «por 19€/mes» y tiene un botón «DESCARGAR DOCUMENTO» (no tocados, Juan pidió solo el nombre).
  - fuentes/quiero-reservar.txt actualizado con la franja nueva.

## 17/12/2026 — BACKUP MAKE (9348966): límite 100 en los registros de almacenes de datos

El 17/12 a las 3:30 falló con «[400] Bad Request: Available maximum limit 100» en el módulo 25 (`/v2/data-stores/{id}/data`), que tenía `pg[limit]=1000`. Ese endpoint de Make admite como mucho 100. Puesto `pg[limit]=100`; solo hay un almacén (INFORMES SOLVENCIA, 7 registros). Si algún almacén llega a 100 registros, el módulo 33 «Aviso: almacén con 100+ registros» (filtro length(25.body.records) >= 100) manda un email a info@ y entonces habrá que paginar con `pg[offset]`. Los módulos de escenarios y webhooks siguen con 1000 y funcionan. Ejecución de prueba correcta el 17/12.

## 18/12/2026 — PAGO RESERVA: quinta opción «OTRAS SITUACIONES»

En «ESPECIFICÁNOS LO SIGUIENTE POR FAVOR» (q286) hay una 5.ª opción, «OTRAS SITUACIONES», en JotForm (253172214183349) y en PAGO_RESERVA.html. Muestra la cuenta de la agencia (289 AGENTE, 290 IBAN, 291 SWIFT, 292 BANCO) y el importe 300 «te lo indicamos nosotros», igual que los cambios de inquilino: en el HTML se añadió el término `term_dh_otras_situaciones` a la misma condición (id 1774979912411). La traducción «OTHER CASES» ya existía en i18n.js (sin cambio de versión). Por decisión de Juan no se envía nada automático ni al inquilino ni a los propietarios: 02.- (8076148) no tiene ruta para esta opción, y 10.JF-AT (9404070) la excluye en el filtro del módulo 40, así que no crea fila en PENDIENTE WEB. Solo llega el aviso normal de JotForm.

## 18/12/2026 — 04.DL (9228864): el aviso al propietario ya no depende de la franja

Antes el módulo 1 buscaba `Fecha CHECK OUT ANTERIOR` = hoy+25 **y** `CONFIRMACION FRANJA HORARIA` = NO, así que si el inquilino ya había rellenado DEVOLUCIÓN DE FIANZA, el propietario no recibía «CHECK OUT. ACTIVAMOS BÚSQUEDA» (pasó en M72B: la inquilina confirmó y rellenó la franja el 20/11). Ahora la búsqueda es `AND(IS_SAME(DATEADD(TODAY(), 25, 'days'), {Fecha CHECK OUT ANTERIOR}, 'day'), {CONTRATO} = '')` y la condición de franja está solo en el filtro «Inquilino sin franja» del email 2 al inquilino. Los emails 5, 9 y 8 a P1, P2 y P3 salen siempre que haya email. El aviso de M72B se envió a mano el 18/12 a mgil@reformaspergola.com con una ejecución puntual del escenario (búsqueda por referencia y email 2 desactivado), y después se dejó como queda descrito.

## 16/12/2026 — EMAILS POR REFERENCIA (hoy PANEL POR REFERENCIA): botón centrado y títulos destacados

Al buscar una referencia, el botón «Ver «Mi alquiler» de REF ›» (abre `MI_ALQUILER.html?ref=REF`) sale centrado bajo los datos del piso. Los títulos de cada grupo (Reservas, Contratos…) van en una banda azul marino (#102F46) con letra blanca y el nombre de la skill en naranja claro (#FFB27A). Petición de Juan para que sea más visual. Manuales 1, 2 y 3 actualizados el 18/12/2026 (doc, .md y PDF).

## 18/12/2026 — Reserva bloqueada: PAGO RESERVA no deja pagar un piso ya reservado

- **Airtable, CARTERA INMUEBLES:**
  - `RESERVA BLOQUEADA` (fórmula, `fldT7t3dV3aXrTMt9`): SI si `BLOQUEAR RESERVA` está marcada, o si la `Fecha CHECK IN` es de hoy en adelante y `PERMITIR NUEVA RESERVA` no está marcada. La Fecha CHECK IN solo la escribe 10.JF-AT al recibir un PAGO RESERVA «primera vez», así que «fecha futura» = reserva pagada con check-in pendiente. Se libera sola el día después del check-in.
  - `BLOQUEAR RESERVA` (casilla, `fldc7lywCGp8NTTNv`): bloqueo manual, haya o no reserva.
  - `PERMITIR NUEVA RESERVA` (casilla, `flduP41rErvJBWnC7`): deja pagar a una segunda persona para sustituir a la primera.
  - Las tres están en la vista ⚙️ AJUSTES de CARTERA INMUEBLES (RESERVA BLOQUEADA también en 🏠 RESUMEN PISOS y 🤖 CONTROL DEL SISTEMA).
- **Make 10.JF-AT (9404070), módulo 3:** además de EMAIL HASTA CHECK IN y Fecha CHECK IN, pone `PERMITIR NUEVA RESERVA` = false, así que tras el nuevo pago el piso vuelve a quedar bloqueado.
- **dh-datos (worker.js, versión a8a6cfee):** `RESERVA BLOQUEADA` añadido a las listas de DATOS_RESERVA y PAGO_RESERVA.
- **PAGO_RESERVA.html:** el bloque «REFERENCIAS BLOQUEADAS» consulta RESERVA BLOQUEADA y, con SI y la opción «ES LA PRIMERA VEZ QUE ALQUILO ESTE INMUEBLE», muestra «❌ Este piso ya está reservado…», oculta el justificante y desactiva el envío. Renovaciones, cambios de inquilino y otras situaciones no se bloquean. La lista manual `BLOQUEADAS` sigue (bloquea cualquier opción). i18n.js v=16 con la traducción.
- **DATOS RESERVA (JotForm 252701841871356 + GitHub):** campo oculto `AVISO RESERVA` (`q305_avisoReserva`), relleno desde GitHub con «⚠️ YA RESERVADO - » si RESERVA BLOQUEADA = SI. El asunto de la notificación a reservas@ es ahora `{avisoReserva} {REFERENCIA} - Form Title` (con espacio entre los dos campos: JotForm quita el espacio final del valor y salía «…RESERVADO -TEST1»). El formulario se envía igual: solo avisa.
- **PANEL POR REFERENCIA (diseño final del 18/12):**
  - Resumen en tres filas: renta, modalidad, contrato y salida; la etiqueta de fase («Salida en curso», «Entrada en curso…», en verde la entrada); y, si hay reserva pagada, la etiqueta verde «Entrada en curso · reserva pagada · check-in DD/MM/AAAA» (o roja «Reserva bloqueada» si es un bloqueo manual) con el botón justo al lado y de la misma altura.
  - Botón con fondo blanco y borde de color, para no confundirlo con las etiquetas rellenas: rojo «🔓 Desbloquear reserva» (quita BLOQUEAR y marca PERMITIR) o verde «🔒 Bloquear reserva». Bloquear deja el bloqueo automático (BLOQUEAR y PERMITIR a false) si el piso tiene check-in futuro, y si no marca BLOQUEAR RESERVA.
  - Seguimiento › Mi alquiler: la tarjeta Entrada siempre en verde.
  - Emails y teléfonos: si conviven inquilinos actuales y nuevos (ENTRADA de DATOS INQUILINOS posterior a hoy), cada grupo lleva una fila de cabecera: naranja «🚪 Inquilinos actuales · salen el…» y verde «🆕 Nuevos inquilinos (reserva) · entran el…»; «Email hasta check in» va dentro del grupo de los nuevos.
  - Capacidad del artefacto: Airtable `update_records_for_table`.
- **Caso DRC77 (18/12/2026):** una segunda reserva (pagada antes de que existiera el bloqueo) sobrescribió la primera. Se deshizo a mano: EMAIL HASTA CHECK IN, Fecha CHECK IN, Fecha CHECK OUT, CÓDIGO ENTRADA (02.- había creado uno nuevo) y PRIMER PAGO restaurados con los valores de las ejecuciones de Make (02.- módulo 45, 03.- módulo 301); borradas su fila de DATOS INQUILINOS, sus filas de PENDIENTE WEB, su fila de CONTRATOS (la crea 07.JF-AT con DATOS CONTRATO), su documento de reserva y su contrato en Dropbox, y sus envíos de DATOS RESERVA, PAGO RESERVA y DATOS CONTRATO en JotForm. Procedimiento en el Manual 1, sección 5.

## 18/12/2026 (noche) — DOCUMENTACIÓN CONTRATO: avisos a reservas@ sin PDF y con la autorización de Easy Living solo con SÍ

Cambio hecho solo en JotForm (formulario 253184377345362, Ajustes): **GitHub no cambia**. `DOCUMENTACION_CONTRATO.html` envía a `eu-submit.jotform.com/submit/253184377345362`, así que los avisos y sus condiciones de email se aplican en JotForm al recibir el envío. No se ha tocado ningún campo ni ninguna condición de mostrar/ocultar.
- Motivo: el PDF «DOCUMENTACION CONTRATO» adjunto a la «Notificación 1» salía con el bloque, el sello y la firma de Easy Living también en HONORARIOS (caso DRC77), aunque al inquilino no se le mostrara nada. La nota del 15/12 («Ocultar campos vacíos») no bastaba.
- «Notificación 1» (reservas@, asunto `{REFERENCIA} - Form Title`): sin PDF adjunto. El documento «DOCUMENTACION CONTRATO» sigue en Documentos, sin uso.
- «Clone Of Notificación 1» (reservas@, asunto `{REFERENCIA} - Form Title - EASY LIVING SÍ`): adjunta el PDF «AUTORIZACIÓN SERVICIO EASY LIVING» (PDF Editor 10263495327845065).
- Condiciones nuevas, tipo «Cambiar el destinatario del email», sobre q368 «Confirmo el servicio Easy Living»: si es igual a «SÍ, solicito y autorizo…» → se envía el clon a reservas@; si no es igual (honorarios, con q368 vacío, o NO) → se envía la Notificación 1 a reservas@. JotForm solo manda un aviso con condición cuando la cumple: un email por envío.
- Make 12.JF-AT no cambia: con SÍ sigue guardando la autorización en /🟠 DREAMSHAPPEN/EASY LIVING (módulos 11 y 12) y con NO avisa a reservas@. Un email aparte con la autorización (módulo provisional) se probó y se quitó el mismo día para no duplicar.
- Si se reexporta el formulario a GitHub: nada que hacer por esto. Si se recrea en JotForm: repetir los dos avisos y las dos condiciones.

## 19/12/2026 — Emails de la salida (15A, 15B) y de CONTRATO A REVISAR (03.-)

- **03.- (8026355), módulo 29, «REF - CONTRATO A REVISAR» a reservas@:** se quita el bloque «PROCESO DE CHECK-IN» (puntos 1 a 5 y «Enviar por whats el enlace MYHOME»). Queda «Contrato para revisión de REF», el botón «ENVIAR CONTRATO CON ROLES A FIRMA» y ROLES FIRMA. Asunto y adjunto (.docx) sin cambios. Si se recrea el escenario, no volver a poner ese bloque.
- **15A.- (9458181), módulo 3, «REF - ENTREGA VIVIENDA» al inquilino:** Para = `{{ifempty(4.request.q402_emailInquilino; 20.`EMAIL INQUILINO`)}}` y firma = `{{ifempty(4.request.q360_nombreAgente; 20.`NOMBRE AGENTE`)}}`. Motivo: el CHECK-OUT de DRC77 (19/12) llegó sin los campos ocultos autorrellenados, el email se quedó sin destinatario y Make paró el escenario. Reactivado; salieron los emails pendientes de DRC77 y M72B.
- **15B.- (9149591), email a los propietarios tras la RESCISIÓN:** la versión sin cambio de titular sale siempre que haya reserva pagada (Fecha CHECK IN existe y ≥ fecha de salida q338), falten los días que falten; antes solo si la entrada era en 15 días o menos (`addDays(Fecha CHECK IN; -15)`). Filtros: 48/61 «Sin reserva pagada (con/sin gas)» y 89 «Reserva pagada (entran nuevos inquilinos)». Texto de los emails 90–92: «como ya hay nuevos inquilinos con la reserva pagada, no tienes que hacer el cambio de titular; lo harán ellos» (antes «como entran nuevos inquilinos en breve»).

## 19/12/2026 — Fichas propias de los pisos (`pisos/`), buscador de la web, Garantía y textos de CHECK IN por modalidad

### Fichas de piso en `alquiler.dreamshappen.es/pisos/REF.html`
Páginas propias para que el interesado pueda reservar sin visitar el piso (fotos, vídeos y descripción de Idealista + datos vivos de Airtable). No son formularios de JotForm: todo vive en GitHub.
- **Plantilla única:** `pisos/ficha.js` (pinta la página) y `pisos/ficha.css` (diseño). Cambiar uno de estos dos archivos cambia **todas** las fichas. Al cambiarlos, subir el número `?v=` en las fichas (`ficha.css?v=N`, `ficha.js?v=N`) para que el navegador no use la copia antigua.
- **Cada `pisos/REF.html` solo lleva `var DATOS = {…}`** con lo copiado del anuncio de Idealista: `ref`, `titulo`, `sub` (ubicación · metro · vivienda, separados por « · »; la ficha los pinta como tres etiquetas), `idiomas`, `idealista`, `fotos` (src + etiqueta), `videos`, `intro`, `puntos`, `caracteristicas`, `ubicacion`, `mapa`, `alquiler` (solo de reserva). Lo rellena / actualiza `/ficha-web-idealista`.
- **Fichas creadas:** M73A (prueba, 19/12 mañana) y 16 más el 19/12 tarde (BAR15, CONS1, DRC77, HER78, LP11, M71A, M71B, M72A, M72B, M7BJ, MA43D, PB24, PL34, SR7, TV9BD, TV9BI): pisos disponibles y de 1 habitación. La descripción de Idealista se copia sin el precio. El 19/12 noche, 15 más de 2 y 4 habitaciones (2 hab.: CAC1, SB3, RP2, HOR26, SAH2, MH21, DRC48, MH36, S44B4, MOL22, HE4B, BEN4; 4 hab.: PV204, MED45, ALO52): 32 fichas en total. HE4B se alquila sin amueblar (lo dice su ficha).
- **Datos vivos de Airtable** (CARTERA INMUEBLES, por el intermediario dh-datos, regla `FICHA`): ALQUILER (precio), FIANZA, IMPORTE RESERVA, MODALIDAD, Nº HAB, DIRECCIÓN (el intermediario quita piso y puerta: devuelve solo calle y número), ESTANCIA MÍNIMA, URL ANUNCIO, Fecha CHECK OUT, CONFIRMACION FECHA SALIDA, RESERVA BLOQUEADA y REFERENCIA. El campo WIFI **no** se expone (puede llevar la contraseña).
- **Disponibilidad:** RESERVA BLOQUEADA = SI o CONFIRMACION FECHA SALIDA ≠ SI → «ALQUILADO HASTA» Fecha CHECK OUT + 2 días (limpieza); CONFIRMACION FECHA SALIDA = SI → libre desde Fecha CHECK OUT + 2 días (o inmediata si ya pasó).
- **Botones:** «QUIERO RESERVAR» → `DATOS_RESERVA.html?referencia=REF`. «Solicitar visita o videovisita» → si está libre, `cal.com/dreamshappen/visita-<ref en minúsculas>?overlayCalendar=true` (un evento por piso en cal.com; aún no creados todos); si está alquilado, los dos botones abren antes el aviso «Este piso está ahora alquilado…» (no se puede visitar, se puede reservar online para la fecha en que queda libre, con la Garantía Dreams Happen). Barra inferior fija con precio y QUIERO RESERVAR cuando el precio deja de verse.
- **«Lo que pagas»** (sustituye a las filas Fianza / Reserva / Wi-Fi / Easy Living). Cada pago con su momento en naranja:
  - HONORARIOS: **Fianza · una mensualidad** (AL RESERVAR: fianza completa, es tu reserva; sin repetir el importe) · **Honorarios de agencia · una mensualidad** = ALQUILER (EN LA ENTREGA DE LLAVES) · **Wi-Fi** 19 €/mes (EN LA ENTREGA DE LLAVES, todos los meses de la estancia).
  - EASY LIVING: **Fianza · una mensualidad** con desglose AL RESERVAR (tu reserva, 30 % = IMPORTE RESERVA) y EN LA ENTREGA DE LLAVES (resto) · **Easy Living** 36 €/mes «Incluye Wi-Fi, seguro de hogar y menaje; ver servicios →» (EN LA ENTREGA DE LLAVES, por residente y todos los meses del contrato). Sin fila de Wi-Fi.
  - Debajo de la fianza, en negrita: «La reserva no es un pago extra: es la propia fianza / es una parte de la fianza.» + «Se devuelve al finalizar el alquiler, según contrato.»
- **«Así se reserva este piso»**: los 4 pasos de Quiero reservar (Resérvalo · 2 minutos; Paga la reserva · mismo día; Firma online · 2-5 días; Recoge las llaves · tu fecha de entrada, o «desde el …» si está alquilado), siempre visibles encima de QUIERO RESERVAR, y enlace «Ver el proceso en detalle» que despliega qué hace falta en cada paso (paso 3: documento de identidad, matrícula o carta de admisión, documentación de solvencia y, en su caso, la del avalista).
- **Easy Living solo si MODALIDAD = EASY LIVING** (etiqueta, pago, bloque «Servicios Easy Living» y enlace a `EASY_LIVING.html`).
- Otros bloques: Garantía Dreams Happen (enlace a `GARANTIA.html`), «Cómo saber que somos nosotros» (antiestafas, con teléfono), enlace «Ver un ejemplo» de Mi alquiler (`MI_ALQUILER.html?demo=entrada`, con `&el=1` si es Easy Living), FAQ al final. En escritorio, fotos y columna de precio con un ancho parecido; fotos y vídeos se abren desde los botones de la foto principal.
- **Pruebas sin tocar Airtable:** `?prueba=alquilado`, `libre`, `easyliving`, `honorarios` (se pueden combinar con comas).
- **Airtable:** campo nuevo **ESTANCIA MÍNIMA** (`fld5OKrT5VymqLc3W`, desplegable: 1 mes … 12 meses, Consultar, Larga duración); todos los pisos en «6 meses» por defecto. Descripción de **MODALIDAD** (`fldnPqMeHe8w237Fz`) actualizada: la pone Juan a mano, manda en todos los sitios y ningún escenario de Make la cambia.
- **dh-datos:** regla `FICHA` y la línea que recorta la DIRECCIÓN, desplegadas en Cloudflare. **La copia `herramientas/cloudflare/worker.js` puede no estar al día respecto a lo desplegado** (la regla DATOS_RESERVA desplegada tiene más campos): antes de editar el worker, partir del código desplegado, no de la copia.

### Enlaces a las fichas en la web (IONOS, publicado 19/12/2026)
- **Tarjetas de Alquiler** de los pisos con ficha (17 el 19/12 tarde, 32 desde el 19/12 noche): la **foto** y **«Ver ficha completa»** (en negrita) llevan a `alquiler.dreamshappen.es/pisos/REF.html`; debajo, párrafo nuevo **«Ver en Idealista»** (14 px, sin negrita) al anuncio. El chip de la etiqueta se ha dejado como estaba (sin enlace, salvo M72B → ficha). Verificado en la web publicada: 17/17 con foto y texto a la ficha y 17 «Ver en Idealista».
- **Mapas:** en los Módulos HTML de los mapas de 1, 2, 3 y 4 habitaciones hay `var FICHAS = {"REF":"…/pisos/REF.html"}` y, al principio de `function ficha(el,ref){`, `if(FICHAS[ref]){window.open(FICHAS[ref],'_blank');return}`: al pulsar el piso en el mapa se abre su ficha. 1 hab.: M73A, M72B, PL34, M71B, HER78, MA43D, DRC77, TV9BD, M72A, CONS1, M7BJ, M71A, TV9BI. 3 hab.: BAR15, PB24, SR7, LP11. 2 hab.: CAC1, SB3, RP2, HOR26, SAH2, MH21, DRC48, MH36, S44B4, MOL22, HE4B, BEN4. 4 hab.: PV204, MED45, ALO52.
- El campo `url` de PISOS (mapa) y el número del anuncio para VIDEOS siguen siendo de Idealista (sacar el número de «Ver en Idealista»).
- `/ficha-web-idealista` (prompt en Airtable PROMPTS CLAUDE) actualizado: lista de los 17 pisos, la ficha no se toca al cambiar fechas o precio (los lee de Airtable), cómo crear una ficha nueva y enlazarla en IONOS.

### «Mi alquiler» de ejemplo (`MI_ALQUILER.html?demo=entrada|salida`)
Modo de ejemplo sin datos (ref «EJEMPLO», «Calle de ejemplo, Madrid»), con los enlaces desactivados y una tarjeta EJEMPLO con botones Entrada / Salida. Con `&el=1` enseña Easy Living; sin él, no (pisos con honorarios). La ficha añade `&el=1` solo si el piso es Easy Living.

### Buscador de pisos en la web (IONOS)
- Código en `herramientas/web/buscador-pisos.html` (copia de lo publicado). Busca por referencia, calle o metro y lleva a la tarjeta del piso (`#piso-REF`, que la resalta).
- Publicado en: Alquiler (módulo «Selector de alojamientos», bajo «Tipos de alojamiento» y antes de los botones de nº de habitaciones, para el móvil), encima de cada uno de los 5 mapas (buscador pequeño; reintenta hasta que IONOS pinta el mapa) y arriba del módulo HTML de Quiero reservar (con botón «Reservar» para los libres → DATOS_RESERVA con la referencia). Fuera de Alquiler lee la página de Alquiler para buscar.

### GARANTIA.html
Página «Garantía Dreams Happen» (propuesta, pendiente de que Juan revise las condiciones): el piso que ves es el piso que recibes; si al entregar las llaves no está como en fotos y vídeos, se devuelve la reserva. Enlazada desde las fichas.

### Make: emails de CHECK IN según MODALIDAD (19/12/2026)
08.DL (9299054, módulo 2), 09.DL (9299276, módulo 2) y 08.JF-AT (9302689, módulos 6 y 7):
- HONORARIOS: honorarios de agencia de una mensualidad + «Pago de internet por la totalidad de la estancia, en caso de haberlo solicitado».
- EASY LIVING: resto de la fianza (FIANZA PENDIENTE) + punto aparte «Pago del servicio Easy Living confirmado por cada residente (EASY LIVING POR RESIDENTE € por residente) por la totalidad de los meses del contrato» con el enlace «Qué incluye Easy Living». Sin mención al wifi.
Copia del texto anterior en `herramientas/make/backups/`.

## 19/12/2026 (tarde) — Coordinación web, Idealista y fichas: 3 arreglos

- **Ficha de GitHub (`pisos/ficha.js`, v=33):** con RESERVA BLOQUEADA = SI el piso nunca sale disponible. Si la Fecha CHECK OUT ya pasó (sale el inquilino anterior y el nuevo aún no ha enviado DATOS CONTRATO), la etiqueta es «RESERVADO» y los botones enseñan el aviso de alquilado. Antes, en ese hueco, salía «DISPONIBILIDAD INMEDIATA».
- **PANEL POR REFERENCIA:** los botones «Bloquear reserva» / «Desbloquear reserva» crean además una fila PENDIENTE en PENDIENTE WEB (ORIGEN MANUAL, CAMBIO = qué hay que hacer en la web e Idealista), para que la skill /ficha-web-idealista la recoja. Las fichas de GitHub y PAGO RESERVA no la necesitan: leen Airtable en directo.
- **Make 05.JF-AT. DEVOLUCIÓN DE FIANZA (9271644), módulo 13:** solo crea la fila DEVOLUCIÓN FIANZA en PENDIENTE WEB si la fecha de la franja es distinta de la Fecha CHECK OUT ANTERIOR (o esta está vacía). Con la misma fecha la web no cambia y la fila sobraba (filtro «Solo si la fecha de la franja cambia la salida»).
- **Quién actualiza qué:** Airtable manda. Fichas de GitHub y bloqueo de PAGO RESERVA = automáticos. Web de IONOS e Idealista = filas de PENDIENTE WEB (10.JF-AT, 07.JF-AT, 04.JF-AT, 03.DL, 05.JF-AT, panel o a mano) + `/ficha-web-idealista pendientes`. Lo que se cambia solo en Idealista (precio, fotos, descripción) no llega a las fichas: los datos se cambian en Airtable y las fotos/descripción se vuelven a copiar a `pisos/REF.html`.

## 19/12/2026 (noche) — Prueba: etiqueta en directo en la web de IONOS (solo DRC77)

- **dh-datos** (Cloudflare, versión 52556434): `ORIGENES` acepta también `https://www.dreamshappen.es` y `https://dreamshappen.es` (copia en `herramientas/cloudflare/worker.js`). Límite sin cambiar: 40 referencias por hora y visitante, por eso la prueba es con un piso.
- **IONOS, página Alquiler, Módulo HTML del mapa de «1 habitación»:** bloque nuevo «EN DIRECTO DESDE AIRTABLE» justo después de `var PISOS = [...]`:
  - `VIVO = ["DRC77"]`: para esos pisos lee CARTERA INMUEBLES (regla FICHA) al abrir la página y pone en la tarjeta el texto y el color de la etiqueta (verde #1b6b34 / rojo #b3261e) y en el mapa el estado y el texto. Misma regla que las fichas de GitHub (RESERVA BLOQUEADA o salida sin confirmar → ALQUILADO HASTA salida + 2; RESERVADO si esa fecha ya pasó; salida confirmada → DISPONIBLE salida + 2 o DISPONIBILIDAD INMEDIATA).
  - `LIMPIA = []`: pisos cuya foto de la tarjeta es ya la limpia; a esos el código les pinta el cartel RESERVADO (rojo, diagonal, borde blanco). DRC77 no está porque su foto lleva el cartel de Juan.
  - El reparto del mapa (`dividir()`) y el dibujo esperan a los datos como mucho 2,5 s (`vivoListo`); si Airtable no responde, se usa lo escrito a mano.
  - Prueba sin tocar Airtable: `www.dreamshappen.es/viviendas-de-alquiler/?dhprueba=libre` (o `alquilado`).
  - Para quitarlo: borrar el bloque y deshacer los dos cambios (`function dividir(){…}` → la línea original `PISOS=(function(L0){…})(PISOS);` y `if(!window.L||!vivoListo)return;if(!dividir.ok){…}` → `if(!window.L)return;`).
- **Sustituido el mismo 19/12 por la versión para todos los pisos (abajo).**

## 19/12/2026 (noche) — Etiquetas en directo y orden por fechas en TODA la web de IONOS

- **dh-datos** (versión 1fc204ef): ruta nueva `GET /disponibilidad` → `{hoy, pisos:{REF:{e:"D"|"A", t:"texto de la etiqueta"}}}` de todos los pisos de CARTERA INMUEBLES en **una sola consulta** (cuenta 1 en el límite por visitante, así que los 40/hora ya no afectan a la web). Sin datos personales; misma regla que `pisos/ficha.js`; se guarda 60 s en memoria. Copia en `herramientas/cloudflare/worker.js`.
- **IONOS, página Alquiler, los 5 Módulos HTML de mapa (1, 2, 3, 4 y 5 habitaciones):** el bloque «ETIQUETAS EN DIRECTO (19/12/2026)» (copia en `herramientas/ionos/etiquetas_en_directo.js`) va justo después de `var PISOS = [...]`. Sustituye al bloque de prueba de DRC77 (`VIVO`):
  - Al abrir la página, una consulta a `/disponibilidad` (compartida por los 5 módulos) pone en **todas las tarjetas** el texto y el color de la etiqueta (verde #1b6b34 / rojo #b3261e) y en cada mapa el estado y el texto. Si dh-datos tarda más de 2,5 s, el mapa usa lo escrito a mano en PISOS.
  - **Orden:** en cada bloque de habitaciones, primero los disponibles (DISPONIBILIDAD INMEDIATA y luego por fecha) y después los alquilados/reservados por la fecha en que quedan libres. Los de 3 habitaciones (3 rejillas) se ordenan como un solo bloque.
  - Las etiquetas escritas a mano con «LARGA» (ALQUILADO LARGA ESTANCIA / DURACIÓN) y las tarjetas sin referencia en Airtable (p. ej. Talavera) no se tocan y van al final del bloque.
  - `ALIAS = {SAM44B1:"S44B1"}`: referencias que en la web se escriben distinto que en Airtable.
  - `LIMPIA = [...]` en cada módulo: pisos de ese tamaño con la foto de la tarjeta ya sin cartel; a esos el código les pinta «RESERVADO» (rojo #f22b2b, borde blanco, girado -30°, letra 900 al 15 % del ancho de la foto, como el cartel de Juan) mientras estén alquilados o reservados y lo quita al quedar libres.
  - **Fotos limpias (19/12/2026 noche):** 48 tarjetas en LIMPIA. 7 ya tenían la foto limpia (M73A, M72B, PL34, BAR15, PB24, SR7, LP11) y en 41 se cambió la foto con cartel por su versión limpia de la biblioteca de IONOS (localizada comparando imágenes y revisada a ojo; CR26 con la 2.ª candidata). 1 hab.: M73A, M72B, PL34, M71B, HER78, MA43D, DRC77, TV9BD, M7BJ, M71A, TV9BI. 2 hab.: SB3, RP2, HOR26, SAH2, DRC48, MH36. 3 hab.: BAR15, PB24, SR7, QUIN1, TPA1, PD324, SJ58, SJ3, ALV27-3, PD320, ALV27-1, AC66, LAC11C, FC9, PD294, MR44, SL52, MOR12, OLI20, CR26, LP11, MA42D, ACU35, CED91, NAR58, PA7, PB5, AM39, MA41I. 4 hab.: PV204, MED45.
  - Siguen con el cartel pintado por Juan: los de «LARGA» (HE4B, BEN4, JF1, ESP17, LAC11D, ALO52, PCH95, RC17, MOL22) y 16 sin versión limpia segura en la biblioteca (M72A, CONS1, CAC1, MH21, S44B4, PAL25, MAN58, VILL64, AM58, GP22, HO254, SAM44B1, ML11, MA41D, HE4A, AM6). Para pasarlos: subir su foto limpia, ponerla en la tarjeta y añadir la referencia a LIMPIA del módulo de su tamaño.
  - Prueba sin tocar Airtable: `?dhprueba=libre` o `?dhprueba=alquilado`.
  - Para quitarlo: borrar el bloque de cada módulo y deshacer `function dividir(){…}` → `PISOS=(function(L0){…})(PISOS);` y `if(!window.L||!vivoListo)return;if(!dividir.ok){…}` → `if(!window.L)return;`.
- Con esto, para la web de IONOS la skill `/ficha-web-idealista` ya no tiene que cambiar etiquetas, mapas ni orden: solo fotos (cartel) mientras no estén en LIMPIA, altas/bajas de pisos y precios. Idealista sigue igual (con la skill).

## 19/12/2026 (noche) — Precio de la web de IONOS desde Airtable

- **dh-datos** (versión f5867196): `/disponibilidad` devuelve también `p` = ALQUILER redondeado de cada piso.
- **IONOS, los 5 Módulos HTML de mapa:** el bloque «ETIQUETAS EN DIRECTO» pone ese precio en la tarjeta («1.250 €/mes») y en `PISOS[...].precio` del mapa, también en los de larga estancia. Corrigió 6 precios que no coincidían con Airtable (MH36 2.550, S44B4 1.450, HE4B 1.875, CED91 1.800, ALV27-3 1.650, PCH95 1.200). MOL22 y la tarjeta de Talavera no están en Airtable: siguen a mano.
- Desde ahora, para cambiar el precio de la web basta con cambiar ALQUILER en Airtable (la ficha de GitHub ya lo leía). Idealista sigue a mano.

## 19/12/2026 (noche) — Las 16 fotos que faltaban, limpias

- Juan cambió en IONOS la foto de las 16 tarjetas que aún llevaban el cartel pintado (M72A, CONS1, CAC1, MH21, S44B4, PAL25, MAN58, VILL64, AM58, GP22, HO254, SAM44B1, ML11, MA41D, HE4A, AM6); todas siguen enlazando a su ficha de GitHub.
- Añadidas a `LIMPIA`: 1 hab. + M72A, CONS1 (13); 2 hab. + CAC1, MH21, S44B4 (9); 3 hab. + PAL25, MAN58, VILL64, AM58, GP22, MA41D, HO254, S44B1 (es SAM44B1 en la web), HE4A, AM6, ML11 (40). Total 64 pisos en LIMPIA; comprobado en la web publicada: 57 carteles pintados por el código (los alquilados).
- Solo siguen con el cartel en la foto los 9 de larga estancia (HE4B, BEN4, JF1, ESP17, LAC11D, ALO52, PCH95, RC17, MOL22), que no cambian.

## 19/12/2026 (noche) — Larga estancia desde Airtable, fotos limpias y ficha JF1

- **Regla nueva:** «ALQUILADO LARGA ESTANCIA» (sin fecha) sale solo si en Airtable, CARTERA INMUEBLES, **ESTANCIA MÍNIMA** dice «Larga estancia» (vale cualquier opción que contenga «larga», también la antigua «Larga duración»). Ya no se respeta la etiqueta escrita a mano en IONOS.
- **Airtable:** ESTANCIA MÍNIMA = «Larga estancia» (opción nueva) en HE4B, BEN4, ESP17, LAC11D, ALO52, PCH95, RC17 y JF1. Para quitarlo, volver a «6 meses» u otra opción: la web pasa sola a ALQUILADO HASTA / DISPONIBLE.
- **dh-datos** (`/disponibilidad`, desplegado con permiso de Juan): pide también ESTANCIA MÍNIMA; si contiene «larga» devuelve `{e:"A", t:"ALQUILADO LARGA ESTANCIA", l:1}` antes de mirar fechas.
- **Fichas GitHub** (`pisos/ficha.js`, v34 en las 73 fichas): con «Larga estancia» el estado es ALQUILADO LARGA ESTANCIA, «Disponible: Consultar» y «Estancia mínima: Larga estancia».
- **IONOS, 5 módulos de mapa:** quitada la excepción `/LARGA/` del bloque «ETIQUETAS EN DIRECTO» (copia en `herramientas/ionos/etiquetas_en_directo.js`); la etiqueta, el precio y el cartel salen de Airtable igual que en el resto. Los de larga estancia van tras los alquilados con fecha.
- **Fotos limpias** puestas en las tarjetas de HE4B, BEN4, ESP17, LAC11D, ALO52 y PCH95 (JF1 ya la tenía). Añadidas a `LIMPIA`: 2 hab. + HE4B, BEN4 (11); 3 hab. + JF1, ESP17, LAC11D, PCH95 (44); 4 hab. + ALO52 (3). Total 71 tarjetas con cartel automático.
- **RC17:** no hay versión limpia de su foto en la biblioteca de IONOS; sigue con el cartel pintado en la foto y fuera de `LIMPIA`. Para pasarlo: subir la foto limpia, ponerla en la tarjeta y añadir RC17 a `LIMPIA` del módulo de 3 hab.
- **JF1:** ficha nueva `pisos/JF1.html` (Idealista 106020578). En IONOS la foto y «Ver ficha completa» (en negrita) enlazan a la ficha, y se añadió «Ver en Idealista» (14 px, sin negrita). JF1 añadido a `FICHAS` del mapa de 3 hab.
- Precio de PCH95 en la tarjeta: ahora 1.200 € (el de Airtable).
- Sin cambios: MOL22 y Talavera (no están en Airtable).
- **RC17 (22:45):** Juan puso su foto limpia en IONOS; añadido a `LIMPIA` del mapa de 3 hab. (45). Total 72 tarjetas con cartel automático; solo MOL22 (no está en Airtable) sigue con el cartel en la foto.
- **MOL22 (22:52):** dado de alta en CARTERA INMUEBLES (`recLKPxXHmLAMvqVc`) solo con lo imprescindible: REFERENCIA, ALQUILER 1300, ESTANCIA MÍNIMA «Larga estancia», Nº HAB 2, DIRECCIÓN «Calle Molina 22, Madrid» y URL ANUNCIO (Idealista 108291023). La web ya lo pinta desde Airtable. A las 22:57 Juan puso la foto limpia y MOL22 se añadió a `LIMPIA` del mapa de 2 hab. (12). Total 73 tarjetas con cartel automático; ya ninguna lleva el cartel pintado en la foto.

## Vista previa al compartir (WhatsApp) — 20/12/2026

Todas las páginas llevan en la cabecera, justo después de `<title>`, un bloque marcado
`<!-- Vista previa al compartir (WhatsApp, etc.) -->` con las etiquetas `og:` (título, descripción, dirección e imagen).
No cambia nada de lo que se ve en la página: solo lo que aparece al pegar el enlace en WhatsApp, Telegram, etc.

- Formularios y demás páginas: imagen `og/formularios.jpg`. Mi alquiler: `og/mi-alquiler.jpg`. FAQ: `faq-og/` (ya existía).
- Se quitaron las etiquetas `og:` que trae el HTML exportado de JotForm (apuntaban a JotForm y a su logo).
- **Al reexportar un formulario de JotForm**: borrar las etiquetas `og:` de JotForm y volver a poner este bloque, con la dirección `https://alquiler.dreamshappen.es/<ARCHIVO>.html`.
- Fichas de pisos (`pisos/*.html`, todas desde 20/12/2026): `og:image` = la primera foto de `fotos` en DATOS; título y descripción = los de `<title>` y `<meta name="description">`. **Al crear una ficha copiando otra (p. ej. M73A) o al cambiar sus fotos, actualizar también `og:title`, `og:description`, `og:url` y `og:image`** para que no salga la foto de otro piso.
- Las imágenes deben ser JPG de 1200×630 y menos de 300 KB, o WhatsApp no las muestra.

## 20/12/2026 — CARTERA INMUEBLES reorganizada en vistas

- Vistas nuevas: 🏠 RESUMEN PISOS, 👤 PROPIETARIO, 🏦 PROPIETARIO · BANCO Y DOCUMENTOS, ⚡ SUMINISTROS, 📢 ANUNCIO WEB + IDEALISTA, 💶 CONDICIONES ECONÓMICAS (antes EASY LIVING), 🔑 ALQUILERES (antes ALQUILER / INQUILINO), 📨 CAMPAÑAS PROPIETARIOS, ⚙️ AJUSTES, 🤖 CONTROL DEL SISTEMA y Grid view (todos los campos, por bloques). Detalle en el Manual 1, apartado 2.
- Ninguna página de este repositorio, ni `worker.js` (dh-datos), ni `ficha.js` usa vistas: leen los campos por nombre o ID, así que no cambia nada aquí. Si una página nueva lee Airtable, que no dependa de una vista.

## ENVIAR por WhatsApp (enviar.html) — 20/12/2026

- `enviar.html`: página-app para el móvil (Safari → Compartir → Añadir a pantalla de inicio). Referencia opcional arriba;
  cada enlace tiene **WhatsApp** (abre WhatsApp con el mensaje escrito: emoji, título en negrita, explicación y enlace) y **Copiar**.
  Pestañas Inquilino, Interesados, Propietario y Agencia, y buscador.
- Cada formulario tiene su propia imagen de vista previa `og/<FORMULARIO>.jpg` (emoji, título y público: naranja inquilino,
  verde propietario, azul agencia) y su `og:title` / `og:description`.
- Textos de los mensajes y de las imágenes: `herramientas/whatsapp/wa_data.py`. Para cambiar un texto o añadir un formulario:
  editar wa_data.py, ejecutar `og_forms.py CLAVE` (imagen) y `build_enviar.py` (página), y poner las etiquetas og: en el HTML.
- MYHOME (app de JotForm, solo de reserva) y las páginas de www.dreamshappen.es (IONOS) muestran la vista previa que ellos tengan. Mi propiedad (alquiler.dreamshappen.es/mipropiedad) usa la imagen del salón.
- PANEL POR REFERENCIA (artefacto de Claude), pestaña Formularios: botón verde «📱 Enviar por WhatsApp» → `enviar.html?ref=REF`.
- Skill /ficha-web-idealista (PROMPTS CLAUDE, registro /FICHA-WEB-IDEALISTA): al crear una ficha desde M73A o cambiar fotos o textos,
  pone las etiquetas og: del piso. Prompt anterior en Dropbox /PROCESOS/PROMPTS CLAUDE/ANTES VISTAS-FICHAS 2026-12-20/.
- Manuales al día (20/12/2026): Manual 1 apartado 4 «Enviar enlaces por WhatsApp», Manual 2 apartado 5 «Vista previa en WhatsApp», Manual 3 registro.
- 20/12/2026: **misma estructura que la pestaña Formularios del PANEL POR REFERENCIA** (secciones Inquilino · Interesados · Propietario · Agencia, mismos grupos, mismo orden y mismos nombres). Añadidos «Web DreamsHappen» (Interesados) y el grupo «App» con OUR (Agencia); «Pisos disponibles» abre en `#Tipos-de-alojamientos`. El panel lleva la lista copiada de `build_enviar.py` (const FORMS): si se cambia una, cambiar la otra. Cambia solo la presentación: aquí, WhatsApp con imagen, emoji y texto; en el panel, enlaces para email con «Copiar enlace».

## OUR (our.html) — app interna de la agencia — 20/12/2026
- `our.html` sustituye a la app OUR de JotForm y absorbe la app ENVIAR. Pestañas: **Accesos** (herramientas y redes, SIN usuarios ni contraseñas) · **Procesos** (Manual de procesos en PDF, MYHOME, Mi propiedad, Mi alquiler) · **Formularios** (Inquilino · Interesados · Propietario · Agencia).
- Cada formulario: **Abrir** (con `?referencia=`), **WhatsApp** (mensaje + foto de vista previa), **Email** (`mailto:` con asunto «REF - TÍTULO» y el texto; solo falta el destinatario), **Copiar** y 👁 (ver mensaje). Referencia y buscador (en todo) arriba; recuerda pestaña y referencia.
- `enviar.html` ya no es una app: redirige a `our.html?ref=…#form` (los enlaces enviados siguen funcionando).
- **Lista ÚNICA de enlaces:** `herramientas/whatsapp/enlaces.py` (+ textos en `wa_data.py`). Tras cambiarla: `python3 herramientas/whatsapp/build_our.py` → genera `our.html`, `enviar.html` y `panel_forms.json` (pegar como `const FORMS=` en la pestaña Formularios del PANEL POR REFERENCIA). No editar `our.html` a mano. `build_enviar.py` retirado; `enviar_tpl_ANTIGUO.html` solo como referencia.
- Quitados a petición de Juan (no los usa): ENVIAR CONTRATOS A FIRMAR, RESERVA VACACIONAL y MANUAL INTERNO DE PROCESOS.
- **Usuarios y contraseñas cifrados** (20/12/2026, a petición de Juan): `vault.json` = caja cifrada (AES-GCM 256, clave derivada con PBKDF2-SHA256, 600.000 iteraciones) con la clave maestra de Juan/Olga. Se descifra solo en el navegador; nunca se guarda en claro (ni en localStorage). Se bloquea sola a los 15 min (o 5 min con la app en segundo plano). «✏️ Editar» → «Cifrar y preparar» genera el texto cifrado que se sube como `vault.json` (sustituyendo al anterior). Si se olvida la clave maestra, no hay recuperación. `our.html#editar=<base64 JSON>` abre el editor con usuarios ya puestos (el fragmento # no llega al servidor).
- (20/12/2026) Accesos organizados en **Herramientas** (día a día, también Olga: Airtable, JotForm, IONOS, Idealista, Dropbox, Cal.com, Zadarma, Cubicasa y redes) y **Técnicas** (buzones info@, reservas@, incidencias@, juancampos@; Make, GitHub, Cloudflare, Claude, O2, Hotmail, Apple ID; API keys de JotForm y Make, CLAVE_SOLVENCIA y códigos de recuperación). Quitados: servidor NAS. Botón «+ Añadir acceso» (se guardan en `x` dentro de la caja cifrada). Regla: si cambia la contraseña de un buzón, cambiarla también en las conexiones SMTP/IMAP de Make.
- (20/12/2026) `vault.json` subido con los datos de Juan. Quitadas de Técnicas las tarjetas API key JotForm, API key Make y Códigos de recuperación (no hacen falta: las API keys se ven en JotForm › Settings › API y Make › Profile › API; sin verificación en dos pasos). Con OUR desbloqueada, «Abrir» de VERIFICACIÓN PERFIL SOLVENCIA añade `?clave=` con la Clave de solvencia guardada (nunca en WhatsApp, email ni Copiar).
- (20/12/2026) Accesos desbloqueados en cajitas (como bloqueados): al tocar una se abre arriba su ficha (usuario, contraseña con 👁 y 📋, nota, Abrir, ✕). El buscador filtra las cajitas (también por usuario). Las cajitas sin datos salen atenuadas.
- (20/12/2026) Redes sociales empieza con «Web DreamsHappen» (www.dreamshappen.es). Quitado Dropbox de Herramientas.
- (20/12/2026) O2 pasa de Técnicas a Teléfono, junto a Zadarma (dos cajitas grandes lado a lado).
- (20/12/2026) Nuevo bloque Correos (info@, reservas@, incidencias@, juancampos@, Hotmail y Apple ID), sacados de Técnicas. Orden: Teléfono · Herramientas · Redes sociales · Correos · Técnicas.
- (20/12/2026) Arreglo: el autorrellenado de contraseñas del navegador podía escribir el usuario en «Buscar» al desbloquear, filtrando todo y ocultando las pestañas. Ahora el formulario de la clave lleva un usuario oculto, «Buscar» no se autorrellena y se vacía al desbloquear. Si algo falla al pintar una pestaña, sale un aviso en pantalla.
- (20/12/2026) **OUR (our.html) es la app interna en uso.** La app OUR de JotForm (`260095299531361`) se deja sin usar, solo como reserva (tiene arriba la tarjeta «ABRIR LA NUEVA OUR»); no enlazarla en ningún sitio nuevo. Revisado: ningún artefacto (Cuadro de Mando DH, Panel de Control DH, Organigramas, Bandeja Idealista) ni página del repositorio enlaza a la app antigua; PANEL POR REFERENCIA ya apunta a `our.html`. Manuales 1 y 2 (md y PDF) actualizados.

## MY HOME (myhome/index.html) · 20/12/2026
- Portal del Inquilino propio en `alquiler.dreamshappen.es/myhome`; sustituye a la app de JotForm (que queda solo con un botón de redirección) y une «Mi alquiler»: antes del check-in muestra los pasos de entrada, después el menú, y en la salida los pasos de salida.
- Acceso: referencia + email del inquilino una sola vez; se guarda en el móvil (localStorage y `#k=` en la dirección para iPhone). Se comprueba en cada visita con el intermediario `dh-datos`, ruta `/myhome?ref=&email=` (DATOS INQUILINOS o EMAIL INQUILINO / EMAIL HASTA CHECK IN de CARTERA). Cuando el inquilino sale, Make borra su fila de DATOS INQUILINOS y pierde el acceso solo.
- Los formularios se abren con `?referencia=`. Textos ES/EN dentro de la página (objeto `T`). Soluciones rápidas = las del Manual de soluciones rápidas de la web.
- Enlaces a la app de JotForm cambiados a la nueva dirección en: faq, our, EASY_LIVING, EMAIL, MI_ALQUILER, RESUELVE_TUS_DUDAS (también hay que cambiarlo en el formulario de JotForm antes de reexportarlo) y panel_forms.json.
- Intermediario: la versión publicada en Cloudflare el 20/12/2026 (cb60cbd6) es la que había publicada + la ruta `/myhome`; `herramientas/cloudflare/worker.js` puede diferir en algunas líneas de comentarios/rutas antiguas respecto a la publicada.

## RESUELVE TUS DUDAS dentro de My Home · 20/12/2026
- `RESUELVE_TUS_DUDAS.html`: script al principio del `<head>` que redirige a `myhome/?v=dudas&ref=XXX` salvo que la dirección lleve `directo=1`. Así cualquier enlace antiguo (emails, web, manuales) pasa primero por la vista «Resuelve tus dudas» de My Home (preguntas frecuentes por tema y botón «Escribir mi duda»). **Al reexportar el formulario de JotForm hay que volver a poner este script.**
- My Home (`?v=dudas`) abre el formulario con `&directo=1`; si el inquilino ya ha hecho el check-in, el botón lleva a INQUILINO_A_LA_AGENCIA.
- `faq.html` enlaza con `?directo=1` (quien está en la FAQ va directo al formulario).
- Fase «reserva» en My Home (intermediario `/myhome`): email = EMAIL HASTA CHECK IN, sin check-in hecho, sin CÓDIGO ENTRADA y Fecha CHECK IN no pasada (margen 3 días).

## 21/12/2026 — Canales con interesados en alquiler: Idealista y Web

Diseño completo en el doc «Canales con interesados en alquiler: Idealista y Web» (https://claude.ai/artifact/CXs4FZuPaJwMiXqRyRYBvU). Regla: **la ficha del piso es la respuesta**; ni info@ ni WhatsApp son canal de alquiler (solo contacto general de la agencia).

- **Listado de pisos** `pisos/index.html` (https://alquiler.dreamshappen.es/pisos/): todos los pisos disponibles o «alquilado hasta», ordenados por fecha, con filtros. Disponibilidad y precio en vivo desde dh-datos `/disponibilidad`; título, zona y foto desde `pisos/indice.js`. Reservados y larga estancia no salen.
- **`pisos/indice.js`** lo genera `herramientas/generar_indice_pisos.py` a partir de las fichas. **Volver a ejecutarlo y subirlo cada vez que se crea, cambia o borra una ficha** (lo hace /ficha-web-idealista).
- **Fichas (ficha.js v36, ficha.css v27):** bajo «Solicitar visita o videovisita», enlaces «¿Ningún horario te encaja? Propón otra fecha» y «¿Tienes una duda sobre este piso? Pregúntanos» → formulario. Pisos libres sin calendario → formulario (antes, email a info@). Aviso de piso no disponible según el caso: «alquilado hasta el …» (queda libre el … + QUIERO RESERVAR y garantía), «ya está reservado» o «larga estancia» (sin QUIERO RESERVAR); debajo, hasta 4 pisos disponibles y «Ver todos los pisos».
- **`PROPONER_O_PREGUNTAR.html`** (página hecha a mano, NO exportada de JotForm): envía al formulario JotForm **263536567758070** «PROPONER OTRA FECHA O PREGUNTAR» con los nombres de campo q3_ (referencia), q4_ (motivo), q5_ (nombre), q6_ (email), q7_phone5[full], q9_ (cuándo), q10_ (tipo de visita), q11_ (duda), q13_/q14_ (fechas, día/mes/año), q15_ (personas), q16_ (estudiar/trabajar), q17_ (HILO). Si en JotForm se borra o recrea un campo, cambiar aquí su nombre. Enlaces: `?ref=REF&m=visita|duda[&h=HILO][&lang=en]`. ES/EN. Sin emails de aviso, sin Make, sin Airtable: se lee solo desde la Bandeja › Web; las entradas se borran a los 30 días (lo hace /idealista-bandeja).
- **Bandeja Idealista (artefacto b10064fc…)**: pestañas **Idealista**, **Web** y **Todo junto, por piso**. Los documentos web son `conversaciones/WEB_<id de la entrada>` con `canal: "web"`.
- **Make 19.WEB RESPUESTA (10381954, bajo demanda):** recibe email, asunto, html, ref, hilo y lang y envía el email desde info@ (Reply-To reservas@) con los botones «Ver el piso» y «Responder» (vuelve al formulario con el mismo HILO). Lo lanza /idealista-bandeja al enviar las aprobadas de la pestaña Web.
- **Plantillas:** serie única 01–13 (y EN 01–13), igual en Idealista y en la skill /IDEALISTA-BANDEJA (texto en `herramientas/skill_idealista_bandeja_NUEVA.md`; copia anterior en `herramientas/backup/`).

- **21/12/2026 (noche):** evento único de cal.com «Visita a un piso» (slug `visita`) creado; ficha.js v38 lo usa para todos los pisos libres. Los eventos antiguos visita-m73a y visita-lp11 siguen en cal.com pero ya no se enlazan.
- **21/12/2026 — «Ver plano» en la portada de las fichas (ficha.js v41, ficha.css v29):** botón blanco en el centro abajo de la foto principal, entre «Ver el vídeo» y «Ver las N fotos». Sale solo si alguna foto del anuncio tiene la etiqueta «Plano» (46 de 73 fichas hoy) y abre la galería en esa foto. Clase CSS `.planobtn` (ojo: `.pbtn` ya existía para otro botón).

## Plano 3D (21/12/2026)
- `pisos/plano3d.html?ref=REF` + datos en `pisos/planos3d.js` (calco manual del plano del anuncio: estancias, huecos/puertas, ventanas; escala sacada de una cota). three.js r128 servido desde `pisos/lib/` (sin CDN).
- La ficha (ficha.js v42) cambia «Ver plano» por «Ver en 3D» solo si el REF está en planos3d.js; si no, sigue «Ver plano». Dentro del 3D: Vista 3D / Desde arriba / Paredes altas / Plano original (la foto con etiqueta «Plano» de la ficha).
- Hechos (23): AC66, SR7, LP11, ACU35, ALV27-3, AM39, AM58, AM6, CED91, DRC48, FC9, HO254, M71A, M72A, MA41D, MA41I, MA42D, MH21, ML11, NAR58, PB5, PD324, SJ58. Si el plano no tiene cotas, la escala sale de los m² útiles del anuncio.
- Sin 3D a propósito (siguen con «Ver plano»): M73A y M71B (su plano ya es un 3D), MA43D, S44B4 y M7BJ (dúplex/varias plantas), BAR15, CAC1, GP22 (fotos de planos en papel, torcidos o corregidos a mano), PL34, HE4A, HE4B, LAC11C, LAC11D, QUIN1, TPA1, TV9BD, OLI20, PD320, RC17 (paredes en diagonal o plano poco legible), CONS1 (plano antiguo de local), MH36, TV9BI, SAM44B1 (plano borroso o con zonas comunes que no se distinguen).

## 21/12/2026 — Suministros del propietario solo a los 15 días del fin de contrato (11.DL, 15B.-) y texto de 04.DL

Cambios solo en Make y Airtable: **GitHub no cambia** (ningún formulario ni página).
- **11.DL (9303064)**, renombrado «11.DL. Fecha CHECK OUT + 15 DÍAS. Aviso CAMBIO SUMINISTROS con facturas a PROPIETARIO si PROP y sin reserva». Es ahora el **único** aviso al propietario para el cambio de titular: una sola vez, 15 días después de la `Fecha CHECK OUT` (fin de contrato, aunque el inquilino se vaya antes), con `CONFIRMACION CAMBIO SUMINISTROS` = PROP, `CONTRATO` vacío y sin reserva pagada (`Fecha CHECK IN` vacía o anterior a `Fecha CHECK OUT ANTERIOR`). Fórmula: `AND(({CONFIRMACION CAMBIO SUMINISTROS} = 'PROP'), IS_SAME(DATEADD(TODAY(), -15, 'days'), {Fecha CHECK OUT}, 'day'), OR({Fecha CHECK IN} = BLANK(), IS_BEFORE({Fecha CHECK IN}, {Fecha CHECK OUT ANTERIOR})), {CONTRATO} = '')`. Módulos nuevos: 7 iterador `merge(FACTURA LUZ; FACTURA GAS)`, 8 descarga, 9 agregador (`stopIfEmpty` = false, para que sin facturas el email salga igual). Emails 2–4 (P1, P2, P3): «Han pasado 15 días desde el fin del contrato de tus inquilinos…», datos de luz y gas (CUPS, compañía, titular, DNI), botón COMUNICAR CAMBIO SUMINISTROS y las facturas adjuntas.
- **15B.- (9149591)**, renombrado «15B.- Enviar email al PROPIETARIO tras la RESCISION (CHECK OUT, sin cambio de suministros)». Los emails sin reserva pagada (25, 33, 35, 37, 38, 39) ya no llevan datos de suministros, facturas ni botón; asunto «REF - CHECK OUT» y el texto «Respecto a los suministros, de momento no tienes que hacer nada. Si a los 15 días del fin del contrato no hay nuevos inquilinos con la reserva pagada, te enviaremos los datos…». Los de reserva pagada (90–92) no cambian.
- **04.DL (9228864)**, emails 5, 8 y 9 a los propietarios: «La fecha de salida prevista de tus inquilinos es el próximo:» (antes «Tus inquilinos han comunicado que dejarán el piso el próximo:»), porque la fecha puede estar forzada por 03.DL sin que el inquilino la haya confirmado.
- **Airtable:** M72B con `CONFIRMACION CAMBIO SUMINISTROS` = SI para que no reciba un segundo aviso. PROMPTS CLAUDE: calendario de /SISTEMAS (recw6gqepTHGbILiL) con 04.DL y 11.DL al día y CM_SISTEMAS-AIRTABLE (rectYSd9CVNOeepOa) con «EXCEPCIONES CONFIRMADAS POR JUAN» (M73A: fechas de franja y check out correctas, no avisar).
- Ojo: muchos pisos tienen en FACTURA LUZ o FACTURA GAS la imagen «Captura de pantalla 2026-06-07 a las 11.53.30.png»; 11.DL la adjuntaría como factura.
- (21/12/2026) `vault_anterior.json` = copia de la caja del 20/12 12:43 (commit 98d0c1c), para recuperar si la clave de la caja actual no abre. Se abre con `our.html?caja=anterior#accesos`. Borrarla cuando ya no haga falta.

## 21–22/12/2026 — Vista previa en WhatsApp, formulario ALTA / MODIFICACIÓN / BAJA ANUNCIO y FAQ

- **Visitas (aclaración):** el evento único «Visita a un piso» (ficha.js v38) se sustituyó el mismo 21/12 por la opción B: un evento por piso (`visita-<ref>`) y la lista `CON_CAL` en `pisos/ficha.js` (hoy M73A y LP11), que mantiene /ficha-web-idealista. Pisos sin evento → «Propón una fecha».
- **Imágenes de WhatsApp propias:** `og/OUR.jpg` (our.html y `herramientas/whatsapp/our_tpl.html`), `og/QUIERO_RESERVAR.jpg` y `og/DISPONIBLES.jpg`, hechas con `herramientas/whatsapp/og_forms.py` (emojis twemoji en SVG con cairosvg).
- **`reservar/index.html`:** página puente con `og/QUIERO_RESERVAR.jpg` que redirige al momento a https://www.dreamshappen.es/reservar (IONOS no deja poner imagen propia). En `enlaces.py`, QUIERO_RESERVAR = `B+"reservar/"` y DISPONIBLES = `B+"pisos/"` (`pisos/index.html` lleva `og/DISPONIBLES.jpg`). Regenerado con `build_our.py` (51 enlaces).
- **ALTA / MODIFICACIÓN / BAJA ANUNCIO** (JotForm 263526692147060 + `ALTA_MODIFICACION_BAJA_ANUNCIO.html`): quitada la condición updateOptions que con ACCIÓN = ALTA dejaba solo «Sustituir todas»; FOTOS Y VÍDEOS siempre con No cambiar / Sustituir todas / Añadir. PUNTOS FUERTES prerrellenado con `PUNTOS_DEF` / `puntosPorDefecto()` (líneas sacadas de todas las fichas, más aire y mascotas SÍ/NO) y texto de ayuda «Borra las líneas que no sean de este piso…». Formatos de foto jpg/jpeg/png/heic/heif/webp ≤ 32 MB, vídeos ≤ 100 MB, miniaturas ordenables (1 = portada).
- **Make 18.JF-AT (10376712):** arreglado, no guardaba fotos ni vídeos en Dropbox.
- **FAQ (commit af6d6b8):** el contrato suele estar listo en 2–5 días desde que se recibe la documentación; WiFi incluido con Easy Living y 19 €/mes con instalación incluida con honorarios de agencia. ES y EN.
- **OUR:** caja de claves `vault.json` recuperada (22/12 00:05); copia `vault_anterior.json` con `our.html?caja=anterior` (commit 96bbeb5, también en our_tpl.html).

## 22/12/2026 — Incorporación de inquilino, notas CM y plantillas de Idealista

- **CAMBIO_INQUILINO.html** (JotForm 263435693521056, commit 7bacd52): el desplegable «Inquilino que sale» tiene la opción «Nadie: se incorpora un inquilino más» (valor `NADIE (SE INCORPORA)`). Las dos confirmaciones (estado del piso y fianza) valen también para incorporaciones. Vista previa de WhatsApp: «Solicita un cambio de compañero de piso o que se incorpore uno más».
- **Make 17.JF-AT** (10326119), ahora «17.JF-AT. CAMBIO O INCORPORACIÓN DE INQUILINO…»: con `NADIE` usa la plantilla `/MAIN/ADENDA INCORPORACION INQUILINO.docx` (mismas etiquetas que ADENDA CAMBIO INQUILINO, sin saliente; borrador pendiente de revisar por abogado) y el email a reservas@ dice «INCORPORACIÓN DE INQUILINO». /preparar-contratos REF adenda prepara también esta adenda (firman propietarios, todos los inquilinos actuales y el que entra).
- **MI_ALQUILER.html**: el paso «Rellenar el formulario CAMBIO DE INQUILINO» explica que, si se incorpora uno más, en «quién sale» se elige «Nadie» (ES y EN).
- **OUR / ENVIAR** (`herramientas/whatsapp/wa_data.py` → `build_our.py`): descripción de CAMBIO DE INQUILINO actualizada.
- **Plantillas de Idealista** (`herramientas/plantillas_idealista.json`, copia maestra de las 32): 01 FICHA Y FECHAS y EN 01 FLAT AND DATES ya no dan por hecho el calendario («si en esa página aparece el calendario… si no, proponnos una fecha») y «Desde esa misma página puedes reservar el piso online» va en párrafo aparte. Orden en Idealista: español 01 → 16 y después inglés EN 16 → EN 01. Idealista no deja ordenarlas a mano: pone arriba la última modificada, así que para reordenar se guardan en orden inverso.
- **Copias de prompts en `herramientas/`**: `skill_idealista_bandeja_NUEVA.md` y `skill_ficha_web_idealista_NUEVA.md` igualadas con PROMPTS CLAUDE (incluye la lectura de NOTAS CM como órdenes de arreglo).

## 22/12/2026 — ENVIAR ya solo es Our App › Formularios; anexo A de Airtable rehecho

- La antigua app ENVIAR no existe como tal desde el 20/12/2026: `enviar.html` lo genera `build_our.py` y solo redirige a `our.html#form` (Our App › Formularios) con la misma referencia. Se mantiene la redirección para que no fallen los enlaces que ya se enviaron por WhatsApp. Borrada la plantilla antigua `herramientas/whatsapp/enviar_tpl_ANTIGUO.html` para que no confunda.
- `/PROCESOS/MANUAL/ANEXO_A_AIRTABLE.md` (Dropbox) regenerado desde el esquema actual de Airtable: 10 tablas con todos sus campos (NOTAS CM incluida), tipos, opciones, fórmulas y descripciones, y la automatización de Easy Living; sin caracteres rotos.

## 22/12/2026 (tarde) — Back office semanal y mensual, botón «Enviar recordatorio» y Organigrama

- **Botón «✉ Enviar recordatorio»** en el email TODAY y en el Cuadro de Mando DH: la tarea de las 6:51 guarda en cada aviso el enlace «Enviar aviso a…» (`EMAIL.html#id=…&ref=…&to=…`) que ya generan /reservas, /documentacion, /contratos, /check-in y /check-out (campos `link` y `boton` en `AAAA-MM-DD_RESERVAS.json`, ver `/PROCESOS/CUADRO MANDO/LEEME_FORMATO.md`); la de las 9:45 lo pinta como botón azul. El Cuadro de Mando solo acepta enlaces `https://alquiler.dreamshappen.es/EMAIL.html#`.
- **Copia de Airtable semanal** (BACKUP AIRTABLE, domingos 04:00), no cada 3 días: corregido en las comprobaciones (SUCCESS en los últimos 8 días).
- **Tareas BO**: «BO · Copias y Airtable» (viernes 9:33, antes «Comprobación backup» de los lunes) comprueba las 4 copias de Make, copia las apps de JotForm (MYHOME, MYPROPERTY, OUR) y resume los cambios de CARTERA INMUEBLES de la semana (/update-airtable ya no va en la tarea de las 7:54), en un solo email «DREAMSHAPPEN - SEMANAL: COPIAS Y AIRTABLE». «BO · Backup apps JotForm» borrada. «BO · Revisión del manual» → «BO · Auditoría del sistema» (email «AUDITORÍA DEL SISTEMA»). «BO · FAQ propuestas» manda email por Make solo si hay propuestas. Avisos de Claude de las BO apagados: solo llega el email de Make.
- **Organigrama DreamsHappen** rediseñado: «Tarea:» delante de cada tarea programada, skills on demand con «/», cajas sombreadas = reporte (✉ email / 📊 artefacto), cuándo en cursiva, grupos diario → semanal → mensual → on demand con líneas discontinuas alineadas, colores por departamento.

## 23/12/2026 — Piso con reserva pagada: no se puede volver a reservar

Mientras CARTERA INMUEBLES tiene RESERVA BLOQUEADA = SI (reserva pagada y entrada del nuevo inquilino pendiente, sin PERMITIR NUEVA RESERVA):
- **Ficha** (`pisos/ficha.js` v43): siempre «RESERVADO» (antes, si la Fecha CHECK OUT era futura, salía «ALQUILADO HASTA» y el aviso ofrecía QUIERO RESERVAR). El aviso dice «Este piso ya está reservado», sin QUIERO RESERVAR y con hasta 4 pisos disponibles.
- **dh-datos `/disponibilidad`** (Cloudflare, versión dea0fdc9; antes 9364b669): misma regla, `RESERVADO` en los 5 mapas de IONOS y en el listado `pisos/`. Cambio: `(bloq || !conf)` → `(!bloq && !conf)` en la condición de ALQUILADO HASTA. Copia en `herramientas/cloudflare/worker.js` (solo esa línea; el código vivo puede tener otros cambios posteriores a la copia).
- **DATOS_RESERVA.html** (bloque AVISO YA RESERVADO): además de «⚠️ YA RESERVADO - » en el asunto (q305), enseña el mensaje en rojo (ES/EN), oculta el resto del formulario y desactiva el envío. Probado: DRC77 bloqueado (64 de 66 líneas ocultas, botones desactivados) y M73A normal.
- **PAGO_RESERVA.html** sin cambios: sigue bloqueando «ES LA PRIMERA VEZ…» como segunda barrera.
- Se abre solo cuando pasa la Fecha CHECK IN del nuevo inquilino (RESERVA BLOQUEADA vuelve a NO) o con PERMITIR NUEVA RESERVA / botón Desbloquear del PANEL POR REFERENCIA. El formulario JotForm directo (form.jotform.com) no tiene este bloqueo; PAGO RESERVA lo frena.

## 23/12/2026 — ADMITE RESERVA: un piso alquilado solo se puede reservar cuando el inquilino confirma la salida · margen de limpieza +7 días

- **Airtable CARTERA INMUEBLES, campo nuevo ADMITE RESERVA** (fldmoCxiCHjCa4qXX, fórmula SI/NO): NO si BLOQUEAR RESERVA; SI si PERMITIR NUEVA RESERVA; NO si hay Fecha CHECK IN de hoy en adelante (reserva pagada, entrada pendiente); NO si Fecha CHECK OUT de hoy en adelante y CONFIRMACION FECHA SALIDA ≠ SI (alquilado sin salida confirmada); si no, SI. RESERVA BLOQUEADA no cambia (sigue dando la etiqueta RESERVADO y el asunto ⚠️ YA RESERVADO).
- **Ficha** (`pisos/ficha.js` v44): alquilado sin salida confirmada → «ALQUILADO HASTA salida + 7 días», sin QUIERO RESERVAR; el aviso dice «Todavía no admite reservas: el inquilino actual no ha confirmado su salida» y enseña hasta 4 pisos disponibles. Con PERMITIR NUEVA RESERVA vuelve a ofrecer reservar. Confirmada la salida → libre desde salida + 7 días.
- **DATOS_RESERVA.html y PAGO_RESERVA.html**: bloquean también con ADMITE RESERVA = NO (mensaje «Este piso todavía no admite reservas: el inquilino actual no ha confirmado su salida», ES/EN en DATOS). PAGO solo bloquea «ES LA PRIMERA VEZ…»: renovaciones y cambios de inquilino siguen pasando. Probado con HE4A (alquilado hasta 30/06/2027, sin confirmar).
- **dh-datos** (Cloudflare, versión 702a525e): ADMITE RESERVA en las REGLAS FICHA, DATOS_RESERVA y PAGO_RESERVA y en `/disponibilidad`; `mas2Disp` suma 7 días (antes 2). Copia en `herramientas/cloudflare/worker.js`.
- **Margen de limpieza +7 días** (antes +2): ficha, web (IONOS y listado), Idealista (prompt /FICHA-WEB-IDEALISTA, «REGLA DE FECHAS») y Bandeja (/IDEALISTA-BANDEJA: plantilla 02 solo si ADMITE RESERVA = SI; si no, 06 con «todavía no admite reservas»).

## Mi propiedad · portal del propietario (antes My Property; 23/12/2026)
- **Página:** `mipropiedad/index.html` (+ `manifest.json`) → alquiler.dreamshappen.es/mipropiedad. Mismo diseño que My Home. Acceso con referencia + EMAIL P1/P2/P3 (un piso cada vez, se recuerda en el móvil). `?demo` enseña datos de ejemplo.
  **Es el enlace oficial desde el 23/12/2026 (tarde):** sustituye a la app MYPROPERTY de JotForm (260064682561356, que ahora abre con «Mi propiedad ha cambiado» y el botón «Abrir Mi propiedad →») en Make, emails, OUR, el PANEL POR REFERENCIA y enlaces.py. Nombres internos también cambiados (la dirección antigua no la tenía nadie): clave `MI_PROPIEDAD` en enlaces.py, `dh_mipropiedad` en el móvil, carpeta `myproperty/` borrada y ruta del intermediario `/mipropiedad` (publicada en Cloudflare el 23/12/2026; `/myproperty` queda como alias sin uso).
- **Textos que cambia Juan:** `mipropiedad/contenido.js` (novedades y preguntas frecuentes del propietario). Lo vacío no se enseña.
- **Datos:** dh-datos, ruta `/mipropiedad?ref=&email=` (copia en `herramientas/cloudflare/worker.js`, función `mipropiedad`). Lee CARTERA INMUEBLES y la tabla **CONTRATOS**; reutiliza `/estado` para los pasos de entrada y salida. Nunca datos personales de inquilinos ni importes.
- **Campos nuevos de Airtable:** CONTRATOS › `INFORME SOLVENCIA` (url; lo escribe Make «Informe de solvencia a PROPIETARIOS…», ruta nueva del router: busca la fila más reciente de CONTRATOS de la referencia y guarda `INFORME_SOLVENCIA.html?id=…`) y CARTERA › `FECHA REVISIÓN SALIDA` (fecha).
- **FECHA REVISIÓN SALIDA:** `REVISION_LIMPIEZA_ALBARAN.html` lleva el bloque «DH EXTRA - FECHA DE LA REVISIÓN»: al enviarse avisa al webhook de Make del escenario «REVISIÓN, LIMPIEZA Y ALBARÁN · fecha en Airtable (FECHA REVISIÓN SALIDA, para Mi propiedad)» (?ref=REF), que escribe la fecha de hoy. **Desde el 25/12/2026 (noche) el aviso está pensado para salir solo cuando el envío sale de verdad** (ver el apartado «REVISION_LIMPIEZA_ALBARAN: el aviso de la fecha de revisión» al final). Rellenadas a mano las revisiones ya enviadas (RICCI7, M73A, LP11, CR26, SL52, MED45).
- **Lo que necesitamos de ti:** autorización de comercialización sin firmar (AUTORIZACION FIRMADA vacío) y datos de suministros (Nº CUPS LUZ vacío). Las facturas que pide el inquilino van por JotForm y no se ven aquí.
- **Descuento de fidelidad 2027:** solo si HON = V1 o V2 (tercer email decreto ley).
- **(23/12/2026, mañana) Renombrado a «Mi propiedad»** en la página y el manifest; dirección /mipropiedad.
- **Clave maestra de la agencia (My Home y Mi propiedad):** en el campo del email se escribe la clave (sin @, 10+ caracteres) y entra a cualquier referencia. El intermediario la compara con el secreto **CLAVE_MAESTRA** (Cloudflare › dh-datos › Configuración › Variables y secretos; lo pone Juan). Sin el secreto, ninguna clave entra. La clave se recuerda solo en el dispositivo (localStorage `dh_maestra`), nunca en la dirección. Con ella sale una franja naranja «Acceso de la agencia con clave maestra».
- **Ficha en vista de propietario:** `pisos/ficha.js` v45 con `?propietario=1`: sin la línea de honorarios de agencia y, en Easy Living, sin el precio de 36 € ni enlaces a EASY_LIVING.html. Mi propiedad enlaza así «El anuncio de tu piso» (solo si la ficha existe).
- **Del MyProperty antiguo** se han incorporado: Cambio de suministros, Informar o contestar al inquilino, Calcular devolución de fianza (con su aviso), Alta propiedad, Alta inversor (JotForm alta-inversor), Valoración de inmuebles (JotForm valoracion-inmuebles, con 0 % de comisión para él y su familia), manuales y redes sociales.
- **(23/12/2026) Redes del piso en «El anuncio de tu piso»:** campos nuevos de CARTERA `URL INSTAGRAM` y `URL TIKTOK` (los rellena Juan). La ruta /myproperty los devuelve como `instagram` y `tiktok` (función `redSocial`, solo https de instagram.com / tiktok.com); si faltan, los botones llevan a los perfiles de la agencia. Publicado en Cloudflare el 23/12/2026 (comprobado: /myproperty devuelve `instagram` y `tiktok`; /myhome y /disponibilidad siguen bien).
- **(23/12/2026, tarde) Novedades:** `mipropiedad/contenido.js` (v3) con la primera novedad, «Nueva normativa de vivienda: cómo protegemos tu piso» (resumen de los emails del decreto ley), y dos botones: «Conoce cómo te protegemos» (www.dreamshappen.es/seguridad) y «Conoce cómo cuidamos tu rentabilidad» (www.dreamshappen.es/rentabilidad). Cada novedad admite `enlace`/`boton` y un segundo `enlace2`/`boton2`.
- **Apps de JotForm de reserva (23/12/2026):** MYPROPERTY abre en la página nueva «Mi propiedad» con «Hay una nueva versión de Mi propiedad» y el botón «Abrir la nueva versión de Mi propiedad →»; el menú antiguo queda en «Portal anterior». MYHOME igual («Hay una nueva versión de My Home»). En OUR de JotForm la tarjeta MYPROPERTY es «MI PROPIEDAD» → /mipropiedad/.
- **(23/12/2026, tarde) Enlace y nombre en todo el sistema:** Make 02.- (PAGO RESERVA, 9 emails a propietarios) y 05.- (CHECK IN, 12 emails): texto «portal del propietario Mi propiedad» y botón MI PROPIEDAD → `alquiler.dreamshappen.es/mipropiedad/?referencia=REF` (antes eu.jotform.com/app/dreams-happen_INQUILINOS/myproperty); escenario «… para Mi propiedad»; enlaces.py (OUR › Procesos y Formularios, con la referencia puesta) y panel_forms.json; PANEL POR REFERENCIA › Formularios (añade ?referencia= como en MYHOME); prompt /ACTUALIZAR-MANUALES-Y-SISTEMA; descripciones de FECHA REVISIÓN SALIDA e INFORME SOLVENCIA en Airtable.

## 24/12/2026 — ALTA PROPIEDAD con la autorización de comercialización dentro (ya no va encadenada)

- **JotForm (253353585653363):** firmas nuevas dentro de cada bloque de propietario: `q377_firmaP1` (tras EMAIL P1), `q378_firmaP2`, `q379_firmaP3`, que se muestran con las condiciones de NÚMERO DE PROPIETARIOS (1 → 377; 2 → 377-378; 3 → 377-379). Después de los datos bancarios: `q385` «Certificado de titularidad de la cuenta» (obligatorio), `q381` título «Autorización de comercialización» (con el aviso de firmar en el bloque del titular), `q382` texto de la autorización (igual que AUTORIZACIÓN COMERCIALIZACIÓN), `q380` «Firmo por autorización del titular de la cuenta», `q383` «He leído y acepto la autorización…» (obligatoria) y `q384` fecha (hoy). Página de agradecimiento: ya **no** redirige a AUTORIZACION_COMERCIALIZACION.html (activeRedirect = thanktext; la URL antigua sigue guardada en thankurl).
- **PDF del Editor** «AUTORIZACIÓN DE COMERCIALIZACIÓN» (id 10263572869476072, clonado del de la autorización): referencia, dirección, propietario 1-3 con su firma, texto, fecha y firma por autorización; sin DNI, emails ni banco. Se descarga con `getSubmissionPDF&sid=…&formID=253353585653363&pdfId=10263572869476072` (ojo: el parámetro es `pdfId`; `reportID` no sirve y devuelve el PDF por defecto «Datos Contrato», que lleva el IBAN).
- **GitHub ALTA_PROPIEDAD.html:** reexportado + bloque «DH EXTRA (ALTA_PROPIEDAD) FIRMA DEL TITULAR»: el TITULAR (`input_348`) tiene que coincidir con un propietario visible y su bloque tiene que estar firmado (puede firmar otra persona en su nombre); misma regla de nombres que AUTORIZACION y Make 13. Si bloquea, vuelve a activar el botón Enviar (también corregido en AUTORIZACION_COMERCIALIZACION.html: antes se quedaba en «Por favor, espere…»). Las etiquetas og: (vista previa en WhatsApp) se repusieron a mano: `reconstruir.py` no las conserva.
- **Make 01.JF-AT (9198112):** módulos 8 (tras 5, con gas) y 9 (tras 6, solo luz), «Update a record» en CARTERA INMUEBLES si hay alguna firma: FIRMANTE (`fldFwzWTe947bTcNc`) = TITULAR, AUTORIZACION FIRMADA (`fldx1YiGwhExPJyZ8`) = ese PDF, CERTIFICADO TITULARIDAD (`fld3ODAceonAv1FRm`). Lo mismo que hace 13.JF-AT con la autorización suelta.
- **AUTORIZACIÓN COMERCIALIZACIÓN suelta** se mantiene para pisos ya en cartera o para volver a firmar (cambio de titular o de cuenta), con 13.JF-AT sin cambios.
- Probado el 24/12/2026 con TESTALTA (titular ≠ propietario y sin firma: bloquea; firmado: crea la fila con PDF, firmante y certificado).

## 24/12/2026 — Reserva con plazo de 2 horas: RESERVA_ENVIADA, dudas de reserva en curso y PAGO_RESERVA con ?ref=

- **RESERVA_ENVIADA.html** (nueva, commits b0a02db y 6dc5567): página de confirmación de DATOS RESERVA («Tu reserva está a un paso»). JotForm DATOS RESERVA (252701841871356) redirige aquí con los mismos parámetros que antes enviaba a PAGO_RESERVA + `n={nombreY}`; el botón de pago pasa todos esos parámetros a PAGO_RESERVA.html. Recuerda el plazo de 2 horas, garantías y dudas.
- **PAGO_RESERVA.html**: acepta `?ref=` (referencia ya escrita). Recuadro «¿Tienes alguna duda antes de pagar?» con HACER UNA CONSULTA · RESPUESTA RÁPIDA (`PROPONER_O_PREGUNTAR.html?ref=REF&m=reserva`) y VER PREGUNTAS FRECUENTES (`faq/reserva/`); textos «en menos de 2 horas» (ES y EN).
- **PROPONER_O_PREGUNTAR.html** (commit 73ec1ec): con `m=reserva` envía al formulario DUDA RESERVA EN CURSO (263566891340060) en vez de PROPONER OTRA FECHA O PREGUNTAR, marca «Duda sobre mi reserva en curso», oculta la visita y cambia título e introducción («con prioridad, en menos de 2 horas»).
- **mipropiedad/index.html** (commit e1c4fd8, 23/12): el recuadro «Situación de tu piso» es el primero del inicio y el más destacado (fondo azul marino, botón naranja «Ver la situación de tu piso», punto que late con «HAY MOVIMIENTO EN TU PISO»).
- Make relacionados (sin cambios en GitHub): 01.- (7402510), 01B.- (10401463) y 01C.- (10402438) con el mismo botón de dudas `m=reserva` (ver Manual 2 y ANEXO B).

## 24/12/2026 — Web IONOS: botones «Todos / Solo disponibles» en los 5 mapas de Alquiler

- **Dónde:** página Alquiler de www.dreamshappen.es (IONOS), los 5 Módulos HTML de mapa (1, 2, 3, 4 y 5 o más habitaciones). Copia del bloque en `herramientas/web/mapas-filtro-disponibles.js` (commit 618179a). No es configurable en JotForm ni en Airtable: va en el código del módulo.
- **Qué hace:** encima de cada mapa, dos botones «Todos (N)» y «Solo disponibles (N)». Al abrir la página sale «Todos». «Solo disponibles» quita las burbujas de alquilados y acerca el mapa a los libres; si no hay ninguno, deja todos los pisos y enseña el aviso «Ahora no hay pisos de N habitaciones disponibles. Puedes reservar uno de los alquilados para la fecha en que quede libre.» (texto en naranja oscuro, sin gris).
- **Código:** bloque delimitado `/* ===== DH FILTRO DISPONIBLES (24/12/2026) … ===== */` con la función `dhFiltro(el,map,encuadra)`, puesto justo antes de `function go(el){`, y la llamada `dhFiltro(el,map,encuadra);` al final de `go`, después de `encuadra();setTimeout(encuadra,600);`. Distingue alquilados por la clase `alq` del pin (la pone «ETIQUETAS EN DIRECTO»), y cuenta con `var PISOS` (estado D / A).
- **Buscador pequeño encima del filtro:** `minis()` del módulo del selector (y `herramientas/web/buscador-pisos.html`) inserta `.dh-busca-mini` antes de `.dh-filtro` si existe, para que el orden sea buscador → botones → mapa.
- **Altas y bajas de pisos:** no hay que tocar el filtro; se cuenta y filtra solo con lo que hay en el mapa.
- **Quitarlo:** borrar el bloque «DH FILTRO DISPONIBLES» y la línea `dhFiltro(el,map,encuadra);` en cada módulo de mapa, y publicar.
- Probado en la web publicada el 24/12/2026 (1 hab. 13/3, 2 hab. 13/1, 3 hab. 45/5, 4 hab. 3/0 con aviso, 5+ 1/1).

## 25/12/2026 — Envío que no se queda colgado, formularios sin traductor del navegador y ES | EN en 12 formularios más

**Qué pasó (BAR15, 24/12/2026).** Los inquilinos enviaron el CHECK-OUT pero en la RESCISIÓN les salía «faltan NOMBRE P1 y DNI P1» (datos de la propietaria, de solo lectura) y no podían seguir. Dos causas encontradas y reproducidas. **(a) Referencia ya puesta al abrir:** si el formulario se abría con la REFERENCIA ya escrita sin teclearla (JotForm recupera en el navegador lo escrito en una visita anterior; también al volver atrás o recargar), GUARDA REFERENCIA la daba por buena y activaba el botón, pero el autorrelleno no se lanzaba: los datos del piso se quedaban bloqueados en gris (o vacíos) y JotForm no dejaba enviar. Pasaba en 21 formularios. Es casi seguro lo que les pasó (los datos «ya aparecen rellenados y no podemos modificarlos»). **(b) Misma referencia otra vez:** si el campo REFERENCIA recibía otra vez la **misma** referencia (teclear una letra de más y borrarla, autocorrector o teclado del móvil), GUARDA REFERENCIA vaciaba los campos autorrellenados y el autorrelleno **no volvía a buscar** porque la referencia «no había cambiado» (`if (ref !== lastRef)`): los campos quedaban vacíos y bloqueados, con el botón de enviar activo. Pasaba en 28 formularios, no solo en RESCISIÓN. Además, la versión alojada en JotForm de RESCISIÓN (`eu.jotform.com/253421851530349`) no se puede enviar nunca: allí no hay autorrelleno (NOMBRE P1 y DNI P1 vacíos y obligatorios) y sigue el paso de Jotform Sign.

**1. Autorrelleno: se busca siempre (28 formularios).** En el bloque de autorrelleno, `if (ref !== lastRef) {` pasa a `if (true /* DH 25/12/2026 … */) {`: a los 0,8 s de dejar de escribir se vuelve a buscar aunque la referencia sea la misma. Formularios: AGENCIA_AL_INQUILINO, AGENCIA_AL_PROPIETARIO, ALTA_MODIFICACION_BAJA_ANUNCIO, AUTORIZACION_COMERCIALIZACION, CALCULAR_DEVOLUCION_FIANZA, CAMBIO_SUMINISTROS, CHECK-IN, CHECK-OUT, COMUNICAR_INCIDENCIA, CONFIRMAR_FECHA_ENTRADA, CONFIRMAR_FECHA_SALIDA, CONTACTO_PROPIEDAD, DATOS_SUMINISTROS, ENVIAR_INCIDENCIA, ENVIO_SUMINISTROS, FINALIZAR_INCIDENCIA, INFORMAR_INQUILINO, INFORMAR_PROPIETARIO, INQUILINO_A_LA_AGENCIA, LIQUIDACION, RESCISION, RESCISION_SALIENTE, RESOLVEMOS_TUS_DUDAS, RESOLVER_INCIDENCIA, RESUELVE_TUS_DUDAS, REVISION_LIMPIEZA_ALBARAN, REVISION_Y_LIMPIEZA y SOLICITUD_SUMINISTROS. Los demás (DATOS_RESERVA, PAGO_RESERVA, DATOS_CONTRATO, DOCUMENTACION_CONTRATO, DEVOLUCION_DE_FIANZA, APROBAR/ENVIAR_PRESUPUESTO…) ya lo hacían bien y no se han tocado. **Si se monta un formulario nuevo copiando el bloque de autorrelleno, no volver a poner la comparación con `lastRef`.**

**2. `dh-envio.js` (bloque común, 39 formularios).** `<script src="dh-envio.js?v=3"></script>` justo antes de `</body>` en todos los formularios exportados de JotForm. Solo escucha (nunca cancela un envío ni toca campos o valores) y actúa después de pulsar el botón:
- Si JotForm no deja enviar porque falta algo, el botón vuelve a su texto (no se queda en «Please wait...»/«Por favor, espere...») y encima del botón sale un recuadro con la lista de lo que falta; cada dato lleva a su campo.
- Si lo que falta son campos que rellena el sistema (solo lectura) y están vacíos, el recuadro dice «No se han cargado los datos del piso», con «Volver a cargar los datos» (vuelve a lanzar la búsqueda de la referencia) y «Escribir por WhatsApp» (`wa.me/34604205083`, con el nombre del formulario y la referencia ya escritos).
- Si el envío lleva 90 s en espera sin avanzar ni errores, sale un aviso con «Volver a intentar» y WhatsApp.
- **Arranque con la referencia ya puesta (v=3):** a los 2 s, 4,5 s y 8 s de cargar (y al volver atrás en el navegador), si la REFERENCIA tiene valor, nadie la ha tecleado desde que terminó la carga (lo escrito o recuperado antes no cuenta: el autorrelleno aún no escuchaba) y los datos del piso siguen bloqueados (campo desactivado con opacidad 0,4, la marca del autorrelleno) o la DIRECCIÓN de solo lectura está vacía, lanza UNA vez el evento `input` de la referencia: se vuelve a comprobar y a rellenar todo con los datos actuales de Airtable. Si otro bloque ya lo lanzó («REFERENCIA DESDE EL ENLACE», los DH EXTRA de RESOLVEMOS, PAGO, etc.), no hace nada.
- Respeta GUARDA REFERENCIA (un botón bloqueado por la referencia sigue bloqueado: lo reconoce por `cursor: not-allowed`) y la comprobación de firmas (no toca `dh-aviso-firma`).
- Textos en español e inglés **dentro de `dh-envio.js`** (objeto `T`), según `document.documentElement.lang` (lo pone `i18n.js`); si se cambia de idioma con el aviso a la vista, se reescribe. Si se cambia un texto, cambiarlo en los dos idiomas ahí mismo (no en `i18n.js`).
- Número de WhatsApp: variable `WA` al principio del archivo (el mismo que DATOS/PAGO RESERVA, DATOS/DOCUMENTACIÓN CONTRATO).
- Al cambiar `dh-envio.js`, subir la versión `?v=N` en todos los HTML.

**3. El navegador ya no traduce los formularios (40 HTML).** `<html lang="es" translate="no" …>` y `<meta name="google" content="notranslate">` justo después de `<head>` en los 39 formularios de JotForm y en PROPONER_O_PREGUNTAR. El traductor automático cambiaba los nombres de los campos («NAME P1», «ID P1») y confundía a inquilinos y agencia. `herramientas/reconstruir.py` lo pone solo al reexportar (y conserva `dh-envio.js`, como `i18n.js` y `subidas.js`).

**4. Botón ES | EN en 12 formularios más (`i18n.js?v=17`).** RESCISION, CONFIRMAR_FECHA_SALIDA, DEVOLUCION_DE_FIANZA, CAMBIO_SUMINISTROS, CONFIRMAR_FECHA_ENTRADA, COMUNICAR_INCIDENCIA, INQUILINO_A_LA_AGENCIA, SOLICITUD_SUMINISTROS, CONTACTO_PROPIEDAD, CAMBIO_INQUILINO, RESUELVE_TUS_DUDAS e INFORMAR_PROPIETARIO (los que rellena el inquilino desde My Home, Mi alquiler, los emails y Our App). Con los 6 que ya lo tenían son **18 formularios bilingües**: la REGLA OBLIGATORIA del apartado «Idioma ES | EN» (todo cambio de texto se pasa también al inglés en el mismo cambio) vale ahora para los 18.
- 281 textos nuevos en el diccionario `EN` y 5 reglas nuevas en `RX` (avisos con datos variables de DEVOLUCION_DE_FIANZA, CAMBIO_INQUILINO y CONFIRMAR_FECHA_SALIDA).
- No se traducen (a propósito): el texto legal «EXPONEN» de RESCISIÓN (es un `textarea`, se envía y se firma en español), los nombres de inquilinos del desplegable de CAMBIO_INQUILINO y la pantalla previa de COMUNICAR_INCIDENCIA, que ya es bilingüe.
- Los valores que se envían no cambian (todas las opciones de los desplegables llevan su `value`): Make recibe lo mismo en español y en inglés.
- CONFIRMAR_FECHA_SALIDA, bloque DH EXTRA EASY LIVING: reconoce también el texto ya traducido (`HON_EN`, `EL_EN`, iguales que en `i18n.js`); si se cambia la frase de los honorarios, cambiarla en los tres sitios.
- **Ojo al añadir i18n.js a un formulario:** revisar que ningún bloque DH EXTRA compare textos visibles (`nodeValue`, `textContent`) con frases en español, porque en inglés ya no coinciden.
- Los rótulos en inglés puestos por CSS (`::after`/`::before` de DATOS_RESERVA, PAGO_RESERVA, DATOS_CONTRATO y DOCUMENTACION_CONTRATO) se aplican ya solo en esos 4 formularios: en CHECK-IN y CHECK-OUT añadían en inglés dos rótulos («Data protected…», «Secure connection…») que en español no existen.
- RESCISION_SALIENTE (sin uso desde el 10/12/2026) lleva los arreglos 1, 2 y 3, pero no el botón ES | EN.

**5. /check-out avisa de «CHECK-OUT ENVIADO SIN RESCISIÓN (+24 H)».** Prompt `/CHECK-OUT` de PROMPTS CLAUDE (rec37bQshLKDz8QAS): aviso 3B nuevo, lo primero del resultado (también en el Cuadro de Mando DH). Compara con el conector de JotForm los envíos de CHECK-OUT (253274824796369) y RESCISIÓN (253421851530349) de los últimos 45 días. Prompt anterior en Dropbox `/PROCESOS/PROMPTS CLAUDE/ANTES AVISO RESCISION 2026-12-25/`. La skill instalada `check-out` hay que actualizarla con el mismo texto.

**Pendiente de decidir (Juan).**
- **JotForm, formulario RESCISIÓN alojado** (`eu.jotform.com/253421851530349`): sigue con Jotform Sign y con el botón «Guardar y enviar a otro inquilino», y no se puede enviar (sin autorrelleno). En la versión de GitHub ese botón no existe: todos los inquilinos firman en el mismo dispositivo, aunque el subtítulo del formulario siga diciendo «Puedes guardar y reenviar a otro inquilino…». No se ha tocado nada en JotForm el 25/12/2026 (Chrome no tenía la sesión de JotForm abierta). Opciones: cambiar ese subtítulo en JotForm y poner arriba el botón que lleva a la versión de GitHub (como en COMUNICAR INCIDENCIA), o montar un «guardar y continuar» propio.
- Con una referencia que no existe, a veces el botón de enviar se ve activo aunque el envío esté bloqueado (JotForm lo reactiva al evaluar sus condiciones). No se puede enviar: GUARDA REFERENCIA lo para al pulsar. Ya pasaba antes; no se ha tocado.

**Pruebas (25/12/2026).** Banco local con Chrome sin cabeza y el intermediario simulado sobre los 39 formularios con autorrelleno (antes: 28 fallaban al repetir la referencia y 21 al abrir con la referencia ya puesta; después: 0). En Chrome, con la rama cargada sobre `alquiler.dreamshappen.es` y TEST1: los 12 formularios nuevos en inglés y en español, y RESCISIÓN completa (aviso con campos vacíos en ES y EN, botón restaurado, envío real en español).

## 25/12/2026 (tarde) — RESCISIÓN: todos los inquilinos firman en el mismo dispositivo
- Probado el borrador «Guardar y enviar a otro inquilino»: entre inquilinos se conserva todo (datos, firmas), pero desde alquiler.dreamshappen.es JotForm no deja guardar («Your submission couldn't be saved», y además pide crear cuenta), y en la versión alojada de JotForm no cargan los datos de la propietaria. Se descarta el reenvío.
- JotForm RESCISIÓN: «Guardar y continuar después» desactivado (botón de envío → Avanzado) y Jotform Sign desactivado (Ajustes). Subtítulo nuevo: «Rellena y firma este documento de rescisión, imprescindible para la devolución de tu fianza. Si sois varios inquilinos, firmad todos en este mismo dispositivo y pulsad FINALIZAR al terminar».
- GitHub: el mismo subtítulo en RESCISION.html y su traducción en i18n.js (v=18 en todos los formularios que lo cargan).
- JotForm CHECK-OUT: la página de agradecimiento redirige a RESCISION.html?referencia={referencia}.

## 25/12/2026 (noche) — LARGA ESTANCIA (marca en CONTRATO) y fecha exacta en el alta de un piso nuevo

Decisiones de Juan del 25/12/2026.

**A) Pisos de larga estancia.** La Fecha CHECK OUT 01/01/2028 de esos pisos no es real: solo los aleja del horizonte de salidas. Desde hoy llevan **CONTRATO = «LARGA ESTANCIA»** en CARTERA INMUEBLES (sin campos nuevos). La fecha 01/01/2028 se deja puesta (ADMITE RESERVA sigue dando NO con ella; vaciarla la pondría en SI y la web ofrecería reservar), pero nada la enseña.
- **Make:** no se ha tocado ningún deadline. 00–09.DL y 11–14.DL ya llevan `{CONTRATO} = ''` en su búsqueda, así que con la marca no disparan; 16.DL solo vacía RENOVACION / RENOVACION CON CAMBIO / RENOVACION CON SALIDA (no borra la marca). «Al firmarse el CONTRATO…» solo pide la fecha de llaves con CONTRATO vacío.
- **Prompts** /CHECK-OUT, /SISTEMAS, CM_RESERVAS+DOC+CONTRATOS+CHECKS, /FICHA-WEB-IDEALISTA e /IDEALISTA-BANDEJA: los saltan en todo lo de salidas (línea informativa «Larga estancia: N pisos») y avisan si un piso con la marca tiene una salida o una entrada en marcha.
- **Web, fichas, listado y Mi propiedad** (`herramientas/cloudflare/worker.js`, funciones `esLargaMarca` y `esPisoNuevo`): `/disponibilidad` da «ALQUILADO LARGA ESTANCIA» también con la marca; la regla FICHA devuelve `LARGA ESTANCIA: true` (nunca el valor de CONTRATO ni datos personales) y `pisos/ficha.js` v47 lo trata como larga estancia; `/mipropiedad` da estado `larga` con la marca aunque no haya fila en CONTRATOS y no devuelve la salida 01/01/2028. **La copia del intermediario está preparada y probada con los datos reales, pero HAY QUE PUBLICARLA en Cloudflare (dh-datos → Edit code → pegar → Deploy).** Hasta entonces la web sigue como estaba (los que no tienen ESTANCIA MÍNIMA «Larga estancia» salen «ALQUILADO HASTA 08-01-2028»). `ficha.js` v47 funciona igual con el intermediario antiguo.
- **Cuando uno quede libre:** vaciar CONTRATO y poner en Fecha CHECK OUT la fecha real (y CONFIRMACION FECHA SALIDA como corresponda). Si se deja la marca, Make no manda avisos de salida ni de entrada para ese piso (/sistemas y /check-out lo avisan). Una renovación por PAGO RESERVA sustituye la marca por RENOVACION y 16.DL la vacía después: el piso pasa a tener fechas reales.

**B) Fecha exacta en el alta.** En un alta de anuncio la disponibilidad es exactamente la fecha indicada.
- **Make 18.JF-AT (10376712), módulo 25:** Fecha CHECK OUT = fecha del formulario (antes, fecha − 2 días). Sigue poniendo CONFIRMACION FECHA SALIDA = SI (hace falta para que ADMITE RESERVA dé SI).
- **PISO NUEVO** (misma regla en todas partes): EMAIL INQUILINO vacío + Fecha CHECK OUT ANTERIOR vacía + Fecha CHECK IN vacía o futura, y sin la marca LARGA ESTANCIA. Su Fecha CHECK OUT se enseña **tal cual**; el margen de + 7 días queda solo para pisos de los que sale un inquilino. Lo aplican los prompts, el Panel de Control DH, el Cuadro de Mando DH y, cuando se publique el intermediario, la web: `/disponibilidad`, la regla FICHA (`PISO NUEVO: true`, que `ficha.js` v47 lee como «sin margen») y `/mipropiedad` (`comercializacion.sinMargen`; `mipropiedad/index.html` no añade entonces «con unos días de margen…»).
- **RIB18:** Fecha CHECK OUT 03/01/2027 (antes 01/01/2027 = 03/01 − 2).

## 25/12/2026 (noche) — PAGO RESERVA: recuadro «¿Tienes alguna duda antes de pagar?» en inglés (`i18n.js?v=19`)
- El recuadro (campo de texto `id_273` de JotForm, añadido el 24/12) solo tenía en inglés el botón «VER PREGUNTAS FRECUENTES» (SEE FAQ). Añadidos al diccionario `EN` de `i18n.js`: «Any questions before you pay?», «We answer questions about a booking in progress **with priority, in under 2 hours**. You can also read our booking FAQ.» y el botón «ASK A QUESTION · FAST REPLY». El texto va en tres trozos (antes, dentro y después de la negrita) porque `i18n.js` traduce nodo a nodo: si se cambia la frase en JotForm, cambiar los tres.
- El español y JotForm no se tocan. `i18n.js?v=19` en los 18 formularios bilingües.

## 25/12/2026 (noche) — REVISION_LIMPIEZA_ALBARAN: el aviso de la fecha de revisión solo debe salir si el formulario se envía
- **Fallo:** el bloque «DH EXTRA - FECHA DE LA REVISIÓN» avisaba al escenario de Make 10395571 (que escribe FECHA REVISIÓN SALIDA) al pulsar ENVIAR aunque JotForm parase el envío por faltar un obligatorio. Reproducido en Chrome el 25/12/2026 con TEST1 e IMPORTE A PAGAR vacío: el formulario no se envió y Make se ejecutó (23:52) y escribió la fecha. JotForm sustituye el `addEventListener` del formulario; al manejador puesto así el intento le llega con `defaultPrevented` todavía en falso.
- **Arreglo (solo ese bloque):** se escucha `submit` en `window` (captura) para anotar el intento; si a los 0 / 0,4 / 1,5 s hay campos en rojo (`li.form-line-error`), el intento se anula. El aviso se manda en `pagehide`, es decir, cuando la página se va tras el envío, y solo si hubo intento y no hay campos en rojo.
- **Regla para bloques nuevos:** no usar `formulario.addEventListener("submit", …)` para avisar a Make ni para nada que deba pasar solo si el envío es válido. Los bloques que solo *paran* el envío (GUARDA REFERENCIA, firmas) no tienen este problema.
- **Pruebas (25/12/2026, 23:58):** con el cambio ya subido, en el navegador en la nube (no en el Chrome de Juan, que se desconectó): TEST1, IMPORTE A PAGAR vacío, ENVIAR → JotForm lo para («No se ha podido enviar: falta 1 dato») y, al salir de la página, **ninguna ejecución nueva** en Make. Dos reservas: no se pudo comprobar desde ese navegador que el código publicado fuera ya el nuevo ni que pueda llegar al webhook de Make, así que conviene repetir esta prueba en el Chrome de Juan. El envío completo NO se ha probado (no se envió ningún formulario): hay que comprobar en la próxima REVISIÓN real que FECHA REVISIÓN SALIDA cambia; si no cambiara, la alternativa es escribir la fecha desde un escenario de Make disparado por el propio envío de JotForm.
- **Prueba en el Chrome de Juan (26/12/2026, hacia las 00:05):** comprobado antes que la página publicada lleva el bloque nuevo (escucha en `window`, usa `pagehide`, ya no queda la escucha antigua en el formulario). TEST1, IMPORTE A PAGAR vacío, clic real en ENVIAR sin ningún seguro: JotForm lo para, 0 avisos al pulsar y 0 al salir de la página, y **ninguna ejecución nueva** en Make 10395571 (la última sigue siendo la de las 23:52:56 del 25/12). Las dos reservas de la prueba anterior quedan resueltas. **Camino válido, simulado sin enviar:** con un intento de envío sin campos en rojo y la salida de la página simulados, el bloque manda UN aviso a `hook.eu2.make.com` con `?ref=TEST1` (interceptado, no llegó a Make) y no lo repite. Sigue sin probarse un envío real completo: comprobar en la próxima REVISIÓN real que FECHA REVISIÓN SALIDA cambia.
- Los otros dos hooks de Make del repo (`borrador-duda.html`, botón FAQ; `INFORME_SOLVENCIA.html`, mostrar el informe) no dependen del envío de un formulario.

## 26/12/2026 — Dos textos que seguían en español con EN (`i18n.js?v=20`) y prueba de 4 formularios sin probar
- **PAGO_RESERVA, aviso verde del borrador recuperado** («Hemos recuperado lo que escribiste el DD/MM a las HH:MM…» y «Empezar de cero»): el bloque «DH EXTRA (GUARDADO PAGO_RESERVA)» elegía el idioma una sola vez al crear el aviso, así que no cambiaba al pulsar ES | EN después. Ahora el aviso se crea **siempre en español** y lo traduce `i18n.js` (nueva regla en `RX` para la frase con la fecha; «Revisa los datos…» y «Empezar de cero» en `EN`). Cambia en los dos sentidos, también si la página se abrió en inglés.
- **COMUNICAR_INCIDENCIA, pantalla previa** («Antes de comunicar la incidencia»): con EN, `i18n.js` traduce los textos en español (8 entradas nuevas en `EN`: «Before reporting the issue», «Emergency quick fixes ›», «Flat manuals ›», «✓ Yes, report the issue»…) y los subtítulos en inglés que ya llevaba (clase `dh-sub-en`) se ocultan con `html[lang=en] #dh-antes .dh-sub-en{display:none}` para no repetirlos. En español se ve igual que antes (con sus subtítulos en inglés). Si se cambia un texto de esa pantalla, cambiarlo también en `i18n.js`.
- `i18n.js?v=20` en los 18 formularios bilingües. Probado en el Chrome de Juan en la web publicada: ES, EN, ES→EN y EN→ES tras cargar, en los dos formularios; sin errores en la consola.
- **Prueba de CAMBIO_INQUILINO (`?ref=`), MODIFICAR_DATOS (`?referencia=`), ALTA_PROPIEDAD (`?referencia=`) y RESCISION_SALIENTE (`?ref=`) con TEST1, sin enviar nada** (ninguno llama a `hook.eu2.make.com`; el aviso se probó pulsando el botón con obligatorios vacíos). Los cuatro llevan `translate="no"` y `notranslate`, cargan sin errores de nuestros scripts (solo el 405 de `for-signature.js` de JotForm en los que tienen firma) y muestran el aviso de `dh-envio.js`. CAMBIO_INQUILINO: ES | EN bien (aviso, estado y referencia inexistente en los dos idiomas); con TEST1 sale «⚠️ No hay inquilinos registrados» porque dh-datos solo da inquilinos con CHECK IN HECHO y el de TEST1 no lo tiene (no es un fallo). RESCISION_SALIENTE: «✔ Referencia encontrada», bloqueo con referencia inexistente, aviso de firma y, firmado, aviso de `dh-envio.js` con «No se han cargado los datos del piso» (TEST1 no tiene NOMBRE P1 ni DNI P1). MODIFICAR_DATOS y ALTA_PROPIEDAD no autorrellenan ni bloquean por diseño (ver apartado 4). Ojo: en ALTA_PROPIEDAD el bloque de autorrelleno sobrante escucha `input_378`, que desde el 24/12 es la firma del propietario 2 (`q378_firmaP2`); no hace nada útil y se puede borrar en la próxima reexportación. TEST1 sin cambios en Airtable y sin ejecuciones en Make (01, 11 y 17).

## 26/12/2026 (madrugada) — MODIFICAR_DATOS bloquea referencias inexistentes y ALTA_PROPIEDAD sin el bloque sobrante (OK de Juan)
- **MODIFICAR_DATOS (commit cdf401f):** no se encontró ningún motivo escrito para dejarlo sin bloqueo (en la tabla solo constaba «NO bloquea»; el bloque se generó con `validar: false`, igual que ALTA_PROPIEDAD, donde sí tiene sentido porque el piso aún no existe). Se abre desde Mi propiedad con `?referencia=` de un piso que ya está en CARTERA INMUEBLES, y dh-datos ya tenía su regla (`DIRECCIÓN`, `REFERENCIA`). Cambio: `validar: true` en GUARDA REFERENCIA (mismo mecanismo que los demás: consulta a dh-datos, ❌ «Referencia no encontrada. No se puede enviar el formulario.» y botón bloqueado; solo en español porque este formulario no tiene ES | EN) + el bloque estándar «DH EXTRA - REFERENCIA DESDE EL ENLACE», porque JotForm escribe la referencia del enlace después de nuestros scripts y sin él el botón se quedaría bloqueado con una referencia buena. Los pisos con BAJA se siguen encontrando (dh-datos solo los oculta en DATOS/PAGO RESERVA). Al reexportar, `reconstruir.py` conserva los dos bloques.
- **ALTA_PROPIEDAD (commit c16c21e):** quitado el bloque de autorrelleno copiado de otra plantilla (`AIRTABLE_TOKEN = ""`, FIELD_MAP DIRECCIÓN→`input_135`, «Fecha prevista de salida»→`input_377`). Escuchaba `input` en `input_378`, que según la API de JotForm es `q378_firmaP2` (control_signature, «Firma Propietario 2»). No servía para nada y, en teoría, podía escribir en la REFERENCIA (`input_135`) y en la firma del propietario 1 (`input_377`); nada lo usaba (todo dentro de su propia función). El bloque FIRMA DEL TITULAR sigue usando `input_378` como firma y no cambia. Como `reconstruir.py` copia todo bloque con `AIRTABLE_TOKEN`, había que quitarlo del HTML del repo para que no volviera en cada reexportación.
- **Reexportación:** se descargó en el Chrome de Juan el HTML publicado `eu.jotform.com/253353585653363` y se comparó con el del repo: mismos 59 campos y 77 entradas (ids, nombres, tipos y clases), mismas condiciones y cálculos, mismo texto, mismo CSS y misma dirección de envío. Solo cambian versiones de scripts de la CDN de JotForm y testigos internos. Por eso el resultado de reexportar es el HTML actual sin el bloque, que es lo que se ha subido (no se pudo pasar el archivo descargado al repo desde Chrome). Etiquetas og:, translate="no", dh-envio.js y los demás bloques quedan igual.
- **Pruebas en el Chrome de Juan (sin enviar nada):** MODIFICAR_DATOS con `?referencia=TEST1` → sin aviso y botón activo; «ZZNOEXISTE9» → ❌ y botón bloqueado; vuelta a TEST1 → activo; sin errores en la consola. Como su único obligatorio es la REFERENCIA, el envío completo no se ha podido probar sin enviar de verdad: comprobar en el próximo envío real de un propietario. ALTA_PROPIEDAD: sin el bloque viejo, mismos errores 405 de `for-signature.js` de JotForm que antes y ninguno nuevo; con 2 propietarios la firma del propietario 2 se dibuja y guarda (`data:image/png…`) sin tocar REFERENCIA ni firma 1; ENVIAR con obligatorios vacíos → aviso de dh-envio.js (22 datos). TEST1 sin cambios en Airtable y sin ejecuciones en Make 01.JF-AT.

## 26/12/2026 · DOCUMENTACION_CONTRATO.html acepta ?ref=

- Bloque nuevo «DH EXTRA - REF CORTA EN EL ENLACE», justo antes de «DH EXTRA - REFERENCIA DESDE EL ENLACE»: si la página se abre con `?ref=XXX` y sin `?referencia=`, se recarga con `?referencia=XXX` (que es lo que JotForm y el autorrelleno entienden). Motivo: los dos emails de 19.DL (recordatorio de documentación) enlazan con `DOCUMENTACION_CONTRATO.html?ref=REF` y el formulario se abría sin la referencia puesta.
- Al reexportar el formulario, conservar este bloque junto al de REFERENCIA DESDE EL ENLACE.

## 26/12/2026 — LIQUIDACIÓN CHECK-IN PROPIETARIO (formulario nuevo, solo lo rellena la agencia)

- **JotForm 263592941600054** → `LIQUIDACION_CHECK-IN_PROPIETARIO.html`. Liquidación al propietario tras el check-in: honorarios, descuento Fidelidad 2027, limpieza y 6 gastos a mano, resto de fianza (Easy Living) y total. REFERENCIA = `input_2`; botón de envío = `input_45` (no `input_81`). Los campos se llaman `qN_qN_textboxM` (creado con el conector de JotForm).
- **Bloques añadidos a mano:** DH EXTRA PROXY (`/f/LIQUIDACION_CHECK-IN_PROPIETARIO/`), **DH EXTRA … CÁLCULO** (`window.DH_LIQ`), autorrelleno (`FIELD_MAP`, llama a `DH_LIQ.cargar`), GUARDA REFERENCIA, REFERENCIA DESDE EL ENLACE (por `input_2` / `input_3`) y `dh-envio.js`.
- **Cálculo (todo en el formulario; Make no calcula):** MESES = regla de MESES EASY LIVING entre Fecha CHECK IN y Fecha CHECK OUT (resto ≤ 15 días = 0,5; más = 1), tope 12, editable. HONORARIOS = RENTA × MESES / 12, sin IVA. DESCUENTO = 30 % si SÍ (sale en SÍ con HON = V1 o V2). FIANZA: con EASY LIVING, RESERVA = IMPORTE RESERVA y RESTO = FIANZA PENDIENTE; con HONORARIOS, reserva = fianza y resto 0. TOTAL = honorarios a pagar + gastos − resto; QUIÉN PAGA lo marca solo. Importes en formato 1.234,56. Los campos calculados (fondo crema) son de solo lectura.
- **dh-datos:** regla `LIQUIDACION_CHECK-IN_PROPIETARIO` en `REGLAS` (ALQUILER, FIANZA, FIANZA PENDIENTE, IMPORTE RESERVA, Fecha CHECK IN, Fecha CHECK OUT, HON, MODALIDAD + los de propietario). Desplegado el 26/12/2026.
- **Our App y panel:** clave `LIQUIDACION_CHECK-IN_PROPIETARIO` en `enlaces.py` (Agencia › grupo «Entrada») y `wa_data.py`; `build_our.py` regenera `our.html` y `panel_forms.json` (52 enlaces); PANEL POR REFERENCIA › Formularios actualizado el 26/12/2026.
- **Make 16B.- (10409781):** webhook genérico (no el módulo de JotForm) → Parse JSON de `rawRequest` → Airtable (IBAN AGENCIA, BANCO AGENCIA, SWIFT/BIC AGENCIA) → email a EMAIL P1/P2/P3 con el diseño de propietario y firma de Olga. Si se añade o cambia un campo del formulario, hay que tocar también las variables de los módulos 4 y 5.

| Columna de Airtable | Campo JotForm | Etiqueta en JotForm |
|---|---|---|
| DIRECCIÓN | `input_3` | DIRECCIÓN |
| NOMBRE AGENTE | `input_4` | NOMBRE AGENTE |
| NAME P1 / EMAIL P1 | `input_5` / `input_6` | NAME P1 / EMAIL P1 |
| NAME P2 / EMAIL P2 | `input_7` / `input_8` | NAME P2 / EMAIL P2 |
| NAME P3 / EMAIL P3 | `input_9` / `input_10` | NAME P3 / EMAIL P3 |
| MODALIDAD | `input_12` | MODALIDAD |
| ALQUILER | `input_13` | RENTA MENSUAL |
| Fecha CHECK IN / Fecha CHECK OUT | `input_14` / `input_15` | FECHA ENTRADA / FECHA SALIDA |
| HON (V1, V2 → SÍ) | `input_18` | DESCUENTO FIDELIDAD 2027 |
| FIANZA | `input_38` | FIANZA TOTAL |
| IMPORTE RESERVA | `input_39` | RESERVA A CUENTA DE FIANZA |
| FIANZA PENDIENTE | `input_40` | RESTO FIANZA COBRADO EN CHECK-IN |

## 26/12/2026 — PROPUESTA PROPIETARIO, CONFIRMAR_RENTA.html y «Próximos pasos» en Mi propiedad

- **JotForm 263595457192065** → `PROPUESTA_PROPIETARIO.html` (solo lo rellena la agencia; se abre desde el aviso de 75 días de Make 00B.DL). REFERENCIA = `input_2`; botón = `input_16`. Campos: DIRECCIÓN `input_3`, NAME P1 `input_4`, EMAIL P1-P3 `input_5`-`input_7`, FIN DE CONTRATO `input_8`, Nº HAB `input_9`, RENTA ACTUAL `input_10`, RENTA PROPUESTA `input_11` (`q11_q11_textbox9`), DESCUENTO FIDELIDAD `input_12` (`q12_q12_dropdown10`), AUTORIZACIÓN ENVIADA `input_13`, INCLUIR EL CUADRO DE IMPACTO `input_14` (`q14_q14_dropdown12`), COMENTARIO `input_15` (`q15_q15_textarea13`).
- **Cómo está hecho el HTML:** exportación real de JotForm (código de `form.jotform.com/263595457192065`, descargado en Chrome el 26/12/2026 por la noche; sustituye a la primera versión, generada a partir de LIQUIDACIÓN CHECK-IN PROPIETARIO). Bloques añadidos antes de `</body>`: DH EXTRA PROXY, **DH EXTRA (PROPUESTA_PROPIETARIO) AUTORRELLENO, REGLA Y CÁLCULO** (un solo bloque: autorrelleno, bloqueo por referencia, `?referencia=`/`?ref=`, valores del aviso `?renta=&fid=&imp=` y recuadro de cálculo) y `dh-envio.js`. Al reexportar, conservarlos.
- **Regla de la renta propuesta (en dos sitios: este bloque y Make 00B.DL, módulo 2):** 1 dormitorio +40 € (+50 € si la renta pasa de 1.250 €); 2 o más: +25 €/hab (+30 con 800 € o más por habitación; +35 desde 900 €). **Impacto (en tres sitios: este bloque, 00B.DL y 16C.-):** más ingresos = (propuesta − actual) × 12; honorarios inquilino nuevo = propuesta × 0,7 con Fidelidad (× 1 sin ella); renovación = propuesta × 0,5.
- **dh-datos:** regla `PROPUESTA_PROPIETARIO` (ALQUILER, AUTORIZACION FIRMADA, DIRECCIÓN, EMAIL P1-P3, Fecha CHECK OUT, HON, NAME P1-P3, NO RENOVAR, Nº HAB, REFERENCIA). Desplegado el 26/12/2026 escribiendo las líneas en el editor de Cloudflare sobre el código desplegado.
- **Make 16C.- (10411310):** webhook genérico → Parse JSON de `rawRequest` → Airtable → cálculo → email a EMAIL P1/P2/P3 (firma Juan) → FECHA ENVÍO PROPUESTA. El webhook se registró en el formulario con la API de JotForm (escenario «ON DEMAND. Utilidad: llamada a la API de JotForm», 10411327).
- **`CONFIRMAR_RENTA.html`** (`?ref=&renta=&c=`): botón «CONFIRMAR ESTA RENTA» → Make 16D.- (10411306), que comprueba la firma `c` (HMAC de referencia|renta|Fecha CHECK OUT; la clave está en 16C.- módulo 5 y 16D.- módulo 3 y tiene que ser la misma), cambia ALQUILER, anota FECHA RENTA CONFIRMADA y avisa a reservas@. Un enlace de un contrato anterior o con la renta cambiada se rechaza.
- **Mi propiedad (`mipropiedad/index.html`):** `autorizada()` y `bloqueProximos()`. «Autorización enviada» en Inicio (recuadro verde en lugar del naranja) y en «Todo en orden»; tarjeta «PRÓXIMOS PASOS DE TU PISO» (propuesta, renta, consulta a los inquilinos 60 días antes, fin de contrato) en Inicio y en Situación, cuando dh-datos `/mipropiedad` devuelve `proximoContrato` (piso alquilado, no larga estancia, salida prevista en 90 días o menos). Las fechas de propuesta y renta solo cuentan si son de los últimos 120 días. Sin importes.
- **Ficha pública (`pisos/`):** comprobado que no recibe ni muestra AUTORIZACION FIRMADA ni CERTIFICADO TITULARIDAD (no están en la regla `FICHA` de dh-datos).
- **Pruebas (TEST1, 26/12/2026):** formulario con `?referencia=TEST1` (autorrelleno y cálculo), envío → 3 emails a info@ y FECHA ENVÍO PROPUESTA; confirmar renta → ALQUILER 1.500 → 1.700 y aviso a reservas@; enlace con la renta cambiada → rechazado; 00B.DL con TEST1 a 75 días → aviso. TEST1 devuelto a 1.500 € y 15/11/2027, fechas nuevas vacías. «Próximos pasos» probado solo con datos de ejemplo (TEST1 no tiene contrato en curso).

## 27/12/2026 — PROPUESTA PROPIETARIO en Our App › Formularios

- `herramientas/whatsapp/enlaces.py`: grupo nuevo «Próximo contrato» en Agencia (después de «Entrada») con `PROPUESTA_PROPIETARIO`; `wa_data.py` con su tarjeta (📈 «Propuesta propietario»). `build_our.py` regenera `our.html` (53 enlaces) y `panel_forms.json`; la pestaña Formularios del PANEL POR REFERENCIA lleva el mismo grupo.

## 27/12/2026 — CIERRE_PROPIETARIO.html: revisar y enviar «Tu piso ya está alquilado» al propietario

- **Qué es**: página interna (no es exportación de JotForm; no tiene formulario en JotForm) para revisar y enviar el email de fidelización al propietario, firma Juan. Asunto «REF - Tu piso ya está alquilado»; en renovaciones «REF - Tu piso, un año más».
- **Cómo se abre**: solo desde el botón del aviso que llega a reservas@ el día siguiente a Fecha CHECK IN (Make 05B.DL, 10413193, diario 04:25; también renovaciones, porque Fecha CHECK IN pasa a ser el inicio del contrato renovado; no en larga estancia ni BAJA). El enlace lleva `?ref=&tipo=N|R&chk=AAAA-MM-DD&fir=&vac=&prox=&c=FIRMA`; la firma es el HMAC de `REF|Fecha CHECK IN` con la misma clave que CONFIRMAR_RENTA. Sin enlace firmado la página no hace nada, así que no se enlaza desde Our App ni desde el PANEL POR REFERENCIA.
- **Qué se revisa**: frase personal (opcional), líneas del resumen (casilla + fecha; sin fecha sale «Hecho»), «Días con el piso vacío» (marcado por defecto solo si son 15 o menos), recuadro verde con su fecha (Fecha CHECK OUT − 75 días) y las tres peticiones de «Y si en algún momento…». La vista previa es el email tal cual.
- **Envío**: el botón manda a Make 16E.- (10413187, webhook `uci5gvxn…`) el HTML de la vista previa; Make comprueba la firma, busca el piso en CARTERA INMUEBLES y lo envía a EMAIL P1-P3 sustituyendo `[[NOMBRE]]` por el nombre de cada propietario. «Reserva pagada» e «Informe de solvencia enviado» no llegan con fecha (no están en CARTERA): se escriben a mano o salen con «Hecho».
- **Entrega de llaves posterior al inicio del contrato (27/12)**: el aviso de 05B.DL salta el día siguiente a Fecha ENTREGA LLAVES cuando es igual o posterior a Fecha CHECK IN (si es anterior se ignora: sería la del inquilino anterior); si no hay fecha de llaves, el día siguiente a Fecha CHECK IN. El enlace lleva `lla`: fecha si las llaves son posteriores, `igual` si coinciden, vacío si la ficha no la tiene. Con `igual` el resumen tiene una línea «Check-in»; en los otros casos, dos: «Inicio del contrato (desde cuándo cobras la renta)» y «Entrega de llaves» (esta, sin fecha, no sale).

## 27/12/2026 — PROPUESTA_PROPIETARIO.html pasa a ser página propia (como CIERRE_PROPIETARIO)

- **Ya no es la exportación de JotForm.** El formulario 263595457192065 sigue existiendo en JotForm (con su webhook a 16C.-) pero no se usa; todo lo que dice la sección del 26/12 sobre la exportación y los bloques DH EXTRA queda sustituido por esto. La URL es la misma, así que el aviso de 75 días (00B.DL), Our App (Agencia › Próximo contrato) y el PANEL POR REFERENCIA siguen funcionando sin tocarlos.
- **Dos entradas**: desde el aviso (`?referencia=REF&renta=…&fid=SI|NO&imp=SI|NO`) o a mano (con `?referencia=REF` o escribiendo la referencia), para enviar una propuesta fuera de fechas o con otra renta. Los datos del piso vienen de dh-datos (regla PROPUESTA_PROPIETARIO, sin cambios).
- **Vista previa y envío por Make 16C.- (10411310)**, que sigue montando el email. La página le manda lo mismo que mandaba JotForm (`formID` + `rawRequest` con q2, q11, q12, q14 y q15) y `modo`: `preview` devuelve el HTML del email (módulo 14, sin enviar ni anotar nada: los emails 10-12 y el módulo 13 llevan el filtro «no es vista previa»); `enviar` lo manda a EMAIL P1-P3, anota FECHA ENVÍO PROPUESTA y responde `{"ok":true}` (módulo 15).
- **Seguro**: cualquier cambio en renta, Fidelidad, impacto o comentario invalida la vista previa y bloquea «ENVIAR AL PROPIETARIO» hasta volver a verla.

## 27/12/2026 — CONFIRMAR_RENTA.html: botón siempre y «otra renta»

- El email de la propuesta (Make 16C.-, módulo 8) lleva **siempre** el botón: «CONFIRMO LA RENTA PROPUESTA», o «CONFIRMO LA RENTA» si la propuesta es la renta actual. El enlace añade `act` (renta actual); la firma no cambia.
- La página muestra «Mantener la renta actual» + «MANTENER ESTA RENTA» cuando `act` = `renta`, y siempre un campo «¿Prefieres otra renta?» con su botón. Otra renta (100–20.000) viaja a Make 16D.- en `otra`, con la misma firma de la renta propuesta.
- Make 16D.- (10411306): `fin` = `otra` si viene, si no `renta`. Si `fin` ≠ ALQUILER: cambia ALQUILER, guarda ALQUILER ANTERIOR, anota FECHA RENTA CONFIRMADA y avisa (con «OJO… HA PUESTO OTRA RENTA» si no es la propuesta). Si `fin` = ALQUILER y no hay confirmación de los últimos 150 días: anota la fecha, pone ALQUILER ANTERIOR = ALQUILER, avisa «MANTIENE LA RENTA» y responde `mantiene`. Si ya estaba confirmada: responde `ya` sin tocar nada.



## 27/12/2026 · Versión propietario en fichas, listado y página Propietarios

- **pisos/ficha.js (v=48)**: con `?propietario=1`, además de ocultar honorarios y precios de Easy Living y Wi-Fi, los botones «QUIERO RESERVAR», «Cómo reservar» y «Preguntas frecuentes» se ven pero no llevan a ningún sitio (función `vistaProp`); «← Todos los pisos» abre `pisos/?propietario=1` y los «otros pisos» del aviso abren su ficha con `?propietario=1`.
- **pisos/index.html**: `?propietario=1` abre cada ficha en versión propietario y deja sin enlace la cabecera; `&hab=N` enseña solo los pisos de N dormitorios (dato sacado del texto del índice), con enlace «Ver todos los pisos»; si no hay ninguno de ese tamaño, se enseñan todos.
- **propietarios/index.html**: «Ver cómo se anuncian nuestros pisos» enlaza a `pisos/?propietario=1`.
- **Propietarios y Mi propiedad sin salidas a la web pública** (28/12/2026): fuera de Propietarios los enlaces a las páginas de IONOS seguridadalquiler y rentabilidadalquiler (la segunda habla de honorarios) y a www.dreamshappen.es del pie; en Mi propiedad, «Web», las recomendaciones y los botones de la novedad van a `propietarios/`. Queda solo «Manuales y soluciones rápidas» (IONOS), que no sale en el ejemplo.
- **Mi propiedad desde Propietarios** (28/12/2026): en `propietarios/index.html#mi-propiedad`, casilla de referencia que abre `mipropiedad/?referencia=REF` (el email se pide igual la primera vez) y enlaces a `mipropiedad/?ejemplo`. Ese ejemplo (variable `EJ`; `?demo` hace lo mismo) usa datos ficticios con fechas calculadas desde hoy, no consulta nada, no enseña Fidelidad, novedades ni la oferta del 0 %, y los formularios y emails con ref. EJEMPLO no se abren (sale un aviso). La pantalla de acceso lleva «Ver un ejemplo».
- **propietarios/index.html** (28/12/2026): orden de secciones y menús: 1 Qué hacemos, 2 Mi propiedad, 3 Seguridad, 4 Rentabilidad, 5 Dudas, 6 Contacto. El email de marzo abre `#servicio`. Botones: en «Qué hacemos», paso 1 → Mi propiedad, paso 2 → Seguridad, paso 5 «Renovación o nuevo contrato» → Rentabilidad; en Seguridad, informe de ejemplo (`INFORME_SOLVENCIA.html?ejemplo`); en Rentabilidad, ficha de ejemplo (`pisos/BAR15.html?propietario=1`; si BAR15 se da de baja, cambiarla).
- Uso: recorrido del email masivo de enero (Make 10411315), botón a `pisos/?propietario=1&hab={Nº HAB}`.

## 27/12/2026 — REVISIÓN, LIMPIEZA Y ALBARÁN: IMPORTE A PAGAR obliga de verdad

- `REVISION_LIMPIEZA_ALBARAN.html`, bloque «DH EXTRA - IMPORTE A PAGAR OBLIGATORIO DE VERDAD», antes del bloque de la fecha de la revisión. IMPORTE A PAGAR (`input_428`, `q428_importeA`) lo escribe la agencia a mano (su fórmula no suma nada, solo pone «€») y vacío vale «€»: JotForm lo daba por relleno y el formulario se enviaba vacío.
- Ahora el envío se para (escucha `submit` en `window`, en captura) mientras el total no tenga ninguna cifra, marca el campo en rojo y dice «Escribe al menos un importe (pon 0 si no hay nada que cobrar).». Un 0 escrito a propósito sí vale.
- Solo en la versión de GitHub (alquiler.dreamshappen.es). El formulario abierto directamente en JotForm sigue como antes.

- **27/12/2026 (tarde)** · pisos/ficha.js: en versión propietario el botón «QUIERO RESERVAR» vuelve a funcionar como en la ficha normal (lo pidió Juan); siguen sin enlace «Cómo reservar» y «Preguntas frecuentes».

- **28/12/2026** · Make 16C.- (módulo 7): en el cuadro «El impacto en tus cuentas» del email de la propuesta, el rótulo del resultado es «SALDO A FAVOR» si es positivo y «SALDO» si es negativo o cero (antes «TE QUEDA A FAVOR», «DIFERENCIA EL PRIMER AÑO» y «LOS HONORARIOS QUEDAN CUBIERTOS»); con cero se muestra «0,00 €».

- **28/12/2026** · `CONFIRMAR_RENTA.html`: el párrafo «Por qué esta renta» va destacado en un recuadro naranja claro (fondo #FBF4EE, borde izquierdo #C84E16).

- **28/12/2026** · `CIERRE_PROPIETARIO.html`: el botón «RECOMENDAR DREAMSHAPPEN» de los emails «Tu piso, un año más» y «Tu piso ya está alquilado» abre un email a info@dreamshappen.es (asunto «REF - Os recomiendo a un conocido con un piso para alquilar», con nombre y contacto para rellenar); antes abría WhatsApp con un texto de recomendación.

- **28/12/2026** · mipropiedad/index.html: en «El anuncio de tu piso», la cabecera (foto y título) también abre la ficha del piso en versión propietario (`?propietario=1`), igual que el botón «Ver la ficha de tu piso». Solo si el piso tiene ficha en `pisos/`.


## 28/12/2026 · Versión propietario cerrada en formularios, confirmación y firmas

- **dh-prop.js (nuevo, v=3)**: bloque común que solo actúa con `?propietario=1`. Pasa los enlaces a www.dreamshappen.es a la página Propietarios, deja sin enlace «Cómo reservar», «Quiero reservar» de la web y «Preguntas frecuentes», conserva `?propietario=1` en enlaces a fichas, listado, garantía, reserva y visita/duda, y oculta los bloques de texto con honorarios o Easy Living. Incluido al final de DATOS_RESERVA.html, PROPONER_O_PREGUNTAR.html, GARANTIA.html, CAMBIO_SUMINISTROS.html y faq.html (**al reexportar un formulario de JotForm hay que volver a pegar la línea `<script src="dh-prop.js?v=3">`**).
- **pisos/ficha.js (v=50)**: en versión propietario «QUIERO RESERVAR», visita/duda y garantía se abren con `?propietario=1`; el logo y los enlaces a la web pública van a la página Propietarios; se ocultan «Ver este anuncio en Idealista» y «Ver un ejemplo» de Mi alquiler.
- **pisos/index.html**: en versión propietario el logo y el pie van a la página Propietarios.
- **CONFIRMACION.html**: clave nueva `sumprop` (propietario). Si CAMBIO_SUMINISTROS se abrió con `?propietario=1` (email 11.DL), dh-prop.js deja la marca `dhPropSum` en el navegador y la confirmación `p=suministros` enseña Mi propiedad en vez de My Home (la marca vale 2 horas).
- **ALTA_PROPIEDAD.html, AUTORIZACION_COMERCIALIZACION.html, encargo-tratamiento.html**: el enlace de protección de datos abre `faq.html?propietario=1#privacidad` (preguntas frecuentes sin honorarios ni Easy Living). Al reexportar, volver a cambiarlo.
- **CIERRE_PROPIETARIO.html** y **Make**: la firma de los emails a propietarios enlaza a `alquiler.dreamshappen.es/propietarios` en vez de www.dreamshappen.es (escenarios 02, 05, 06, 08, 09, 10, 12, 13, 04.DL, 11.DL, 15B, 16, 16B, 16C, 18, informe de solvencia y los masivos de enero a abril; hecho con el escenario temporal 10418686). 11.DL enlaza a `CAMBIO_SUMINISTROS.html?propietario=1&ref=…`.

- **28/12/2026** · Ficha de Sambara 44 B1: la referencia correcta es **S44B1** (como en Airtable). `pisos/SAM44B1.html` pasa a `pisos/S44B1.html`, con la referencia corregida dentro (antes no leía los datos de Airtable ni salía en el listado); `SAM44B1.html` queda como redirección que conserva `?propietario=1`. El ALIAS `SAM44B1 → S44B1` de los módulos de IONOS se mantiene mientras la tarjeta de la web diga SAM44B1.

## 30/12/2026 — CALCULAR DEVOLUCIÓN FIANZA y My Home con idioma en el enlace

- `CALCULAR_DEVOLUCION_FIANZA.html` (commit 2cfc825): diseño DH de propietario (fondo crema, azul marino, títulos Georgia, botón azul), solo con CSS; caja roja nueva justo tras «DOCUMENTACIÓN A ADJUNTAR» (no adjuntar el albarán, que es solo para el propietario, ni la liquidación o el informe de revisión, que envía la agencia); descripción de TASA GESTIÓN RESIDUOS: «POR CONTRATO debes descontarle la parte proporcional correspondiente a los meses de alquiler devengados.». Los mismos textos están en el formulario de JotForm 261166944755366.
- `myhome/index.html` (commit 80d9163): `?lang=en` o `?lang=es` en el enlace fija el idioma de My Home y lo guarda. Lo usan los botones TENGO UNA DUDA / I HAVE A QUESTION de los emails (`myhome/?v=dudas&ref=REF&lang=…`).
