# Decisiones de Juan para la nueva /ficha-web-idealista (19/12/2026)

1. Cambio de estado o fecha (filas de Make): antes de Idealista, comprobar que CARTERA INMUEBLES (Fecha CHECK OUT, CONFIRMACION FECHA SALIDA, RESERVA BLOQUEADA) cuadra con la fila.
   - Si cuadra: Idealista y comprobar la web publicada.
   - Si no cuadra en una fila automática: no tocar nada todavía. Preguntar a Juan qué manda, enseñando los dos valores (lo que dice CARTERA INMUEBLES y lo que dice la fila de PENDIENTE WEB) y qué enseña la web:
     - Si manda CARTERA INMUEBLES: no se toca Airtable; Idealista se pone como dice Airtable; la fila se marca HECHO con nota «manda Airtable».
     - Si manda PENDIENTE WEB: se actualizan en CARTERA INMUEBLES los campos que fallan, se comprueba la web y se hace Idealista.
     - Si Juan no contesta en ese momento: fila en REVISAR con la explicación.
   - Filas MANUAL: escribir el cambio en Airtable (manda sobre la web) y después Idealista.

2. Reserva cancelada: Juan pulsa «🔓 Desbloquear reserva» en el PANEL POR REFERENCIA (desbloquea en Airtable y crea la fila en PENDIENTE WEB; la tarea programada la recoge).
   - Si el que cancela solo pagó la reserva: Fecha CHECK OUT sigue siendo la del inquilino que se va; nada más que Idealista.
   - Si ya había enviado DATOS CONTRATO: la skill vuelve a poner en CARTERA INMUEBLES la Fecha CHECK OUT del inquilino actual (sacada de su fila CONFIRMAR FECHA SALIDA / DEVOLUCIÓN FIANZA en PENDIENTE WEB o de su contrato en CONTRATOS) y vacía la Fecha CHECK IN. Si no encuentra esa fecha con seguridad, pregunta a Juan. Después, Idealista.
   - Si ya había enviado DATOS CONTRATO, la skill BORRA lo del que cancela: sus filas en DATOS INQUILINOS y CONTRATOS (y DOCUMENTACIÓN si hay) y su contrato preparado en Dropbox (/CONTRATOS, a «Archivos eliminados»). Solo lo que sea seguro que es suyo (misma REFERENCIA y sus fechas/email de la reserva cancelada); si hay duda con alguna fila o archivo, pregunta. En el resumen, lista de lo borrado. Nunca toca filas ni archivos del inquilino actual.

Tarea programada: lanzar /ficha-web-idealista pendientes sola (hora y canal del resumen por decidir). Cambios hechos solo en Airtable: la tarea compara Airtable con Idealista de los pisos que han cambiado (opción A, por confirmar).

3-5. Cambio a mano en Airtable, larga estancia y precio: Juan solo toca CARTERA INMUEBLES. La tarea programada compara con Idealista SOLO los pisos cuyo campo CAMBIO WEB-IDEALISTA (fldV6obB6sdq42Rz7, «última modificación» de Fecha CHECK OUT, CONFIRMACION FECHA SALIDA, Fecha CHECK IN, PERMITIR NUEVA RESERVA, BLOQUEAR RESERVA, ALQUILER, ESTANCIA MÍNIMA; creado 19/12/2026 23:20) sea posterior a su última pasada (guardar la fecha de la pasada en PROMPTS CLAUDE → FECHA REVISIÓN del registro /FICHA-WEB-IDEALISTA). Compara frase de disponibilidad y precio; corrige Idealista.
   - Frase de larga estancia en Idealista: «PISO ACTUALMENTE ALQUILADO. LARGA ESTANCIA» (aprobada por Juan).
   - Dato útil: CARTERA INMUEBLES tiene «Fecha CHECK OUT ANTERIOR» (fldumaAzVTa6afDbs) → usarla para reponer la salida del inquilino actual en una cancelación.

6-8. Regla de Juan: fotos, vídeos, descripción, características y textos se cambian SOLO en Idealista; después Juan lanza `/ficha-web-idealista REF → actualizar desde Idealista`, que copia a la ficha de GitHub, a los textos de la tarjeta de IONOS (nombre, hab., baños, extras, metro) y al vídeo de la tarjeta (VIDEOS). En la tarjeta de IONOS Juan solo cambia a mano una foto limpia por otra foto limpia del mismo piso (no hace falta lanzar nada). La foto de la tarjeta NO la toca la skill salvo que Juan lo pida.

