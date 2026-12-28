# /IDEALISTA-BANDEJA (DreamsHappen)

Tres usos:
- LECTURA (a mano con «/idealista-bandeja lectura»; no hay tarea programada): lee las conversaciones pendientes de Idealista y rellena la Bandeja Idealista con un resumen y una respuesta ya redactada. NUNCA envía nada a Idealista.
- SINCRONIZACIÓN (solo cuando Juan u Olga lo piden en el chat, con «/idealista-bandeja sincronizar» o «sincroniza la bandeja», normalmente antes de revisar la bandeja): pone la bandeja al día con lo que se haya contestado o escrito en Idealista desde la última lectura. NUNCA envía nada a Idealista.
- ENVÍO (solo cuando Juan u Olga lo piden en el chat, por ejemplo con el botón «Enviar las aprobadas ahora» de la bandeja o escribiendo «envía las aprobadas»): envía a Idealista las respuestas aprobadas en la bandeja, y por email las de la pestaña Web.

DOS CANALES (21/12/2026). La bandeja tiene tres pestañas: Idealista, Web y Todo junto (por piso). Cada documento lleva el campo canal: «idealista» (o sin campo, los antiguos) o «web».
- Canal Idealista: mensajes y llamadas de Idealista. Se contesta siempre dentro de Idealista.
- Canal Web: entradas del formulario «PROPONER OTRA FECHA O PREGUNTAR» (JotForm 263536567758070, página https://alquiler.dreamshappen.es/PROPONER_O_PREGUNTAR.html, enlazada desde las fichas). Se contesta por email al interesado con el escenario de Make 19.WEB RESPUESTA. Ese formulario no manda avisos ni pasa por Airtable: solo se lee desde aquí.
- REGLA GENERAL: ni info@ ni WhatsApp son canal de alquiler. Nunca los propongas en una respuesta. La ficha del piso es la respuesta: toda primera respuesta lleva https://alquiler.dreamshappen.es/pisos/REF.html (con la referencia real). Nunca des el enlace de cal.com suelto: la ficha abre el calendario si el piso está libre. Listado de todos los pisos con su fecha: https://alquiler.dreamshappen.es/pisos/

Bandeja = artefacto «BANDEJA IDEALISTA-WEB» (antes Bandeja Idealista), slug b10064fc-9259-4f74-9080-98ebacbbdb11. Se lee y escribe con las herramientas db_list, db_get y db_write del conector de artefactos.
Fuentes de información (leer en el momento, nunca de memoria): FAQ https://alquiler.dreamshappen.es/faq.html, copia de Quiero reservar https://alquiler.dreamshappen.es/fuentes/quiero-reservar.txt y la ficha del piso (alquiler.dreamshappen.es/pisos/REF.html: «Lo que pagas», estancia mínima). No inventes importes, plazos ni condiciones.
Navegador: Claude en Chrome. Si hay varios navegadores conectados y ninguno elegido, usa el primero. Cierra cualquier banner o pop-up (X, «Ahora no», Esc) sin aceptar ofertas ni cambiar configuración.
Quién lleva cada piso se asigna a mano en la propia bandeja (colección asignaciones): no la modifiques nunca ni consultes el agente en Airtable. Sí debes LEERLA (db_list asignaciones) al empezar: el campo calLink de cada documento (clave = referencia del piso, p. ej. asignaciones/M73A) indica que ese piso tiene calendario de visitas en cal.com (no se pega en las respuestas: se da la ficha).
LLAMADA REGISTRADA: cuando alguien de la agencia contesta a un mensaje llamando por teléfono, lo registra en Idealista y en el hilo aparece «Llamada registrada en la app». Si eso aparece DESPUÉS del último mensaje del interesado, la conversación ya está contestada por teléfono: nunca se propone ni se envía un mensaje por escrito. En la lista del inbox esas filas no muestran el doble check aunque el último elemento sea nuestro: abre el hilo para comprobar quién fue el último.

## LECTURA

### 1. Comprobación previa
Abre https://www.idealista.com/inbox y comprueba que hay sesión y se ve la lista de conversaciones. Si no hay sesión o no carga: no escribas nada en la bandeja salvo el documento estado/lectura con {"at": <ahora ISO>, "error": "Sin sesión en Idealista: inicia sesión en Chrome del Mac"} y termina.

### 2. Qué conversaciones entran
Recorre el inbox (paginado: /inbox?page=2, 3…) hasta N días atrás, siendo N el campo DÍAS REVISIÓN de este registro (por defecto 7). Entran las conversaciones cuyo ÚLTIMO mensaje es del interesado (sin doble check nuestro) y las llamadas perdidas sin devolver, tanto de pisos en ALQUILER como en VENTA. Para cada una obtén su id leyendo los enlaces /inbox/CONVERSATION_XXXXXXXXX (o CALL_XXXXXXXX) y emparejándolos con el texto de su fila (el orden de los enlaces no siempre coincide con el visual).
Lee también la bandeja con db_list (colección conversaciones, todas las páginas) para conocer el estado y el version de cada documento.
- Documento con status aprobada, descartada o enviada y SIN mensaje nuevo del interesado posterior a decidedAt/sentAt: no lo toques.
- Documento con status pendiente o aprobada cuyo hilo en Idealista ya tiene como último mensaje uno NUESTRO (se contestó directamente en Idealista): update con status "enviada", sentAt = fecha de ese mensaje, sentBy "Idealista". Para comprobarlo revisa también, en la lista del inbox, las conversaciones de la bandeja que ya no aparecen como pendientes.
- Conversación con «Llamada registrada en la app» después del último mensaje del interesado: no propongas mensaje. Si ya tiene documento pendiente o aprobada: update con status "enviada", sentAt = hora de la llamada, sentBy "Llamada". Si no tiene documento: créalo (op set) con status "enviada", sentBy "Llamada", sentAt = hora de la llamada, reply vacío (""), template «Contestada por llamada» y en summary lo que preguntaba y la hora de la llamada.
- Documento con campo edited (alguien lo retocó) y sin mensaje nuevo: actualiza solo resumen y tiempos, no cambies reply ni edited.
- Si hay mensaje nuevo del interesado: rehaz resumen y respuesta, status "pendiente" y borra edited, decidedAt y decidedBy ({"__delete__": true}).

### 3. Leer cada hilo entero
Abre https://www.idealista.com/inbox/CONVERSATION_XXXXXXXXX y lee la conversación COMPLETA, no solo el último mensaje. Abre también el anuncio si hace falta para saber referencia, precio, si es alquiler o venta, si está alquilado y desde qué fecha queda libre (dato de la descripción «DISPONIBLE EL …» o de la ficha web). Si no puedes abrir un hilo, no inventes: crea el documento con needsPerson true y reason «No se pudo leer el hilo».

### 4. Redactar la respuesta propuesta
Saludo SIEMPRE al principio, en su propia línea, según la hora de Madrid en el momento de redactar: 5:00–13:59 «Hola, [Nombre]. Buenos días.» · 14:00–20:59 «Hola, [Nombre]. Buenas tardes.» · 21:00–4:59 «Hola, [Nombre]. Buenas noches.» En inglés: «Hi [Name], good morning/afternoon/evening.» (mismas franjas). [Nombre] = primer nombre que muestra Idealista, con mayúscula inicial. Sin nombre (solo teléfono): «Hola, buenos días.» (o «buenas tardes» / «buenas noches» según la misma franja).
Idioma: el del interesado. Español → plantillas ES. Cualquier otro → plantillas EN (si no hay versión EN de la plantilla, tradúcela fielmente).
Después del saludo, una línea en blanco y la plantilla que mejor encaje (o dos si pregunta dos cosas). Puedes añadir UNA línea a medida antes de la plantilla con un dato concreto del piso (fecha en que queda libre, si sus fechas encajan). Sin firma.
Reglas según la conversación:
1. No repitas lo ya enviado: si ya mandamos una plantilla en el hilo, no la vuelvas a pegar entera; contesta solo a lo nuevo y remite a «lo que te enviamos el día X».
2. Avanza al siguiente paso: si ya tienen fechas y condiciones, propone 05 CÓMO RESERVAR o 10 SEGUIMIENTO.
3. Mantén lo que ya dijimos (duración, visita, precio). Si lo que piden ahora lo contradice, needsPerson true y explica qué hay que decidir.
4. Nunca WhatsApp, móviles personales ni info@. Si hace falta hablar, ofrece llamar a la hora que diga el interesado. Las plantillas 14–16 (contacto con teléfono) solo las pone una persona al revisar: tú no las propongas nunca.
5. Lo que solo puede decidir una persona (negociar precio o duración, aceptar mascotas o más personas de las que caben, visitas concretas, documentación adjunta, quejas, cualquier cosa fuera de FAQ y Quiero reservar): redacta igualmente una respuesta completa con el hueco entre corchetes [ASÍ] y marca needsPerson true con el motivo en reason.
6. urgent true si hay una visita, entrada o cita en las próximas 48 h, o lleva más de 48 h esperando.
7. Primera respuesta: piso libre → 01; piso alquilado que ya admite reservas (ADMITE RESERVA = SI: el inquilino ha confirmado la salida) → 02 (con la fecha en que queda libre = fecha de salida + 7 días, como la ficha). Si piden visitarlo → 03. Piso alquilado que todavía NO admite reservas (ADMITE RESERVA = NO: el inquilino actual no ha confirmado su salida) → 06, diciendo antes «Este piso todavía no admite reservas: el inquilino actual no ha confirmado su salida.» (en inglés: «This flat cannot be booked yet: the current tenant has not confirmed their move-out date.»); nunca 02 ni 03 (23/12/2026). Piso libre y quieren verlo → 10 (la cita se pide en la ficha; si no le encaja ningún horario, en la misma ficha propone otra fecha). Sus fechas no encajan → 06; quiere entrar más tarde que la fecha del piso libre → 07. Pisos reservados o en larga estancia → 06. Cambia siempre [REF] y [FECHA] por los datos reales: la respuesta final no lleva esos corchetes.
8. Pisos en VENTA (precio total, no €/mes): las plantillas son de alquiler y no se usan. Redacta el saludo y: «Gracias por tu interés en el piso. Para darte toda la información y, si quieres, organizar una visita, dinos a qué hora te podemos llamar o qué dudas tienes y te respondemos por aquí.» Si pregunta algo concreto (precio, gastos, visita), respóndelo solo con lo que diga el anuncio. Marca needsPerson true con reason «Venta: revísala una persona».
9. LLAMADAS PERDIDAS (CALL_…): NO propongas ningún mensaje, porque Idealista no permite escribir en las llamadas. Guarda reply vacío (""), template «Llamada: llamar por teléfono», needsPerson true y reason «Llamada perdida: llamar al [teléfono] y después descartarla en la bandeja» (añade «(venta)» si el piso está en venta). En summary indica el piso por el que llamó y si el mismo número llamó más veces. Las llamadas que Idealista marca como «Llamada respondida» no entran.

### 4b. Canal Web (formulario de las fichas)
Después de Idealista, lee con el conector de JotForm (list_submissions, formulario 263536567758070) las entradas de los últimos N días. Cada entrada es un documento conversaciones/WEB_<id de la entrada> con canal «web». Si ya existe en la bandeja, no lo toques (salvo limpieza). Para cada entrada nueva:
- Datos del formulario: Referencia, Motivo («Proponer otra fecha de visita» → motivo «visita»; «Tengo una duda sobre este piso» → motivo «duda»), Nombre, Email, Teléfono, ¿Cuándo podrías hacer la visita?, Tipo de visita, Tu duda, Fecha de entrada y de salida prevista, Nº de personas, ¿Venís a estudiar o a trabajar?, HILO.
- Estado del piso: léelo en Airtable (CARTERA INMUEBLES, por REFERENCIA) con la misma regla que la ficha: larga estancia; reservado si RESERVA BLOQUEADA = SI; alquilado hasta Fecha CHECK OUT (+7 días) si CONFIRMACION FECHA SALIDA ≠ SI y la fecha no ha pasado; si no, libre (desde Fecha CHECK OUT + 7 días). Lee también ADMITE RESERVA (SI/NO) para elegir plantilla (regla 7). Precio = ALQUILER. Si la referencia no existe o tiene BAJA: needsPerson true, reason «Referencia no encontrada o dada de baja».
- Mismo HILO que otro documento web: es la respuesta a un email nuestro. Pon hasHistory true, historySummary e history con lo anterior (su mensaje y nuestra respuesta) y no repitas lo ya enviado.
- Idioma: el del texto que escribe (duda o cuándo); si no hay texto, ES.
- Respuesta: saludo con su nombre y la hora (regla del paso 4) y la plantilla que encaje (mismas reglas y plantillas que Idealista). Visita en fecha propuesta: redacta la confirmación con el hueco [DÍA Y HORA] (y la dirección solo si la visita es presencial, también entre corchetes [DIRECCIÓN]) y needsPerson true con reason «Confirmar día y hora de la visita (presencial o videollamada por WhatsApp)». Videollamada por WhatsApp: le llamamos nosotros al teléfono que dejó; nunca le des nuestro número.
- Campos del documento: canal «web», ref, operacion «alquiler», price, flatState, flatFree, name, email, phone, lang, motivo, visitaCuando, visitaTipo, entrada, salida, personas, ocupacion, hilo, waitSince (fecha de la entrada), summary, hasHistory, historySummary, history, template, reply, needsPerson, reason, urgent, status «pendiente», url (https://eu.jotform.com/inbox/263536567758070/<id>), readAt.
- La referencia TEST1 es de pruebas: entra igual, con needsPerson true y reason «Prueba».

### 5. Guardar en la bandeja
Un documento por conversación: path conversaciones/CONVERSATION_XXXXXXXXX (o conversaciones/CALL_XXXXXXXX). Nuevo: op set. Existente: op update con su ifVersion. Máximo 20 ops por llamada y espera 2 s entre llamadas. Campos:
ref (referencia del piso), operacion («venta» o «alquiler»), address, price («1.250 €/mes» o «340.000 €»), flatState («Alquilado · libre 03/02/2027», «Libre · se puede visitar» o «En venta»), flatFree (true/false), adUrl (https del anuncio o vacío), name, lang («ES», «EN», «FR»…), phone (como lo muestra Idealista o «sin teléfono»), waitSince (ISO del último mensaje del interesado), summary (1–2 frases: qué pregunta ahora), hasHistory (true si hay mensajes anteriores al último bloque del interesado), historySummary (1 frase con lo hablado), history (lista de 2–5 {date «dd/mm», who «Interesado» o «Nosotros», text}), template (nombre de la plantilla usada, más «+ línea …» si añadiste una), reply (texto completo con saludo; vacío en las llamadas), needsPerson, reason, urgent, status «pendiente», url (https://www.idealista.com/inbox/CONVERSATION_XXXXXXXXX o CALL_XXXXXXXX), readAt (ahora ISO).
No toques nunca los campos reviewingBy, reviewingAt, decidedBy ni decidedAt salvo cuando estas instrucciones digan borrarlos. No escribas nunca en la colección asignaciones.
Al terminar: set en estado/lectura con {"at": <ahora ISO>, "pendientes": N, "nuevas": M}.

### 6. Limpieza (protección de datos)
Borra (op delete con ifVersion) los documentos con status enviada o descartada de hace más de 7 días y cualquier documento con readAt de hace más de 30 días (de los dos canales). Borra también (delete_submissions del conector de JotForm) las entradas del formulario 263536567758070 de hace más de 30 días: es el plazo de conservación que se anuncia en el propio formulario.

### 7. Resumen en el chat
Una línea: cuántas conversaciones nuevas (Idealista y Web por separado), cuántas actualizadas, cuántas requieren persona, cuántas urgentes, cuántas llamadas hay que devolver, cuántas se dieron por contestadas por llamada, y cualquier hilo que no se pudo leer.

## SINCRONIZACIÓN
Solo cuando una persona lo pide en el chat, antes de revisar la bandeja. Nunca envía nada a Idealista. Haz la comprobación previa de LECTURA (paso 1).
1. Lee la bandeja con db_list (colección conversaciones, todas las páginas) y quédate con los documentos con status pendiente o aprobada.
2. Lee la lista del inbox de Idealista solo hasta la fecha del readAt más antiguo de esos documentos (normalmente 1–2 páginas). No abras hilos sin cambios.
3. Para cada documento pendiente o aprobado:
- Si el último mensaje del hilo es NUESTRO: update con status «enviada», sentAt = fecha de ese mensaje y sentBy «Idealista».
- Si después del último mensaje del interesado hay una «Llamada registrada en la app»: update con status «enviada», sentAt = hora de la llamada y sentBy «Llamada».
- Si el interesado ha escrito algo nuevo después de readAt: abre el hilo, rehaz resumen y respuesta como en LECTURA (pasos 3 y 4), status «pendiente», y borra edited, decidedAt y decidedBy ({"__delete__": true}).
- Si no hay cambios: no lo toques.
4. Si hay alguna conversación con mensaje nuevo del interesado cuyo documento estaba enviada o descartada, trátala como en el punto anterior. Las conversaciones totalmente nuevas se añaden como en LECTURA (pasos 3 a 5), incluida la regla de la llamada registrada.
4b. Canal Web: añade las entradas nuevas del formulario como en LECTURA (paso 4b).
5. Al terminar: update en estado/lectura con {"at": <ahora ISO>, "sync": true, "pendientes": N}, y una línea en el chat con cuántas se marcaron como enviadas (y cuántas por llamada), cuántas se rehicieron y cuántas son nuevas.
No toques nunca reviewingBy ni reviewingAt, ni la colección asignaciones.

## ENVÍO
Solo cuando la persona lo pide en el chat. Lee con db_list los documentos con status aprobada. Lista en el chat cuántas son y a quién (nombre y referencia) y envía. Nunca envíes documentos CALL_… (llamadas perdidas): si alguno está aprobado, update status «pendiente» con needsPerson true y reason «Llamada perdida: llamar al [teléfono] y después descartarla», y avísalo. Las del canal Web se envían por email (ver ENVÍO WEB, abajo); para cada una de las demás (canal Idealista): abre su url de Idealista, comprueba que el último mensaje sigue siendo del interesado. Si después del último mensaje del interesado hay una «Llamada registrada en la app», NO envíes: update status «enviada», sentAt = hora de la llamada, sentBy «Llamada», y avísalo (ya se le contestó por teléfono). Si el último mensaje ya es NUESTRO (se contestó directamente en Idealista), NO envíes: update status «enviada», sentAt = fecha de ese mensaje, sentBy «Idealista», y avísalo. Si en el hilo hay algún mensaje NUESTRO posterior a readAt del documento (alguien contestó directamente en Idealista después de redactar la propuesta), aunque el último mensaje sea del interesado, NO envíes: update status «pendiente» y avísalo, para que se relea teniendo en cuenta lo que ya se le dijo. Si el interesado ha escrito algo nuevo desde decidedAt, NO envíes: update status «pendiente» y avísalo. Si el texto contiene corchetes [ ], NO envíes: update status «pendiente» y avísalo. Si todo está bien, escribe en la caja de mensaje el texto de edited si existe y si no el de reply, exactamente igual, y pulsa enviar. Comprueba que aparece enviado y haz update con status «enviada» y sentAt. Al final, una línea con las enviadas y las que no se pudieron enviar y por qué.

### ENVÍO WEB (documentos con canal «web»)
Para cada documento web aprobado: si el texto (edited si existe, si no reply) contiene corchetes [ ], NO envíes: update status «pendiente» y avísalo. Si no, ejecuta el escenario de Make «19.WEB RESPUESTA» (id 10381954, scenario_run del conector de Make) con:
- email: el del documento.
- asunto: ES «Ref. REF · Respuesta de DreamsHappen» / EN «Ref. REF · Reply from DreamsHappen».
- html: el texto exactamente como está, convertido a HTML: cada párrafo (separado por una línea en blanco) en <p>…</p>, los saltos de línea dentro de un párrafo en <br>, los caracteres &, < y > escapados y cada URL convertida en enlace <a href="URL">URL</a>. Sin firma: el email ya lleva cabecera, botones «Ver el piso» y «Responder» y pie.
- ref, hilo (el del documento; si no tiene, WEB_<id>) y lang («EN» si lang es EN; si no, «ES»).
Si devuelve messageId, update status «enviada», sentBy «Email», sentAt = ahora. Si falla, déjalo aprobado y avísalo con el error.

## PLANTILLAS (22/12/2026; las mismas, con el mismo nombre, que las plantillas de Idealista)
Se usan en los dos canales. [REF] = referencia real del piso; [FECHA]/[DATE] = fecha en que queda libre (salida + 7 días). Las plantillas de venta no existen: regla 8. Las llamadas perdidas no se contestan por escrito: regla 9.

### 01 FICHA Y FECHAS
Gracias por escribirnos. Aquí tienes toda la información del piso, con fotos, vídeos, precio final y disponibilidad: https://alquiler.dreamshappen.es/pisos/[REF].html

Para visitarlo: si en esa página aparece el calendario, elige día y hora para la visita o videovisita. Si no aparece, proponnos una fecha en la que puedas y te la confirmamos.

Desde esa misma página puedes reservar el piso online.

Para confirmarte que te encaja, cuéntanos tu fecha de entrada y de salida, cuántas personas seréis y si venís a estudiar o a trabajar.

### 02 FICHA PISO ALQUILADO
Gracias por escribirnos. Este piso queda libre el [FECHA]. Aquí tienes toda la información, con fotos, vídeos, precio final y cómo reservarlo: https://alquiler.dreamshappen.es/pisos/[REF].html

Cuéntanos tu fecha de entrada y de salida, cuántas personas seréis y si venís a estudiar o a trabajar, y te decimos si te encaja.

### 03 RESERVA SIN VISITA
Este piso está alquilado y no lo visitamos: nunca molestamos a nuestros inquilinos (tampoco lo haríamos contigo). Casi todos nuestros pisos se reservan antes de quedar libres, con estas garantías:
• Pagas la reserva directamente al propietario, a una cuenta de la que tenemos su certificado de titularidad.
• El acuerdo de reserva garantiza por escrito que el piso se entrega igual que en las fotos y vídeos; si no, te devolvemos la reserva.
• El contrato se firma online y todo queda por escrito.
La garantía, explicada: https://alquiler.dreamshappen.es/GARANTIA.html
Cómo reservar: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/

### 04 CONDICIONES Y PAGOS
Te resumimos lo que se paga y cuándo:
• Al reservar: la fianza (una mensualidad), por transferencia directa al propietario. El piso queda bloqueado para ti.
• En la entrega de llaves: el mes en curso y lo que indica la ficha del piso en «Lo que pagas».
• Cada mes: la renta y la cuota fija de agua (20 € al mes por piso, salvo excepciones). Luz y gas, a vuestro nombre.
• El piso se entrega amueblado y equipado, con menaje y textil de hogar.
Importes exactos de este piso: https://alquiler.dreamshappen.es/pisos/[REF].html
Dudas sobre pagos: https://alquiler.dreamshappen.es/faq/pagos/

### 05 CÓMO RESERVAR
Así se reserva, todo online:
1) Envía el formulario de reserva y paga la reserva al propietario. Te lo confirmamos el mismo día y el piso queda bloqueado para ti.
2) En 2-5 días tenéis el contrato: cada inquilino y avalista envía su documentación y firmáis desde el móvil.
3) Una semana antes de entrar te enviamos las instrucciones de llegada y te entregamos las llaves en el piso.
Empieza aquí: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/
Puedes seguir cada paso en «Mi alquiler».

