# /IDEALISTA-BANDEJA (DreamsHappen)

Tres usos:
- LECTURA (tarea programada de las 5:42, o a mano con «/idealista-bandeja lectura»): lee las conversaciones pendientes de Idealista y rellena la Bandeja Idealista con un resumen y una respuesta ya redactada. NUNCA envía nada a Idealista.
- SINCRONIZACIÓN (solo cuando Juan u Olga lo piden en el chat, con «/idealista-bandeja sincronizar» o «sincroniza la bandeja», normalmente antes de revisar la bandeja): pone la bandeja al día con lo que se haya contestado o escrito en Idealista desde la última lectura. NUNCA envía nada a Idealista.
- ENVÍO (solo cuando Juan u Olga lo piden en el chat, por ejemplo con el botón «Enviar las aprobadas ahora» de la bandeja o escribiendo «envía las aprobadas»): envía a Idealista las respuestas aprobadas en la bandeja.

Bandeja = artefacto «Bandeja Idealista DreamsHappen», slug b10064fc-9259-4f74-9080-98ebacbbdb11. Se lee y escribe con las herramientas db_list, db_get y db_write del conector de artefactos.
Fuentes de información (leer en el momento, nunca de memoria): FAQ https://alquiler.dreamshappen.es/faq.html y copia de Quiero reservar https://alquiler.dreamshappen.es/fuentes/quiero-reservar.txt. No inventes importes, plazos ni condiciones.
Navegador: Claude en Chrome. Si hay varios navegadores conectados y ninguno elegido, usa el primero. Cierra cualquier banner o pop-up (X, «Ahora no», Esc) sin aceptar ofertas ni cambiar configuración.
Quién lleva cada piso se asigna a mano en la propia bandeja (colección asignaciones): no la modifiques nunca ni consultes el agente en Airtable. Sí debes LEERLA (db_list asignaciones) al empezar: el campo calLink de cada documento (clave = referencia del piso, p. ej. asignaciones/M73A) es el enlace de Cal.com para reservar visita a ese piso.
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
4. Nunca WhatsApp ni móviles personales. Si hace falta hablar, ofrece llamar a la hora que diga el interesado.
5. Lo que solo puede decidir una persona (negociar precio o duración, aceptar mascotas o más personas de las que caben, visitas concretas, documentación adjunta, quejas, cualquier cosa fuera de FAQ y Quiero reservar): redacta igualmente una respuesta completa con el hueco entre corchetes [ASÍ] y marca needsPerson true con el motivo en reason.
6. urgent true si hay una visita, entrada o cita en las próximas 48 h, o lleva más de 48 h esperando.
7. Piso ocupado y piden visitarlo → 03. Piso libre y quieren verlo → 04: si el piso tiene calLink en asignaciones usa la versión A (con el enlace, sin corchetes, no hace falta persona); si no lo tiene, la versión B. Fechas imposibles → 06.
8. Pisos en VENTA (precio total, no €/mes): las plantillas son de alquiler y no se usan. Redacta el saludo y: «Gracias por tu interés en el piso. Para darte toda la información y, si quieres, organizar una visita, dinos a qué hora te podemos llamar o qué dudas tienes y te respondemos por aquí.» Si pregunta algo concreto (precio, gastos, visita), respóndelo solo con lo que diga el anuncio. Marca needsPerson true con reason «Venta: revísala una persona».
9. LLAMADAS PERDIDAS (CALL_…): NO propongas ningún mensaje, porque Idealista no permite escribir en las llamadas. Guarda reply vacío (""), template «Llamada: llamar por teléfono», needsPerson true y reason «Llamada perdida: llamar al [teléfono] y después descartarla en la bandeja» (añade «(venta)» si el piso está en venta). En summary indica el piso por el que llamó y si el mismo número llamó más veces. Las llamadas que Idealista marca como «Llamada respondida» no entran.