Texto fijo guardado en IONOS (lo que lee Google antes del código): Juan decide NO actualizarlo. No entra en la skill.

9. ALTA (a construir tras cerrar la skill): ALTA PROPIEDAD (propietario) + formulario nuevo ALTA ANUNCIO (Juan) con datos del anuncio + subida de fotos (en orden) y vídeos.
   - Make: crea/completa CARTERA INMUEBLES, guarda fotos y vídeos en Dropbox «/🟠 DREAMSHAPPEN/ALQUILERES/CARTERA/<DIRECCIÓN EN MAYÚSCULAS>/FOTOS» (crea la carpeta de la dirección y FOTOS si no existen; formato de nombre como las existentes: calle y número, sin tildes, p. ej. «MOLINA 22», «MARTINEZ 7 2B») y deja fila ALTA en PENDIENTE WEB.
   - Make no puede lanzar la skill: Make envía a Juan un EMAIL «Alta lista para subir: DIRECCIÓN (REF)» con botón a Claude (probar si se puede dejar la orden escrita; si no, la orden para copiar: /ficha-web-idealista pendientes). Juan la lanza; la tarea programada NO hace las altas.
   - Skill en una sola pasada: anuncio Idealista (Oficina online, plantilla única, fotos y vídeos) → ficha GitHub → tarjeta IONOS (1.ª foto) + mapa (coordenadas del anuncio) + FICHAS + LIMPIA + VIDEOS → cal.com → publicar y comprobar → preguntar si publica en Idealista. Si un vídeo es demasiado pesado, Juan lo sube a Idealista.
   - Requisitos: ordenador encendido, Chrome con sesiones de Idealista e IONOS.

Frecuencia: tarea programada UNA VEZ AL DÍA a primera hora (propuesta 8:00 Madrid, con el ordenador encendido) para los puntos 1-5 (filas de Make, cancelaciones y cambios en Airtable). Altas solo por email + Juan. Si Juan necesita algo al momento, lanza él la skill.
   - NUEVO: formulario «ALTA / MODIFICACIÓN ANUNCIO» (sustituye a ALTA ANUNCIO). Con REFERENCIA; si el piso existe se precarga con los datos actuales de CARTERA INMUEBLES (patrón de formularios GitHub con autollenado). Airtable pasa a ser la fuente del contenido del anuncio (añadir campos: nombre tarjeta, baños, planta, ascensor, exterior/interior, extras, metro, puntos fuertes, etc.; rellenarlos una vez desde los anuncios actuales). Fotos/vídeos: «No cambiar» / «Sustituir todas» / «Añadir». Make: Airtable + Dropbox (…/CARTERA/<DIRECCIÓN>/FOTOS) + email «Alta» o «Modificación» con la orden escrita: `/ficha-web-idealista REF → alta` o `→ modificación`. La skill aplica a Idealista + ficha GitHub + tarjeta IONOS (descripción regenerada con la plantilla única).
   - Excepción (muy rara): quitar/poner una foto suelta o cambiar el orden → Juan lo hace en Idealista y lanza `/ficha-web-idealista REF → actualizar desde Idealista` (copia de Idealista a ficha y tarjeta). La tarea programada no revisa Idealista.

10. BAJA: tercera opción del mismo formulario «ALTA / MODIFICACIÓN / BAJA ANUNCIO». Make marca el piso en CARTERA INMUEBLES (casilla nueva BAJA, se crea al construir el formulario) y envía email «Baja» con `/ficha-web-idealista REF → baja`. La skill: quita la tarjeta de IONOS y el piso del mapa (PISOS, FICHAS, LIMPIA, VIDEOS/GIRAR); la ficha de GitHub pasa a «Este piso ya no está disponible» con enlace a Alquiler; desactiva (no borra) el anuncio de Idealista; desactiva el evento de cal.com. El registro de Airtable NO se borra. Con BAJA marcada, los formularios de reserva no aceptan esa referencia (dh-datos) y /disponibilidad no la devuelve.