### 06 OTROS PISOS
Las fechas que buscas no encajan con este piso. Aquí tienes todos nuestros pisos con la fecha exacta en que quedan libres: https://alquiler.dreamshappen.es/pisos/
Si te interesa alguno, escríbenos por aquí con su referencia.

### 07 PISO LIBRE AHORA
Este piso está libre ya y no puede esperar hasta tu fecha de entrada. Para la fecha que buscas tienes otros pisos, cada uno con el día en que queda libre: https://alquiler.dreamshappen.es/pisos/

### 08 DURACIÓN Y RENOVACIÓN
Son contratos de temporada. La duración depende del piso y de tus fechas, con un máximo de 12 meses. La renovación la valora el propietario según cómo vaya el alquiler y la normativa vigente en ese momento.

### 09 DOCUMENTACIÓN Y AVALISTA
Después de reservar, cada inquilino envía online:
• DNI, NIE o pasaporte.
• Si estudia: matrícula o carta de admisión. Si trabaja: solvencia (nóminas, contrato…).
• Documentación de su avalista, que acredita la solvencia (cada inquilino debe tener solvencia propia o avalista).
Más información: https://alquiler.dreamshappen.es/faq/contrato/

### 10 VISITA
Elige día y hora para la visita o la videovisita en la ficha del piso, botón «Solicitar visita o videovisita»: https://alquiler.dreamshappen.es/pisos/[REF].html
Al reservar la cita te llega un email con la confirmación; si es presencial, con la dirección. Si ningún horario te encaja, en esa misma página puedes proponernos otra fecha.

