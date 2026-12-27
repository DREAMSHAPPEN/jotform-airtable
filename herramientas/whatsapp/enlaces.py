# Lista ÚNICA de enlaces de DreamsHappen (20/12/2026).
# La usan: our.html (app OUR: Accesos · Procesos · Formularios), enviar.html (redirige a OUR › Formularios)
# y la pestaña Formularios del PANEL POR REFERENCIA (build_our.py imprime su bloque FORMS).
# Si cambia un enlace, se cambia AQUÍ y se vuelve a ejecutar build_our.py.
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from wa_data import D
# Facebook: perfil de DreamsHappen (dado por Juan el 20/12/2026)
FACEBOOK="https://www.facebook.com/profile.php?id=61575547782332"
B='https://alquiler.dreamshappen.es/'
SECS=[("inq","Inquilino","#C84E16",[
  ("Reserva",["DATOS_RESERVA","PAGO_RESERVA","RESUELVE_TUS_DUDAS"]),
  ("Contrato",["DATOS_CONTRATO","DOCUMENTACION_CONTRATO"]),
  ("Entrada",["CONFIRMAR_FECHA_ENTRADA","CHECK-IN","CAMBIO_SUMINISTROS"]),
  ("Durante el alquiler",["MYHOME","COMUNICAR_INCIDENCIA","INQUILINO_A_LA_AGENCIA","SOLICITUD_SUMINISTROS","CONTACTO_PROPIEDAD","CAMBIO_INQUILINO"]),
  ("Salida",["CONFIRMAR_FECHA_SALIDA","DEVOLUCION_DE_FIANZA","CHECK-OUT","RESCISION"])]),
 ("int","Interesados","#7B3FA0",[
  ("El piso y la reserva",["FICHA","QUIERO_RESERVAR","DISPONIBLES","WEB","FAQ","GARANTIA","EASY_LIVING","MI_ALQUILER"])]),
 ("prop","Propietario","#1E7A46",[
  ("Alta y datos",["ALTA_PROPIEDAD","AUTORIZACION_COMERCIALIZACION","MODIFICAR_DATOS"]),
  ("Suministros",["DATOS_SUMINISTROS","ENVIO_SUMINISTROS"]),
  ("Incidencias",["RESOLVER_INCIDENCIA","APROBAR_PRESUPUESTO"]),
  ("Información",["INFORME_SOLVENCIA","encargo-tratamiento","MI_PROPIEDAD"])]),
 ("age","Agencia","#3B6EA5",[
  ("Anuncio y contrato",["ALTA_MODIFICACION_BAJA_ANUNCIO","VERIFICACION_PERFIL_SOLVENCIA"]),
  ("Comunicaciones",["AGENCIA_AL_INQUILINO","INFORMAR_INQUILINO","AGENCIA_AL_PROPIETARIO","INFORMAR_PROPIETARIO","RESOLVEMOS_TUS_DUDAS"]),
  ("Incidencias",["ENVIAR_INCIDENCIA","ENVIAR_PRESUPUESTO","FINALIZAR_INCIDENCIA"]),
  ("Entrada",["LIQUIDACION_CHECK-IN_PROPIETARIO"]),
  ("Próximo contrato",["PROPUESTA_PROPIETARIO"]),
  ("Salida y fianza",["REVISION_Y_LIMPIEZA","REVISION_LIMPIEZA_ALBARAN","LIQUIDACION","CALCULAR_DEVOLUCION_FIANZA"]),
  ("App",["OUR"])])]
X={ # enlaces que no son formularios con ?referencia=
 "FICHA":{"e":"🏠","t":"Ficha del piso","d":"Fotos, vídeos, precio y disponibilidad","u":B+"pisos/{REF}.html","need":1,
   "m":"Aquí tienes toda la información del piso *{REF}*: fotos, vídeos, precio, disponibilidad y ubicación."},
 "QUIERO_RESERVAR":{"e":"🗝️","t":"Quiero reservar","d":"Cómo reservar paso a paso","u":B+"reservar/",
   "m":"Así funciona la reserva: todo online, sin visitas y con total garantía."},
 "DISPONIBLES":{"e":"🏙️","t":"Pisos disponibles","d":"Todos nuestros pisos en Madrid","u":B+"pisos/",
   "m":"Estos son todos nuestros pisos de alquiler en Madrid, con su disponibilidad al día."},
 "FAQ":{"e":"❓","t":"Preguntas frecuentes","d":"Reserva, pagos, contrato, llegada y salida","u":B+"faq.html",
   "m":"Aquí tienes las respuestas a las preguntas más habituales: reserva, pagos, contrato, llegada, estancia y salida. También en inglés."},
 "WEB":{"e":"🌐","t":"Web DreamsHappen","d":"Alquiler, gestión y venta de pisos en Madrid","u":"https://www.dreamshappen.es",
   "m":"Esta es nuestra web: pisos de alquiler en Madrid, gestión integral para propietarios y venta de pisos."},
 "OUR":{"e":"📲","t":"App de la agencia OUR","d":"Uso interno · agencia","u":B+"our.html",
   "m":"App interna de la agencia OUR."},
 "MYHOME":{"e":"📲","t":"Portal del inquilino MYHOME","d":"Pagos, incidencias y consultas","u":B+"myhome/",
   "m":"Durante tu alquiler, todo se gestiona desde el Portal del inquilino MYHOME: justificantes de pago, incidencias, emergencias y consultas. Añádelo a la pantalla de inicio de tu móvil."},
 "MI_PROPIEDAD":{"e":"📲","t":"Portal del propietario Mi propiedad","d":"Situación de tu piso, formularios y ayuda","u":B+"mipropiedad/",
   "m":"Desde el Portal del propietario Mi propiedad puedes ver la situación de tu piso y enviarnos los formularios que necesites. Entras con la referencia de tu piso y tu email. Añádelo a la pantalla de inicio de tu móvil."},
}