Dónde poner el enlace del formulario ALTA / MODIFICACIÓN / BAJA ANUNCIO: «Our App» (app JotForm de la agencia) y PANEL POR REFERENCIA → pestaña Formularios → parte AGENCIA (con la referencia ya puesta). NO en Panel de Control ni Cuadro de Mando. Después: actualizar manuales (doc, .md, PDF) y PERSONALIZACIONES.md.

## Hecho (20/12/2026 00:15)
- Campos nuevos en CARTERA INMUEBLES: BAJA fldxh1NqaH2AtUhUr, NOMBRE TARJETA fldXSJSVWVRz1H1nS, BAÑOS fldgloMlDvRKD12O4, METROS CUADRADOS fldfNnrtyLXf6v1xO, PLANTA flddlnqEWXxPAGgwS, ASCENSOR fldEIEyxUY3iZ7aqG, EXTERIOR / INTERIOR fldBLeThwmCS3ux7o, EXTRAS fld8HdCZhDaTxMFwm, METRO / ZONA fldheitgbDxUZwlBt, PUNTOS FUERTES fld59NmYSN67xCcwT, VÍDEO TIKTOK fldCQUid5q3CVJfIm, CARPETA FOTOS fldEy7WWS1bsKHlGA (+ CAMBIO WEB-IDEALISTA fldV6obB6sdq42Rz7).
- Formulario JotForm «ALTA / MODIFICACIÓN / BAJA ANUNCIO» 263526692147060 (falta revisar lógica condicional, versión GitHub con autorrelleno y regla nueva en dh-datos).
- Skill /FICHA-WEB-IDEALISTA nueva guardada en PROMPTS CLAUDE (recqk5yi1FO2eVo27) el 20/12/2026 00:30, aprobada por Juan; copia de la anterior en herramientas/backup/.
- dh-datos versión 2bb23d5a (con permiso de Juan): regla ANUNCIO (campos del anuncio, sin datos personales) y /disponibilidad excluye pisos con BAJA.
- Tarea programada «Fichas web · Idealista (diaria · Chrome)» trig_01D4hwecEUvaWxNHQv1uTwjD, todos los días 7:07 Madrid, en el ordenador de Juan, aprobación automática; resumen por email (Make 10369757) solo si hay algo.
- Pendiente: versión GitHub del formulario con autorrelleno (regla ANUNCIO), escenario de Make, enlaces en OUR (our.html, generada desde herramientas/whatsapp/enlaces.py) y PANEL POR REFERENCIA, rellenar campos nuevos de los pisos actuales, bloquear reservas de pisos con BAJA en DATOS RESERVA / PAGO RESERVA, manuales y PERSONALIZACIONES.
- Tarea CM · SISTEMAS-AIRTABLE (7:54): recordatorio cambiado a «🏠 Fichas pisos: las hace la tarea diaria de las 7:07…» (20/12/2026).

## Construido (20/12/2026)
- Escenario Make **18.JF-AT. ALTA / MODIFICACIÓN / BAJA ANUNCIO → CARTERA INMUEBLES, fotos a Dropbox, PENDIENTE WEB y email a Juan** (id 10376712), webhook JotForm 4600787, «Immediately as data arrives». Rutas: datos del anuncio (si no es BAJA) · BAJA ✓ · ALTA con fecha → Fecha CHECK OUT = fecha − 2 y CONFIRMACION FECHA SALIDA = SI · fotos y vídeos a Dropbox /ALQUILERES/CARTERA/<CARPETA>/FOTOS · fila PENDIENTE WEB (ORIGEN = acción) + email a info@ «REF ACCIÓN ANUNCIO» con la orden · aviso si la referencia no existe. Probado con TEST1 (fila de prueba borrada).
- Enlaces: Our App (FORMULARIOS) y PANEL POR REFERENCIA → Formularios → Agencia → «Fichas y anuncio».
- dh-datos 280704e3: DATOS_RESERVA y PAGO_RESERVA no encuentran pisos con BAJA (probado con TEST1).
- Campos del anuncio de los pisos antiguos: NO se rellenan de golpe. Regla en la skill: en alta/modificación, si un campo está vacío en CARTERA se saca del anuncio actual de Idealista y se guarda; un campo vacío nunca borra nada de Idealista, ficha ni tarjeta (Juan: «ok», 20/12/2026).