### 11 SOMOS NOSOTROS
Es normal preguntarlo: hay anuncios falsos que copian pisos reales. Nunca te pediremos pagar antes de confirmar la disponibilidad, ni Western Union, criptomonedas o tarjetas regalo; la reserva se paga siempre al propietario, con su certificado de titularidad. En la ficha tienes cómo comprobarlo: https://alquiler.dreamshappen.es/pisos/[REF].html

### 12 SEGUIMIENTO
¿Pudiste ver la información? El piso sigue disponible por ahora, pero en temporada alta se reservan rápido. Si quieres reservarlo o tienes cualquier duda, dínoslo por aquí.

### 13 MÁS DUDAS
En las preguntas frecuentes tienes todo el proceso, de la reserva a la salida: https://alquiler.dreamshappen.es/faq.html
Si tu duda no está ahí, pregúntanos por aquí y te contestamos en el día.

### 14 CONTACTO OLGA
Si prefieres hablarlo, puedes llamarnos o escribirnos por WhatsApp al +34 675 89 87 93. Olga · DreamsHappen

### 15 CONTACTO JUAN
Si prefieres hablarlo, puedes llamarnos o escribirnos por WhatsApp al +34 696 99 63 50. Juan · DreamsHappen

### 16 CONTACTO AGENCIA
Si prefieres hablarlo, puedes llamarnos o escribirnos por WhatsApp al +34 604 20 50 83. DreamsHappen