### 5. Guardar en la bandeja
Un documento por conversación: path conversaciones/CONVERSATION_XXXXXXXXX (o conversaciones/CALL_XXXXXXXX). Nuevo: op set. Existente: op update con su ifVersion. Máximo 20 ops por llamada y espera 2 s entre llamadas. Campos:
ref (referencia del piso), operacion («venta» o «alquiler»), address, price («1.250 €/mes» o «340.000 €»), flatState («Alquilado · libre 03/02/2027», «Libre · se puede visitar» o «En venta»), flatFree (true/false), adUrl (https del anuncio o vacío), name, lang («ES», «EN», «FR»…), phone (como lo muestra Idealista o «sin teléfono»), waitSince (ISO del último mensaje del interesado), summary (1–2 frases: qué pregunta ahora), hasHistory (true si hay mensajes anteriores al último bloque del interesado), historySummary (1 frase con lo hablado), history (lista de 2–5 {date «dd/mm», who «Interesado» o «Nosotros», text}), template (nombre de la plantilla usada, más «+ línea …» si añadiste una), reply (texto completo con saludo; vacío en las llamadas), needsPerson, reason, urgent, status «pendiente», url (https://www.idealista.com/inbox/CONVERSATION_XXXXXXXXX o CALL_XXXXXXXX), readAt (ahora ISO).
No toques nunca los campos reviewingBy, reviewingAt, decidedBy ni decidedAt salvo cuando estas instrucciones digan borrarlos. No escribas nunca en la colección asignaciones.
Al terminar: set en estado/lectura con {"at": <ahora ISO>, "pendientes": N, "nuevas": M}.

### 6. Limpieza (protección de datos)
Borra (op delete con ifVersion) los documentos con status enviada o descartada de hace más de 7 días y cualquier documento con readAt de hace más de 30 días.

### 7. Resumen en el chat
Una línea: cuántas conversaciones nuevas, cuántas actualizadas, cuántas requieren persona, cuántas urgentes, cuántas llamadas hay que devolver, cuántas se dieron por contestadas por llamada, y cualquier hilo que no se pudo leer.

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
5. Al terminar: update en estado/lectura con {"at": <ahora ISO>, "sync": true, "pendientes": N}, y una línea en el chat con cuántas se marcaron como enviadas (y cuántas por llamada), cuántas se rehicieron y cuántas son nuevas.
No toques nunca reviewingBy ni reviewingAt, ni la colección asignaciones.

## ENVÍO
Solo cuando la persona lo pide en el chat. Lee con db_list los documentos con status aprobada. Lista en el chat cuántas son y a quién (nombre y referencia) y envía. Nunca envíes documentos CALL_… (llamadas perdidas): si alguno está aprobado, update status «pendiente» con needsPerson true y reason «Llamada perdida: llamar al [teléfono] y después descartarla», y avísalo. Para cada una de las demás: abre su url de Idealista, comprueba que el último mensaje sigue siendo del interesado. Si después del último mensaje del interesado hay una «Llamada registrada en la app», NO envíes: update status «enviada», sentAt = hora de la llamada, sentBy «Llamada», y avísalo (ya se le contestó por teléfono). Si el último mensaje ya es NUESTRO (se contestó directamente en Idealista), NO envíes: update status «enviada», sentAt = fecha de ese mensaje, sentBy «Idealista», y avísalo. Si en el hilo hay algún mensaje NUESTRO posterior a readAt del documento (alguien contestó directamente en Idealista después de redactar la propuesta), aunque el último mensaje sea del interesado, NO envíes: update status «pendiente» y avísalo, para que se relea teniendo en cuenta lo que ya se le dijo. Si el interesado ha escrito algo nuevo desde decidedAt, NO envíes: update status «pendiente» y avísalo. Si el texto contiene corchetes [ ], NO envíes: update status «pendiente» y avísalo. Si todo está bien, escribe en la caja de mensaje el texto de edited si existe y si no el de reply, exactamente igual, y pulsa enviar. Comprueba que aparece enviado y haz update con status «enviada» y sentAt. Al final, una línea con las enviadas y las que no se pudieron enviar y por qué.

## PLANTILLAS DE ALQUILER (base; los textos entre corchetes los decide una persona)

01 FECHAS Y DATOS
Gracias por escribirnos. Para decirte si este piso te encaja, cuéntanos:
1) Fecha de entrada y de salida
2) Cuántas personas seréis
3) Si venís a estudiar o a trabajar (universidad o empresa)
Son contratos de temporada y cada piso tiene su fecha de entrada, que aparece en el anuncio. Si tus fechas no coinciden, en nuestra web tienes todos los pisos con la fecha exacta en que quedan libres: https://www.dreamshappen.es/viviendas-de-alquiler/

02 CONDICIONES Y PAGOS
Te resumo las condiciones:
• Contrato de temporada con el propietario, firmado online.
• Para reservar: una mensualidad de fianza, por transferencia directa al propietario. El piso queda bloqueado para ti y se retira de internet.
• En la entrega de llaves: el mes en curso + honorarios de agencia (una mensualidad).
• Cada mes: la renta + una cuota fija de agua. Luz y gas a vuestro nombre (necesitáis una cuenta con IBAN español).
• Piso amueblado y equipado (menaje, sábanas, toallas y edredones). WiFi opcional (19 €/mes, con instalación).
Todo el proceso, paso a paso: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/
Dudas sobre pagos: https://alquiler.dreamshappen.es/faq/pagos/

03 RESERVA SIN VISITA (GARANTÍAS)
Este piso está alquilado y no lo visitamos: nunca molestamos a nuestros inquilinos (tampoco lo haríamos contigo). Casi todos nuestros pisos se reservan antes de quedar libres, con estas garantías:
• El propietario nos autoriza por escrito a alquilarlo. En el formulario de reserva verás su autorización firmada y el certificado de titularidad de la cuenta donde pagas.
• El acuerdo de reserva garantiza por escrito que el piso se entrega igual que en las fotos y vídeos del anuncio.
• El contrato se firma online y todo queda por escrito.
• Durante la estancia: Easy Rental, seguro de hogar básico para pequeñas incidencias y atención por el Portal MyHome.
Proceso de reserva con garantías: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/