items={}
for k,(who,em,t,d,m) in D.items():
    u=B+k+".html"+("?ejemplo" if k=="INFORME_SOLVENCIA" else "")
    items[k]={"e":em,"t":t,"d":d,"u":u,"m":m,"ref":k not in("EASY_LIVING","GARANTIA","encargo-tratamiento","INFORME_SOLVENCIA","MI_ALQUILER")}
for k,v in X.items(): items[k]=dict(v,ref=False)
# Resuelve tus dudas va por My Home (vista «Resuelve tus dudas»: FAQ + formulario según la fase del inquilino)
items["RESUELVE_TUS_DUDAS"].update(u=B+"myhome/?v=dudas")
items["MYHOME"]["ref"]=True  # myhome/?referencia=XXX
items["MI_PROPIEDAD"]["ref"]=True  # mipropiedad/?referencia=XXX (23/12/2026: Mi propiedad sustituye a la app MYPROPERTY de JotForm)
for s in SECS:
    for _,ks in s[3]:
        for k in ks: assert k in items,k

# ---------- ACCESOS (sin usuarios ni contraseñas: van en la app Contraseñas / gestor de contraseñas) ----------
ACCESOS=[("Teléfono","#1E7A46",[
  ("☎️","Zadarma","Centralita, llamadas y buzón de voz","https://my.zadarma.com","zadarma"),
  ("📱","O2","Línea móvil eSIM de la agencia","https://www.o2online.es","o2")]),
 ("Herramientas","#C84E16",[
  ("🗂️","Airtable","Base DH · cartera e inquilinos","https://airtable.com","airtable"),
  ("📝","JotForm","Formularios y firmas · API keys en Settings › API (no borrar)","https://eu.jotform.com","jotform"),
  ("🌐","IONOS","Web y dominio","https://www.ionos.es","ionos"),
  ("🏢","Idealista","Anuncios y mensajes","https://www.idealista.com","idealista"),
  ("📅","Cal.com","Visitas a pisos","https://app.cal.com","calcom"),
  ("📐","Cubicasa","Planos de los pisos","https://www.cubi.casa","cubicasa")]),
 ("Redes sociales","#7B3FA0",[
  ("🌐","Web DreamsHappen","www.dreamshappen.es","https://www.dreamshappen.es","web"),
  ("📸","Instagram","@dreams_happen_homes","https://www.instagram.com/dreams_happen_homes/","instagram"),
  ("🎵","TikTok","@dreamshappen1","https://www.tiktok.com/@dreamshappen1","tiktok"),
  ("👍","Facebook","DreamsHappen Homes",FACEBOOK,"facebook"),
  ("💼","LinkedIn","DreamsHappen Homes","https://www.linkedin.com/company/dreamshappen-homes/","linkedin"),
  ("▶️","YouTube","@dreamshappen-homes","https://www.youtube.com/@dreamshappen-homes","youtube")]),
 ("Correos","#1F5FAD",[
  ("✉️","Correo info@","Webmail IONOS","https://mail.ionos.es","mail_info"),
  ("✉️","Correo reservas@","Webmail IONOS","https://mail.ionos.es","mail_reservas"),
  ("✉️","Correo incidencias@","Webmail IONOS","https://mail.ionos.es","mail_incidencias"),
  ("✉️","Correo juancampos@","Webmail IONOS","https://mail.ionos.es","mail_juan"),
  ("📧","Hotmail","Cuenta de acceso a IONOS","https://outlook.live.com","hotmail"),
  ("🍎","Apple ID","iCloud y calendario VISITAS","https://account.apple.com","apple")]),
 ("Técnicas","#102F46",[
  ("⚙️","Make","Automatizaciones · API key en Profile › API (BACKUP MAKE, no borrar)","https://eu2.make.com","make"),
  ("🐙","GitHub","Páginas y formularios","https://github.com/DREAMSHAPPEN","github"),
  ("☁️","Cloudflare","Intermediario dh-datos","https://dash.cloudflare.com","cloudflare"),
  ("🤖","Claude","Skills y tareas","https://claude.ai","claude"),
  ("🔑","Clave de solvencia","CLAVE_SOLVENCIA (enlace ?clave=)","","key_solvencia")])]
# ---------- PROCESOS (claves de items = también se pueden enviar) ----------
PROCESOS=[("Manual","#1E7A46",[("📘","Manual de procesos","PDF actual · se abre sin cuenta","https://www.dropbox.com/scl/fi/9mn4c6qwm9f6xfmh69027/01-MANUAL-DE-PROCESOS.pdf?rlkey=cinrheysa4uwd08g4gqp21469&dl=0")]),
 ("Portales y estado del piso","#1E7A46",["MYHOME","MI_PROPIEDAD","MI_ALQUILER"])]

def data():
    return {"secs":[{"id":a,"n":b,"c":c,"g":[{"n":gn,"k":ks} for gn,ks in g]} for a,b,c,g in SECS],"items":items,
            "acc":[{"n":n,"c":c,"l":[{"e":x[0],"t":x[1],"d":x[2],"u":x[3],"k":x[4]} for x in l]} for n,c,l in ACCESOS],
            "pro":[{"n":n,"c":c,"l":[x if isinstance(x,str) else {"e":x[0],"t":x[1],"d":x[2],"u":x[3]} for x in l]} for n,c,l in PROCESOS]}