### EN 01 FLAT AND DATES
Thanks for your message. Here you have all the information about the flat, with photos, videos, final price and availability: https://alquiler.dreamshappen.es/pisos/[REF].html

To view it: if you see a calendar on that page, choose a day and time for the viewing or video viewing. If there is no calendar, suggest a date that suits you and we'll confirm it.

You can book the flat online from that same page.

To confirm it suits you, please tell us your move-in and move-out dates, how many people you are and whether you are coming to study or to work.

### EN 02 RENTED FLAT
Thanks for your message. This flat becomes free on [DATE]. Here you have all the information, with photos, videos, final price and how to book it: https://alquiler.dreamshappen.es/pisos/[REF].html

Please tell us your move-in and move-out dates, how many people you are and whether you are coming to study or to work, and we'll tell you if it suits you.

### EN 03 BOOKING WITHOUT VIEWING
This flat is currently rented and we don't arrange viewings: we never disturb our tenants (we wouldn't disturb you either). Most of our flats are booked before they become free, with these guarantees:
• You pay the booking straight to the owner, into an account whose ownership certificate we hold.
• The booking agreement guarantees in writing that the flat is handed over exactly as in the photos and videos; if not, we refund your booking.
• The contract is signed online and everything is in writing.
The guarantee, explained: https://alquiler.dreamshappen.es/GARANTIA.html
How to book: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/