04 VISITA (PISO LIBRE)
Versión A (el piso tiene calLink):
Este piso está libre y se puede visitar. Elige día y hora aquí: [calLink del piso, tal cual]
Las visitas son de 15 minutos; al reservar te llega un email con la confirmación y la dirección, y desde ahí puedes cambiar o cancelar la cita.
Mientras, puedes ver cómo funciona la reserva: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/
(En la versión A sustituye el enlace por el real: la respuesta final no debe llevar corchetes.)
Versión B (sin calLink):
Este piso está libre y se puede visitar. Dinos qué días y franjas te vienen bien y la referencia del piso (aparece en el anuncio), y te confirmamos la cita y la dirección exacta.
Mientras, puedes ver cómo funciona la reserva: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/

05 CÓMO RESERVAR
¡Genial! Así se reserva, todo online:
1) Envía el formulario de reserva con la referencia del piso y paga la fianza al propietario. Te confirmamos el mismo día y el piso queda bloqueado para ti.
2) En 2-5 días tenéis el contrato: cada inquilino y avalista envía su documentación y firmáis online.
3) Una semana antes de entrar te enviamos las instrucciones de llegada y quedamos para entregarte las llaves.
Empieza aquí: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/
Si te surge alguna duda: https://alquiler.dreamshappen.es/faq/reserva/

06 NO ENCAJA EN TUS FECHAS
Las fechas que buscas no encajan con este piso. En nuestra web tienes todos nuestros pisos con la fecha exacta en que quedan disponibles, para que elijas el que mejor te encaje: https://www.dreamshappen.es/viviendas-de-alquiler/
Si te interesa alguno, escríbenos con su referencia y te contamos.

07 DURACIÓN Y RENOVACIÓN
Son contratos de temporada. La duración depende de cada piso y de tus fechas, con un máximo de 12 meses. La posible renovación la valora el propietario según cómo vaya el alquiler y la normativa vigente en ese momento.

08 DOCUMENTACIÓN Y AVALISTA
Para el contrato, cada inquilino envía online, después de reservar:
• DNI o pasaporte.
• Si estudias: matrícula o carta de admisión de la universidad.
• Datos y documentación de su avalista, que acredita la solvencia.
En 2-5 días tenéis el contrato listo para firmar online. Más información: https://alquiler.dreamshappen.es/faq/contrato/

09 LLAMADA PERDIDA
No se usa: las llamadas perdidas no se contestan por escrito (Idealista no lo permite). Ver regla 9: llamar por teléfono y después descartar.

10 SEGUIMIENTO
¿Pudiste ver la información? Por ahora el piso sigue disponible, pero en temporada alta se reservan rápido. Si quieres reservarlo o tienes cualquier duda, dímelo por aquí y te ayudo.

11 CONTACTO
Puedes escribirnos por aquí o a info@dreamshappen.es: respondemos en el día. Si prefieres que te llamemos, dinos a qué hora y a qué número.

EN 01 DATES
Thanks for your message. To check if this flat suits you, please tell us:
1) Move-in and move-out dates
2) How many people
3) Whether you are coming to study or work (university or company)
These are seasonal (temporary) contracts and each flat has its own move-in date, shown in the ad. If your dates don't match, our website lists all our flats with the exact date they become available: https://www.dreamshappen.es/viviendas-de-alquiler/

EN 02 CONDITIONS AND PAYMENTS
Here are the conditions:
• Seasonal contract with the owner, signed online.
• To book: one month's deposit, by bank transfer straight to the owner. The flat is blocked for you and taken off the market.
• At key handover: the current month + agency fee (one month's rent).
• Every month: the rent + a fixed water fee. Electricity and gas in your name (you need an account with a Spanish IBAN).
• Furnished and equipped (kitchenware, sheets, towels, duvets). Optional WiFi (€19/month, installation included).
Step-by-step process: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/
Payment FAQ: https://alquiler.dreamshappen.es/faq/en/pagos/

EN 03 BOOKING WITHOUT VIEWING
This flat is currently rented and we don't arrange viewings: we never disturb our tenants (we wouldn't disturb you either). Most of our flats are booked before they become free, with these guarantees:
• The owner authorises us in writing to rent it. In the booking form you'll see the signed authorisation and the certificate of ownership of the account you pay into.
• The booking agreement guarantees in writing that the flat is handed over exactly as in the ad's photos and videos.
• The contract is signed online and everything is in writing.
• During your stay: Easy Rental, basic home insurance for small incidents and support through the MyHome portal.
Booking with guarantees: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/

EN 04 VIEWING (FREE FLAT, with calLink)
This flat is free and can be viewed. Pick a day and time here: [the flat's calLink, as is]
Viewings last 15 minutes; after booking you'll get an email with the confirmation and the address, where you can also reschedule or cancel.
(Without calLink, translate version B of 04.)

EN 05 HOW TO BOOK
Great! Booking is all online:
1) Send the booking form with the flat's reference and pay the deposit to the owner. We confirm the same day and the flat is blocked for you.
2) Within 2-5 days you get the contract: each tenant and guarantor sends their documents and you sign online.
3) One week before move-in we send you the arrival instructions and arrange the key handover.
Start here: https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/
Questions: https://alquiler.dreamshappen.es/faq/en/reserva/
