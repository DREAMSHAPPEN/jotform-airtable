/* ===== DISEÑO DH (24/12/2026): mismo aspecto que los emails de DATOS RESERVA / PAGO RESERVA. Tablas y estilos en línea para que aguante copiar y pegar en Outlook, Mail y Gmail.
   Sin firma: abajo solo la web y las redes sociales (no se da ni info@ ni teléfono). El texto sin botones (si falla el copiado) sigue siendo el de siempre. ===== */
const DHM=(()=>{
 const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const F="font-family:Arial,Helvetica,sans-serif;",S="font-family:Georgia,'Book Antiqua',serif;",N="#13294B",O="#C84E16",G="#1F7A4D";
 const RED=[["Instagram","https://www.instagram.com/dreams_happen_homes/"],["TikTok","https://www.tiktok.com/@dreamshappen1"],["YouTube","https://www.youtube.com/@dreamshappen-homes"],["LinkedIn","https://www.linkedin.com/company/dreamshappen-homes/"],["Facebook","https://www.facebook.com/profile.php?id=61575547782332"]];
 const fila=h=>'<tr><td style="padding:22px 32px 0 32px;">'+h+'</td></tr>';
 const caja=(bg,bd,html)=>fila('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="'+bg+'" style="background:'+bg+';border-radius:10px;border-left:6px solid '+bd+';"><tr><td style="padding:16px 20px;'+F+'font-size:15px;line-height:24px;color:'+N+';">'+html+'</td></tr></table>');
 const boton=(t,u,bg)=>'<tr><td align="center" style="padding:24px 32px 4px 32px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="'+(bg||O)+'" style="background:'+(bg||O)+';border-radius:10px;"><a href="'+E(u)+'" target="_blank" style="display:inline-block;padding:16px 34px;'+F+'font-size:17px;font-weight:bold;color:#FFFFFF;text-decoration:none;">'+E(t)+'</a></td></tr></table></td></tr>';
 const pasos=l=>fila('<div style="'+S+'font-size:19px;font-weight:bold;color:'+N+';padding:6px 0 12px;">'+E(l[0])+'</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="'+F+'font-size:15px;line-height:23px;color:'+N+';">'+l.slice(1).map((p,i)=>'<tr><td valign="top" width="40"><div style="width:28px;height:28px;border-radius:14px;background:'+(p[0]==="✓"?G:i%2?N:O)+';color:#fff;font-weight:bold;text-align:center;line-height:28px;">'+E(p[0])+'</div></td><td style="padding-bottom:12px;">'+p[1]+'</td></tr>').join('')+'</table>');
 const mi=(u,sal)=>u?fila('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="'+N+'" style="background:'+N+';border-radius:12px;"><tr><td align="center" style="padding:22px 20px;'+F+'color:#FFFFFF;"><div style="'+S+'font-size:20px;font-weight:bold;color:#FFFFFF;">'+(sal?'Tu salida, paso a paso':'Todo tu alquiler, en un solo sitio')+'</div><div style="font-size:15px;line-height:23px;color:#CFE0F7;padding:6px 0 14px;">'+(sal?'Consulta en qué punto está tu salida, lo que te falta por hacer y la devolución de tu fianza.':'Consulta en qué punto está tu alquiler, lo siguiente que tienes que hacer y las fechas de tu entrada.')+'</div><table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td align="center" bgcolor="'+O+'" style="background:'+O+';border-radius:999px;"><a href="'+E(u)+'" target="_blank" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;">'+(sal?'VER EN QUÉ PUNTO ESTÁ MI SALIDA':'VER EN QUÉ PUNTO ESTÁ MI ALQUILER')+'</a></td></tr></table></td></tr></table>'):'';
 const pie=t=>'<tr><td style="padding:30px 0 0 0;font-size:0;line-height:0;">&nbsp;</td></tr><tr><td align="center" bgcolor="'+N+'" style="background:'+N+';padding:22px 32px;'+F+'text-align:center;"><a href="https://www.dreamshappen.es" target="_blank" style="'+S+'font-size:18px;font-weight:bold;color:#FFFFFF;text-decoration:none;letter-spacing:1px;">www.dreamshappen.es</a><div style="padding-top:12px;font-size:14px;line-height:22px;">'+RED.map(([n,u])=>'<a href="'+u+'" target="_blank" style="color:#F2B48F;font-weight:bold;text-decoration:none;">'+n+'</a>').join('<span style="color:#5E79A6;">&nbsp; · &nbsp;</span>')+'</div><div style="padding-top:14px;font-size:12px;line-height:18px;color:#CFE0F7;">DreamsHappen · Gestión Inmobiliaria · Madrid'+(t?'<br>'+E(t):'')+'<br>Este correo no recibe respuestas: para cualquier duda usa los botones de este email.</div></td></tr>';
 const fn=function(o){
  const r=E(o.ref||"REF"),c=o.color||G;
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EFEAE0" style="background:#EFEAE0;"><tr><td align="center" style="padding:20px 12px 28px;">'+
  '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="width:600px;max-width:100%;background:#FFFFFF;border-radius:14px;">'+
  '<tr><td bgcolor="'+N+'" style="background:'+N+';padding:26px 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="'+S+'font-size:22px;font-weight:bold;color:#FFFFFF;letter-spacing:1px;">DREAMSHAPPEN</td><td align="right" style="'+F+'font-size:13px;font-weight:bold;color:#F2B48F;">Gestión Inmobiliaria</td></tr></table></td></tr>'+
  '<tr><td bgcolor="'+c+'" style="background:'+c+';height:5px;line-height:5px;font-size:0;">&nbsp;</td></tr>'+
  '<tr><td style="padding:32px 32px 8px 32px;"><div style="'+F+'font-size:13px;font-weight:bold;color:'+c+';letter-spacing:1px;">'+E(o.kicker)+' · REF. '+r+'</div><div style="'+S+'font-size:28px;line-height:34px;font-weight:bold;color:'+N+';padding-top:8px;">'+E(o.title)+'</div></td></tr>'+
  '<tr><td style="padding:16px 32px 0 32px;'+F+'font-size:16px;line-height:25px;color:'+N+';">'+o.intro+'</td></tr>'+
  (o.datos?caja("#E8F4EC",G,'<b style="color:'+G+';">✓ '+E(o.datos[0])+'</b><br>'+o.datos[1]):'')+
  (o.lista?caja("#E8F4EC",G,'<b style="color:'+G+';">✓ '+E(o.lista[0])+'</b><br>'+o.lista.slice(1).map(x=>'•&nbsp; '+x).join('<br>')):'')+
  (o.pasos?pasos(o.pasos):'')+
  (o.aviso?caja("#FFF1E6",O,o.aviso):'')+
  (o.botones||[]).map((b,i)=>boton(b[0],b[1],i?N:O)).join('')+
  (o.enlaces&&o.enlaces.length?caja("#F4F1EA",N,'<b style="color:'+O+';">'+E(o.enlacesT||"Te puede ayudar")+'</b><br>'+o.enlaces.map(([t,u])=>'<a href="'+E(u)+'" target="_blank" style="color:'+O+';font-weight:bold;text-decoration:underline;">'+E(t)+' ›</a>').join('<br>')):'')+
  (o.nota?caja("#F4F1EA",N,o.nota):'')+
  mi(o.mi,o.miSal)+
  pie(o.pie)+
  '</table></td></tr></table>';
 };
 fn.E=E;return fn;
})();
/* c = {ref, u(url con {REF}), firm, fecha, hora, v:{PAGO_LLAVES,SUMIN…}, mi (enlace Mi alquiler o "")} */
const DISENO=(()=>{
 const H="https://alquiler.dreamshappen.es/",E=DHM.E,br=t=>E(t).replace(/\n/g,"<br>");
 const RTD=c=>["Resuelve tus dudas",c.u(H+"myhome/?v=dudas&ref={REF}")],FAQ=["Preguntas frecuentes",H+"faq.html"];
 const conR=(c,p)=>H+p+".html?referencia="+encodeURIComponent(c.ref);
 return {
 bienvenida:c=>DHM({ref:c.ref,kicker:"BIENVENIDA",title:"¡Bienvenido a tu casa!",
  intro:"Hola:<br><br>Ya tienes las llaves de tu piso <b>"+E(c.ref)+"</b>. Desde hoy, todo lo de tu alquiler lo gestionas en un solo sitio: el <b>Portal del Inquilino My Home</b>.",
  lista:["Qué puedes hacer en My Home","Enviar cada mes el <b>justificante de la renta y del agua</b>, u otros documentos.","Resolver <b>emergencias</b> y comunicar incidencias y avisos.","Hacernos <b>cualquier consulta</b>.","Consultar los <b>manuales de mantenimiento</b> e instrucciones del piso: revísalos, te ayudarán a resolver muchas incidencias."],
  aviso:"<b>Importante:</b> desde tu check-in, el formulario «Resuelve tus dudas» ya no está disponible. Para cualquier duda, gestión o incidencia escríbenos siempre por <b>My Home</b>.",
  botones:[["Entrar en My Home",c.u(H+"myhome/?ref={REF}")]],
  nota:'<b style="color:#C84E16;">Tenlo siempre a mano</b><br>Abre el enlace en tu móvil y <b>añádelo a la pantalla de inicio</b>: así lo tendrás como una app. La referencia de tu piso es <b>'+E(c.ref)+'</b>.',
  pie:"Has recibido este email porque has entrado en el piso "+c.ref+"."}),
 docreserva:c=>DHM({ref:c.ref,color:"#C84E16",kicker:"RESERVA PENDIENTE DE PAGO",title:"Tu reserva está a un paso",
  intro:"Hola:<br><br>Te enviamos de nuevo el <b>documento de reserva</b> del piso <b>"+E(c.ref)+"</b> (lo tienes adjunto).",
  aviso:"<b>Tu reserva no está confirmada hasta que realices el pago.</b> Haz el pago y adjunta el justificante bancario desde el botón de abajo.",
  botones:[["Realizar el pago",H+"PAGO_RESERVA.html?ref="+encodeURIComponent(c.ref)]],
  enlaces:[FAQ],pie:"Has recibido este email porque has solicitado la reserva del piso "+c.ref+"."}),
 reserva:c=>DHM({ref:c.ref,color:"#C84E16",kicker:"RESERVA CONFIRMADA · CONTRATO PENDIENTE",title:"Falta formalizar tu contrato",
  intro:"Hola:<br><br>Tu reserva del piso <b>"+E(c.ref)+"</b> está confirmada, pero todavía no nos has enviado los <b>datos para formalizar el contrato</b>, que te pedíamos en el email de confirmación de la reserva. Revisa también tu correo no deseado.",
  aviso:"<b>Importante antes de rellenarlo:</b> cada inquilino debe acreditar su solvencia económica o aportar un <b>avalista</b>. Ten a mano los datos de los avalistas, porque sin ellos el sistema lo rechazará.",
  botones:[["Formalizar el contrato",conR(c,"DATOS_CONTRATO")]],
  enlaces:[RTD(c),FAQ],mi:c.mi,pie:"Has recibido este email porque has reservado el piso "+c.ref+"."}),
 doc:c=>DHM({ref:c.ref,color:"#C84E16",kicker:"DOCUMENTACIÓN PENDIENTE",title:"Aún no podemos preparar tu contrato",
  intro:"Hola:<br><br>El contrato del piso <b>"+E(c.ref)+"</b> todavía no se puede preparar porque <b>uno o varios inquilinos no han enviado su documentación</b>. Cada inquilino recibió un enlace al enviar los datos del contrato; si no lo encuentras, usa el botón de abajo.",
  aviso:"Hasta que no esté la documentación de <b>todos los inquilinos y sus avalistas</b> no podemos preparar el contrato. Si ya has enviado la tuya, recuérdaselo a tus compañeros.",
  botones:[["Enviar la documentación",conR(c,"DOCUMENTACION_CONTRATO")]],
  enlaces:[RTD(c)],mi:c.mi,pie:"Has recibido este email porque eres inquilino o avalista del piso "+c.ref+"."}),
 recibiras:c=>DHM({ref:c.ref,kicker:"DOCUMENTACIÓN CONFORME",title:"Vas a recibir tu contrato para firmar",
  intro:"Hola:<br><br>Hemos revisado la documentación y <b>está todo correcto</b>. En breve recibiréis desde nuestra plataforma de firmas <b>Jotform Sign</b> el contrato del piso <b>"+E(c.ref)+"</b> para firmarlo online, desde el móvil.",
  datos:["Firmantes: revisa que tu email es correcto",br(c.firm||"(nombres y emails de inquilinos y avalistas)")],
  aviso:"<b>Revisa también tu correo no deseado:</b> el email con el enlace para firmar llega de Jotform Sign.",
  enlaces:[RTD(c)],mi:c.mi,pie:"Has recibido este email porque eres inquilino o avalista del piso "+c.ref+"."}),
 firma:c=>DHM({ref:c.ref,color:"#C84E16",kicker:"CONTRATO PENDIENTE DE FIRMA",title:"Tu contrato está esperando tu firma",
  intro:"Hola:<br><br>El contrato del piso <b>"+E(c.ref)+"</b> está pendiente de firma: <b>uno o varios inquilinos o avalistas no han firmado</b> todavía, y eso bloquea la firma del resto.",
  aviso:"<b>Si aún no has firmado:</b> busca el email de <b>Jotform Sign</b> con el enlace para firmar (revisa también el correo no deseado) y fírmalo lo antes posible.",
  enlaces:[RTD(c)],mi:c.mi,pie:"Has recibido este email porque eres inquilino o avalista del piso "+c.ref+"."}),
 checkin:c=>DHM({ref:c.ref,kicker:"CHECK-IN",title:"Tu entrada: "+(c.fecha||"(fecha)")+" a las "+(c.hora||"(hora)")+" h",
  intro:"Hola:<br><br>Te confirmamos el check-in del piso <b>"+E(c.ref)+"</b> el <b>"+E(c.fecha||"(fecha)")+" a las "+E(c.hora||"(hora)")+" h</b>. Se ruega puntualidad: si vas a llegar tarde, avísanos lo antes posible para coordinar otro día u hora con el agente.",
  pasos:["Qué necesitas el día del check-in",["1","El <b>justificante del pago de la renta</b> del mes y de la cuota fija de agua, a la cuenta bancaria del contrato."],["2","Una <b>cuenta bancaria española</b> (IBAN que empieza por ES), con su titular y SWIFT/BIC: imprescindible para los suministros. Si no la tienes, ábrela antes del check-in."],["3",br((c.v&&c.v.PAGO_LLAVES)||"(pago en la entrega de llaves)")],["4","El <b>pago de internet</b> por todos los meses de la estancia, si lo has solicitado: solo en la entrega de llaves."]],
  aviso:"‼️ <b>Lleva todo preparado.</b> Para hacer la entrega de llaves tendrás que enviarlo en ese mismo momento desde el botón <b>Check-in</b>.",
  botones:[["Check-in (en la entrega de llaves)",H+"CHECK-IN.html"]],
  enlaces:[["Cómo abrir una cuenta con IBAN español",H+"faq.html#cuenta"],["Preguntas frecuentes del check-in",H+"faq.html#checkin"],["Escríbenos aquí",c.u(H+"myhome/?v=dudas&ref={REF}")]],
  pie:"Has recibido este email porque vas a entrar en el piso "+c.ref+"."}),
 llaves:c=>DHM({ref:c.ref,color:"#C84E16",kicker:"ENTREGA DE LLAVES",title:"Confirma la fecha de entrega de llaves",
  intro:"Hola:<br><br>Para preparar tu entrada en el piso <b>"+E(c.ref)+"</b> necesitamos que nos indiques la <b>fecha de entrega de llaves</b>.",
  botones:[["Confirmar la fecha de entrada",conR(c,"CONFIRMAR_FECHA_ENTRADA")]],
  enlaces:[RTD(c)],mi:c.mi,pie:"Has recibido este email porque vas a entrar en el piso "+c.ref+"."}),
 titular:c=>DHM({ref:c.ref,kicker:"CHECK-IN REALIZADO",title:"Cambia el titular de los suministros",
  intro:"Hola:<br><br>Te confirmamos que el check-in del piso <b>"+E(c.ref)+"</b> se ha realizado correctamente.",
  aviso:"<b>Debes cambiar la titularidad de la luz y el gas en un plazo máximo de 24 h.</b> Cuando lo hayas hecho, envíanos el justificante o el contrato nuevo desde el botón de abajo.",
  datos:["Los datos que necesitarás",br((c.v&&c.v.SUMIN)||"(datos de suministros)")],
  lista:["Ten en cuenta","Necesitas una <b>cuenta con IBAN español</b> (empieza por ES) para domiciliar los recibos.","Para <b>cambiar de compañía</b> necesitas la autorización expresa del propietario.","El <b>agua</b> se paga con una cuota fija mensual, junto con la renta, por el importe del contrato.","Tu <b>contrato</b> te llegó por email desde Jotform Sign el día que firmaste."],
  botones:[["Comunicar el cambio de suministros",H+"CAMBIO_SUMINISTROS.html"]],
  enlaces:[["Guía para cambiar el titular","https://www.dreamshappen.es/blog/como-cambiar-el-titular-de-los-suministros"],["Cómo abrir una cuenta con IBAN español",H+"faq.html#cuenta"]],
  pie:"Has recibido este email porque has entrado en el piso "+c.ref+"."}) ,
 dudas:c=>DHM({ref:c.ref,kicker:"TUS DUDAS",title:"Tus dudas, por «Resuelve tus dudas»",
  intro:"Hola:<br><br>Gracias por escribirnos. Hasta el día de tu entrada en el piso <b>"+E(c.ref)+"</b>, todas las consultas se atienden <b>solo desde el formulario «Resuelve tus dudas»</b>. No resolvemos consultas por email ni por WhatsApp: así quedan registradas y podemos responderte antes y mejor.",
  aviso:"<b>Antes de escribirnos</b>, echa un vistazo a las <b>preguntas frecuentes</b>: es muy probable que tu duda ya esté resuelta allí.",
  botones:[["Resolver mi duda",c.u(H+"myhome/?v=dudas&ref={REF}")],["Preguntas frecuentes",H+"faq.html"]],
  mi:c.mi,pie:"Has recibido este email porque nos has escrito sobre el piso "+c.ref+"."}),
 myhome:c=>DHM({ref:c.ref,kicker:"TUS CONSULTAS",title:"Tus consultas, por My Home",
  intro:"Hola:<br><br>Gracias por escribirnos. Durante tu alquiler del piso <b>"+E(c.ref)+"</b>, todo (consultas, incidencias, suministros, salida…) se gestiona <b>solo desde el Portal del Inquilino My Home</b>. No resolvemos consultas por email ni por WhatsApp: así quedan registradas y podemos darles seguimiento.",
  aviso:"Entra en My Home y envíanos tu consulta desde allí. <b>Somos tus únicos interlocutores:</b> no contactes con el propietario.",
  botones:[["Entrar en My Home",c.u(H+"myhome/?ref={REF}")]],
  pie:"Has recibido este email porque eres inquilino del piso "+c.ref+"."}),
 sumin:c=>DHM({ref:c.ref,color:"#C84E16",kicker:"ÚLTIMO AVISO",title:"Debes cambiar el titular de los suministros",
  intro:"Hola:<br><br>Según tu contrato del piso <b>"+E(c.ref)+"</b>, debes cambiar <b>cuanto antes</b> la titularidad de la luz y el gas, y comunicárnoslo.",
  aviso:"<b>Todavía no nos consta el cambio.</b> Hazlo ya y envíanos el justificante o el contrato nuevo desde el botón de abajo. Tienes los datos necesarios en tu contrato y en el email que recibiste al hacer el check-in.",
  botones:[["Comunicar el cambio de suministros",H+"CAMBIO_SUMINISTROS.html"],["Entrar en My Home",c.u(H+"myhome/?ref={REF}")]],
  enlaces:[["Guía para cambiar el titular","https://www.dreamshappen.es/blog/como-cambiar-el-titular-de-los-suministros"]],
  pie:"Has recibido este email porque eres inquilino del piso "+c.ref+"."}),
 salida:c=>DHM({ref:c.ref,color:"#C84E16",kicker:"FIN DE CONTRATO",title:"Confírmanos tu fecha de salida",
  intro:"Hola:<br><br>Necesitamos que nos confirmes <b>cuándo dejarás el piso "+E(c.ref)+"</b>. Se hace en un minuto, desde el móvil, y si quieres renovar también puedes indicarlo ahí.",
  botones:[["Confirmar mi fecha de salida",conR(c,"CONFIRMAR_FECHA_SALIDA")]],
  enlaces:[["Escríbenos desde My Home",c.u(H+"myhome/?ref={REF}")],["Preguntas frecuentes de la salida",H+"faq.html"]],
  pie:"Has recibido este email porque eres inquilino del piso "+c.ref+"."}),
 fianza:c=>DHM({ref:c.ref,color:"#C84E16",kicker:"TU SALIDA",title:"Elige tu franja de salida y los datos para tu fianza",
  intro:"Hola:<br><br>Se acerca tu salida del piso <b>"+E(c.ref)+"</b> y todavía no has rellenado el formulario de <b>devolución de fianza</b>: eliges a qué hora sales y nos das la cuenta donde devolverte la fianza.",
  pasos:["Así va tu salida",["✓","Fecha de salida confirmada"],["2","Franja horaria y datos para la fianza · <b>ahora</b>"],["3","CHECK-OUT y acuerdo de rescisión (24–48 h antes)"],["4","Revisión del piso y devolución de la fianza (hasta 30 días)"]],
  aviso:"<b>Es imprescindible para tramitar la devolución de tu fianza.</b>",
  botones:[["Elegir franja y datos de la fianza",conR(c,"DEVOLUCION_DE_FIANZA")]],
  enlaces:[["Escríbenos desde My Home",c.u(H+"myhome/?ref={REF}")],["Preguntas frecuentes de la salida",H+"faq.html"]],
  mi:c.mi,miSal:1,pie:"Has recibido este email porque eres inquilino del piso "+c.ref+"."}),
 checkout:c=>DHM({ref:c.ref,kicker:"TU SALIDA",title:"Antes de salir: CHECK-OUT y acuerdo de rescisión",
  intro:"Hola:<br><br>Tu salida del piso <b>"+E(c.ref)+"</b> ya tiene fecha y franja horaria. Estos son los últimos pasos:",
  datos:["Tu salida",E(((c.v&&c.v.FECHA_SALIDA)||"(fecha de salida)")+", "+((c.v&&c.v.HORA_SALIDA)||"(franja horaria)"))],
  pasos:["Lo que tienes que hacer",["1","Rellena el <b>CHECK-OUT</b> y, a continuación, firma el <b>acuerdo de rescisión</b> que te aparecerá. Hazlo <b>24–48 h antes de salir</b>: es imprescindible para devolverte la fianza."],["2","<b>Sal del piso dentro de tu franja</b>: la empresa de limpieza entra puntualmente al final de esa franja."],["3","Deja <b>todos los juegos de llaves</b> encima de la mesa, dentro de la casa."],["4","El propietario tiene <b>30 días por ley</b> para devolverte la fianza."]],
  botones:[["Rellenar check-out y firmar rescisión",H+"CHECK-OUT.html"]],
  enlaces:[["Escríbenos desde My Home",c.u(H+"myhome/?ref={REF}")],["Preguntas frecuentes de la salida",H+"faq.html"]],
  mi:c.mi,miSal:1,pie:"Has recibido este email porque eres inquilino del piso "+c.ref+"."})
 };
})();
window.DH_DISENO=DISENO;window.DHM=DHM;