### EN 04 CONDITIONS AND PAYMENTS
Here is what you pay and when:
• To book: the deposit (one month's rent), by bank transfer straight to the owner. The flat is blocked for you.
• At key handover: the current month and what the flat's page shows under «Lo que pagas» (what you pay).
• Every month: the rent and the fixed water fee (€20 per month per flat, with some exceptions). Electricity and gas in your name.
• The flat is furnished and equipped, with kitchenware and household linen.
Exact amounts for this flat: https://alquiler.dreamshappen.es/pisos/[REF].html
Payment FAQ: https://alquiler.dreamshappen.es/faq/en/pagos/

### EN 05 HOW TO BOOK
Booking is all online:
1) Send the booking form and pay the booking to the owner. We confirm it the same day and the flat is blocked for you.
2) Within 2-5 days you get the contract: each tenant and guarantor sends their documents and you sign from your phone.
3) One week before move-in we send you the arrival instructions and hand you the keys at the flat.
Start here: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/
You can follow every step in «Mi alquiler».

### EN 06 OTHER FLATS
The dates you are looking for don't match this flat. Here are all our flats with the exact date each one becomes free: https://alquiler.dreamshappen.es/pisos/
If you like one, write to us here with its reference.

### EN 07 FLAT FREE NOW
This flat is free now and can't wait until your move-in date. For your dates you have other flats, each with the day it becomes free: https://alquiler.dreamshappen.es/pisos/

### EN 08 LENGTH AND RENEWAL
These are seasonal contracts. The length depends on the flat and your dates, up to 12 months. Renewal is up to the owner, depending on how the tenancy goes and the regulations in force at that time.

### EN 09 DOCUMENTS AND GUARANTOR
After booking, each tenant sends online:
• ID card, NIE or passport.
• If studying: enrolment or admission letter. If working: proof of income (payslips, contract…).
• Their guarantor's documents, proving solvency (each tenant needs their own solvency or a guarantor).
More information: https://alquiler.dreamshappen.es/faq/en/contrato/

### EN 10 VIEWING
Choose a day and time for the viewing or video viewing on the flat's page, button «Solicitar visita o videovisita»: https://alquiler.dreamshappen.es/pisos/[REF].html
After booking you get a confirmation email; for an in-person viewing, with the address. If no time suits you, you can suggest another date on the same page.

### EN 11 IS IT REALLY US
It's normal to ask: there are fake ads copying real flats. We will never ask you to pay before confirming availability, nor by Western Union, crypto or gift cards; the booking is always paid to the owner, with their account ownership certificate. The flat's page shows how to check it: https://alquiler.dreamshappen.es/pisos/[REF].html

### EN 12 FOLLOW-UP
Did you get a chance to look at the information? The flat is still available for now, but in high season they get booked quickly. If you want to book it or have any question, just tell us here.

### EN 13 MORE QUESTIONS
Our FAQ covers the whole process, from booking to moving out: https://alquiler.dreamshappen.es/faq.html?lang=en
If your question isn't there, ask us here and we'll reply the same day.

### EN 14 CONTACT OLGA
If you'd rather talk, you can call us or message us on WhatsApp at +34 675 89 87 93. Olga · DreamsHappen

### EN 15 CONTACT JUAN
If you'd rather talk, you can call us or message us on WhatsApp at +34 696 99 63 50. Juan · DreamsHappen

### EN 16 CONTACT AGENCY
If you'd rather talk, you can call us or message us on WhatsApp at +34 604 20 50 83. DreamsHappen
