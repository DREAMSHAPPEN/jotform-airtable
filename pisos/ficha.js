/* Ficha de piso común (DreamsHappen). Cada pisos/REF.html solo trae DATOS (lo copiado de Idealista: título, fotos, vídeos,
   descripción, características, ubicación) y este archivo pinta la página. Cambiar aquí el diseño o los textos cambia todas las fichas
   (subir entonces ?v= de ficha.js / ficha.css en las fichas). Explicación completa en PERSONALIZACIONES.md («Fichas propias de los pisos»).

   De Airtable (CARTERA INMUEBLES, a través del intermediario dh-datos, regla FICHA), al abrir la ficha:
   - ALQUILER → precio y honorarios · FIANZA · IMPORTE RESERVA + MODALIDAD → bloque «Lo que pagas»
   - Nº HAB → habitaciones · DIRECCIÓN → calle y número (el intermediario quita piso y puerta) · URL ANUNCIO → enlace a Idealista
   - ESTANCIA MÍNIMA → «6 meses» (por defecto), «Consultar» o «Larga estancia» (esta última: ALQUILADO LARGA ESTANCIA, sin fecha)
   - 25/12/2026: también es larga estancia el piso con CONTRATO = «LARGA ESTANCIA» (su Fecha CHECK OUT 01/01/2028 no es real y no se enseña);
     y en un PISO NUEVO (sin inquilino todavía) la fecha se enseña tal cual, sin el margen de + 7 días. Las dos marcas las calcula dh-datos.
   - Disponibilidad: RESERVA BLOQUEADA = SI (reserva pagada, entrada del nuevo inquilino pendiente) → RESERVADO, sin QUIERO RESERVAR
     y con otros pisos disponibles (desde el 23/12/2026); CONFIRMACION FECHA SALIDA ≠ SI → ALQUILADO HASTA Fecha CHECK OUT (+7 días), sin QUIERO RESERVAR («Todavía no admite reservas: el inquilino actual no ha confirmado su salida»; ADMITE RESERVA, 23/12/2026);
     CONFIRMACION FECHA SALIDA = SI → libre desde Fecha CHECK OUT + 7 días (o inmediata si ya pasó).
   - Si está alquilado, «QUIERO RESERVAR» y «Solicitar visita o videovisita» enseñan primero el aviso; si está libre, la visita va a
     cal.com/dreamshappen/visita-<ref> si el piso está en CON_CAL; si no, al formulario PROPONER_O_PREGUNTAR («Propón una fecha»).
   - Aviso de piso no disponible (21/12/2026): título y texto según alquilado hasta / reservado / larga estancia; QUIERO RESERVAR solo
     si está alquilado con fecha; debajo, hasta 4 pisos disponibles (dh-datos /disponibilidad + pisos/indice.js) y «Ver todos los pisos».
   - «Lo que pagas»: HONORARIOS = fianza (es la reserva) + honorarios de agencia + Wi-Fi 19 €/mes; EASY LIVING = fianza en dos partes
     (30 % al reservar + resto en llaves) + Easy Living 36 €/mes. Con EASY LIVING salen además la etiqueta y el bloque de servicios.
   Vista del propietario (Mi propiedad): ?propietario=1, sin honorarios de agencia ni precios de Easy Living y Wi-Fi.
  Prueba sin tocar Airtable: ?prueba=alquilado, ?prueba=libre, ?prueba=easyliving, ?prueba=honorarios (se combinan con comas). */
(function () {
  var D = window.DATOS || {};
  var REF = D.ref;
  var PROXY = "https://dh-datos.curly-math-056c.workers.dev/f/FICHA/";
  var RESERVA = "../DATOS_RESERVA.html?referencia=" + encodeURIComponent(REF);
  // Visitas (21/12/2026, opción B de Juan): cada piso tiene SU evento de cal.com (cal.com/dreamshappen/visita-<ref>) con sus días y
  // horas, que crea Juan cuando tiene fechas. Los pisos con evento van en CON_CAL (la tarea diaria /ficha-web-idealista la mantiene al
  // día leyendo los eventos de cal.com). Un piso libre SIN evento lleva a «Propón una fecha» (formulario), nunca a un calendario.
  var CAL = "https://cal.com/dreamshappen/visita-" + String(REF).toLowerCase() + "?overlayCalendar=true";
  var CON_CAL = ["M73A", "LP11"];
  // Formulario «Proponer otra fecha o preguntar» (21/12/2026): va a la Bandeja › Web, nunca al email ni a WhatsApp.
  var FORM = "../PROPONER_O_PREGUNTAR.html?ref=" + encodeURIComponent(REF);
  var MAIL = FORM + "&m=visita";   // pisos libres sin evento en cal.com: «Propón una fecha» (antes, email a info@)
  var DISP = "https://dh-datos.curly-math-056c.workers.dev/disponibilidad";

  var FAQ = "https://www.dreamshappen.es/viviendas-de-alquiler/preguntas-frecuentes/";
  var P = { estado: "libre", modalidad: "HONORARIOS", alquiler: D.alquiler || 0, fianza: D.alquiler || 0, importe: D.alquiler || 0,
            hasta: "", desde: "", estancia: "6 meses", hab: null, calle: "", idealista: D.idealista || "" };

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function eur(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €"; }
  function fecha(iso) { var p = iso.slice(0, 10).split("-"); return p[2] + "-" + p[1] + "-" + p[0]; }
  function mas2(iso) { var d = new Date(iso.slice(0, 10) + "T12:00:00"); d.setDate(d.getDate() + 7);   /* margen de limpieza: 7 días desde el 23/12/2026 (antes 2) */ return d.toISOString().slice(0, 10); }
  function margen(iso) { return P.sinMargen ? iso.slice(0, 10) : mas2(iso); }   /* PISO NUEVO (25/12/2026): sin inquilino todavía → la Fecha CHECK OUT es la disponibilidad que indicó Juan en el alta y se enseña tal cual; el + 7 es solo para pisos de los que sale un inquilino */
  function hoy() { return new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Madrid" })).toISOString().slice(0, 10); }
  function bonita(t) { return t.toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, c) { return a + c.toUpperCase(); }).replace(/ (De|Del|La|Las|Los|Y|El)(?= )/g, function (m) { return m.toLowerCase(); }); }
  function lis(a) { return (a || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join(""); }
  var SELLO = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="#13294B"/><circle cx="100" cy="100" r="86" fill="none" stroke="#C84E16" stroke-width="6"/><circle cx="100" cy="100" r="54" fill="#C84E16"/><path d="M76 101 l17 17 l32 -34" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function pagina() {
    var v = (D.videos || []).map(function (x) {
      return '<video controls preload="metadata" playsinline poster="' + esc(x.poster) + '"><source src="' + esc(x.src) + '" type="video/mp4"></video>';
    }).join("\n");
    return '' +
'<header class="top"><div class="wrap">' +
'<a href="https://www.dreamshappen.es/"><img src="../img/logo-dh.png" alt="DreamsHappen"></a>' +
'<nav><a href="https://www.dreamshappen.es/viviendas-de-alquiler/#Tipos-de-alojamientos">← Todos los pisos</a>' +
'<a href="https://www.dreamshappen.es/viviendas-de-alquiler/quiero-reservar/">Cómo reservar</a>' +
'<a href="' + FAQ + '">Preguntas frecuentes</a></nav></div></header>' +
'<main class="wrap">' +
'<div class="chips"><span class="chip ok" id="chipEstado">DISPONIBILIDAD INMEDIATA</span><span class="chip ref">Ref. ' + esc(REF) + '</span>' +
'<a class="chip el" id="chipEL" hidden href="../EASY_LIVING.html"><img src="../img/easy-living/easy_living_reducido_300.png" alt="">EASY LIVING</a>' +
(D.idiomas ? '<span class="chip lang">' + esc(D.idiomas) + '</span>' : '') + '</div>' +
'<h1>' + esc(D.titulo) + '</h1>' +
subHtml(D.sub) +
'<div class="grid"><div class="media">' +
'<div class="herow"><button class="hero" id="hero" aria-label="Ver todas las fotos"><img id="heroImg" alt=""><span class="count" id="count"></span></button>' +
'<button type="button" class="planobtn" id="planobtn" hidden><i aria-hidden="true">▦</i>Ver plano</button>' +
((D.videos || []).length ? '<button type="button" class="vbtn" id="vbtn"><i aria-hidden="true">▶</i>' + ((D.videos || []).length === 1 ? 'Ver el vídeo' : 'Ver los ' + D.videos.length + ' vídeos') + '</button>' : '') + '</div>' +
'<div class="thumbs" id="thumbs" hidden></div>' +
'<p style="margin:0;font-size:14px;font-weight:500">Todas las fotos del anuncio, también baño, cocina, escalera, fachada y plano: sin sorpresas al llegar.</p>' +
'<div class="cols mcols">' +
'<section class="box desc"><h2>El piso</h2>' + (D.intro ? '<p>' + esc(D.intro) + '</p>' : '') + (D.puntos && D.puntos.length ? '<ul>' + lis(D.puntos) + '</ul>' : '') + '</section>' +
(D.caracteristicas && D.caracteristicas.length ? '<section class="box"><h2>Características</h2><ul>' + lis(D.caracteristicas) + '</ul></section>' : '') +
'</div>' +
'<section class="box ubic"><h2>Ubicación</h2>' + (D.ubicacion ? '<p style="margin:10px 0 0">' + esc(D.ubicacion) + '</p>' : '') +
(D.mapa ? '<iframe class="map" loading="lazy" title="Mapa de la zona" src="https://maps.google.com/maps?q=' + esc(D.mapa) + '&z=15&output=embed"></iframe>' : '') + '</section>' +
'</div>' +
'<aside class="box">' +
'<div class="price"><span id="precioTxt"></span> <small>/ mes</small></div>' +
'<div class="rows">' +
'<div><span>Disponible</span><strong id="dispTxt">Inmediata</strong></div>' +
'<div id="filaCalle" hidden><span>Dirección</span><strong id="calleTxt"></strong></div>' +
'<div id="filaHab" hidden><span>Habitaciones</span><strong id="habTxt"></strong></div>' +
'<div><span>Estancia mínima</span><strong id="estanciaTxt">6 meses</strong></div>' +
'<div class="rpago"><span>Pago reserva</span><strong>Directa al propietario</strong></div>' +
'<div><span>Suministros</span><strong>No incluidos</strong></div>' +
'</div>' +
'<div class="pagos" id="pagos"><p class="ptit2">Lo que pagas</p>' +
'<div class="pl"><div class="pf"><span>Fianza <small>· una mensualidad</small></span><strong id="fianzaTxt"></strong></div><div class="desg" id="fianzaDesg"><div class="pf"><span><em class="mo">Al reservar</em><i id="resLbl"></i></span><strong id="resImp"></strong></div><div class="pf" id="fRestoF"><span><em class="mo">En la entrega de llaves</em>Resto de la fianza</span><strong id="restoImp"></strong></div></div><p class="ps pchico" id="fianzaSub"></p></div>' +
'<div class="pl" id="plHon"><div class="pf"><span>Honorarios de agencia <small>· una mensualidad</small></span><strong id="honImp"></strong></div><div class="desg"><div class="pf"><span><em class="mo">En la entrega de llaves</em>Honorarios completos</span></div></div></div>' +
'<div class="pl" id="plWifi"><div class="pf"><span>Wi-Fi</span><strong id="wifiPrecio">19 € / mes</strong></div><div class="desg"><div class="pf"><span><em class="mo">En la entrega de llaves</em>Todos los meses de la estancia.</span></div></div></div>' +
'<div class="pl" id="plEL" hidden><div class="pf"><span>Easy Living</span><strong id="elPrecio">36 € / mes</strong></div><p class="ps elinc2">Incluye Wi-Fi, seguro de hogar y menaje; <a class="elver" href="../EASY_LIVING.html">ver servicios →</a></p><div class="desg"><div class="pf"><span><em class="mo">En la entrega de llaves</em>Por residente y todos los meses del contrato.</span></div></div></div>' +
'</div>' +
'<div class="pasos"><p class="ptit">Así se reserva este piso</p>' +
'<div class="paso"><b>1</b><div><strong>Resérvalo</strong> <em>· 2 minutos</em><p>Formulario con tus datos y fechas.</p><p class="pdet" hidden>Referencia del piso, datos de al menos un inquilino, fechas exactas y un email.</p></div></div>' +
'<div class="paso"><b>2</b><div><strong>Paga la reserva</strong> <em>· mismo día</em><p>Transferencia directa al propietario. El piso queda bloqueado para ti. <a href="#pagos">Ver importe</a></p><p class="pdet" hidden>Recibes por email el documento de reserva y el enlace de pago. Es parte de la fianza, no un pago extra.</p></div></div>' +
'<div class="paso"><b>3</b><div><strong>Firma online</strong> <em>· 2-5 días</em><p>Datos y documentación por formulario. Firmáis el contrato desde el móvil.</p><p class="pdet" hidden>Documento de identidad, matrícula o carta de admisión, documentación de solvencia y, en su caso, la documentación del avalista.</p></div></div>' +
'<div class="paso"><b>4</b><div><strong>Recoge las llaves</strong> <em id="paso4t">· tu fecha de entrada</em><p>Confirmas tu llegada y te entregamos las llaves en el piso.</p><p class="pdet" hidden>Pagas lo pendiente de la entrega de llaves y haces el check-in en el momento.</p></div></div>' +
'<a href="#" class="plink" id="btnPasos" role="button">Ver el proceso en detalle</a></div>' +
'<a class="btn main dh-res" href="' + RESERVA + '">QUIERO RESERVAR</a>' +
'<a class="btn sec" id="btnVisita" href="' + MAIL + '">Solicitar visita o videovisita</a>' +
'<p class="vlinks"><a id="lnkOtra" href="' + FORM + '&m=visita">¿Ningún horario te encaja? Propón otra fecha</a><a id="lnkDuda" href="' + FORM + '&m=duda">¿Tienes una duda sobre este piso? Pregúntanos</a></p>' +
'<a id="lnkIdealista" href="' + esc(P.idealista) + '" target="_blank" rel="noopener" style="text-align:center;font-size:14px;font-weight:600">Ver este anuncio en Idealista ↗</a>' +
'<div class="note"><strong>Todo online y con contrato.</strong> Puedes reservar sin visitar el piso y seguir cada paso a través de «Mi alquiler». <a id="lnkDemo" href="../MI_ALQUILER.html?demo=entrada" target="_blank" rel="noopener" style="font-weight:700;white-space:nowrap">Ver un ejemplo →</a></div>' +
'<a class="garbox" href="../GARANTIA.html">' + SELLO + '<span><strong>Garantía Dreams Happen</strong>El piso que ves es el piso que recibes. <span style="text-decoration:underline;font-weight:700">Ver qué cubre →</span></span></a>' +
'</aside></div>' +
'<section class="box elbox" id="bloqueEL" hidden><div class="elcab"><img src="../img/easy-living/easy_living_sello_300.png" alt="Easy Living by Dreams Happen"><div><h2>Servicios Easy Living</h2>' +
'<p id="elTxt">Con este piso puedes contar con Easy Living by Dreams Happen: 36 € por residente y mes.</p></div></div>' +
'<ul class="elgrid"><li><strong>Vivienda equipada</strong>Menaje y textil completos</li><li><strong>Wi-Fi</strong>Alta y activación incluidas</li>' +
'<li><strong>Seguro de hogar</strong>Para las pequeñas incidencias</li><li><strong>Llegada y trámites</strong>Recepción, empadronamiento y cuenta bancaria</li></ul>' +
'<p class="elmy"><strong>MYHOME:</strong> todo tu alquiler en una sola app.</p>' +
'<a class="btn sec" href="../EASY_LIVING.html" style="display:inline-block;padding:12px 22px">Ver todos los servicios →</a></section>' +
'<section class="box trust"><div class="thead"><h2>Cómo saber que somos nosotros</h2><span class="ttel">Llámanos para comprobarlo: <a href="tel:+34604205083">+34 604 20 50 83</a></span></div>' +
'<p style="margin:8px 0 0">Hay anuncios falsos que copian pisos reales. Antes de pagar, comprueba esto:</p><div class="tgrid">' +
'<div><strong>Solo escribimos desde @dreamshappen.es</strong>info@ y reservas@. Cualquier otro email no es nuestro.</div>' +
'<div><strong>Nuestra web y formularios</strong>dreamshappen.es y alquiler.dreamshappen.es</div>' +
'<div><strong>La cuenta es del propietario</strong>La reserva se paga directamente al propietario del piso.</div>' +
'<div class="no"><strong>Nunca te pediremos</strong>Western Union, criptomonedas, tarjetas regalo ni pagar antes de confirmar disponibilidad.</div>' +
'</div></section>' +
'<div class="cta"><div><h2>¿Te queda alguna duda?</h2><p style="margin:6px 0 0">Consulta las <a href="' + FAQ + '">preguntas frecuentes</a>: reserva, fianza, documentación, contrato y entrega de llaves.</p></div>' +
'<a class="btn main dh-res" style="padding:16px 28px" href="' + RESERVA + '">QUIERO RESERVAR</a></div>' +
'</main>' +
'<footer><div class="wrap">DreamsHappen · <a href="mailto:info@dreamshappen.es">info@dreamshappen.es</a> · <a href="tel:+34604205083">+34 604 20 50 83</a> · <a href="https://www.dreamshappen.es/">www.dreamshappen.es</a></div></footer>' +
'<div id="barRes" aria-hidden="true"><div class="wrap"><span class="bp"><strong id="barPrecio"></strong> / mes</span><a class="btn main dh-res" href="' + RESERVA + '">QUIERO RESERVAR</a></div></div>' +
'<div id="avisoAlq" role="dialog" aria-modal="true" aria-labelledby="avisoTit"><div class="caja">' +
'<h3 id="avisoTit">Este piso está ahora alquilado</h3>' +
'<p id="avisoTxt">Ahora mismo hay inquilinos viviendo en él, así que no se pueden realizar visitas: nunca molestamos a nuestros inquilinos.</p>' +
'<p class="dest" id="avisoDest">Puedes reservarlo igualmente online para la fecha en la que queda libre.</p>' +
'<div class="gar" id="avisoGar">Garantía Dreams Happen: si al entregarte las llaves el piso no está como en las fotos y vídeos, te devolvemos el dinero de la reserva. <a href="../GARANTIA.html">Ver la garantía →</a></div>' +
'<a class="btn main" id="avisoRes" href="' + RESERVA + '">QUIERO RESERVAR</a>' +
'<div class="otros" id="avisoOtros" hidden><p class="otit">Pisos disponibles</p><div id="otrosLista"></div><a class="todos" href="./">Ver todos los pisos →</a></div>' +
'<button class="cerrar" type="button">Cerrar</button></div></div>' +
'<div id="vlb" role="dialog" aria-modal="true" aria-label="Vídeos del piso">' +
'<button class="x" aria-label="Cerrar">×</button><button class="p" aria-label="Vídeo anterior">‹</button><button class="n" aria-label="Vídeo siguiente">›</button>' +
'<video controls playsinline preload="metadata"></video><div class="cap"></div></div>' +
'<div id="lb" role="dialog" aria-modal="true" aria-label="Galería de fotos">' +
'<button class="x" aria-label="Cerrar">×</button><button class="p" aria-label="Foto anterior">‹</button><button class="n" aria-label="Foto siguiente">›</button>' +
'<img alt=""><div class="cap"></div></div>';
  }

  function barra() {
    var bar = document.getElementById("barRes"), aside = document.querySelector(".grid aside"), cta = document.querySelector(".cta");
    if (!bar || !aside || !("IntersectionObserver" in window)) return;
    var vis = {};
    function upd() {
      var ver = !vis.aside && !vis.cta && aside.getBoundingClientRect().bottom < 0;
      if (ver) { var pt = document.getElementById("precioTxt"); document.getElementById("barPrecio").textContent = pt ? pt.textContent : ""; }
      bar.classList.toggle("on", ver); bar.setAttribute("aria-hidden", ver ? "false" : "true");
    }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[e.target === aside ? "aside" : "cta"] = e.isIntersecting; }); upd(); });
    io.observe(aside); if (cta) io.observe(cta);
    window.addEventListener("scroll", upd, { passive: true });
  }
  function galeria() {
    var F = D.fotos || [], thumbs = document.getElementById("thumbs"), lb = document.getElementById("lb"), i = 0;
    if (!F.length) return;
    document.getElementById("heroImg").src = F[0].src; document.getElementById("heroImg").alt = F[0].tag;
    document.getElementById("count").textContent = "Ver las " + F.length + " fotos";
    F.forEach(function (f, k) {
      var b = document.createElement("button"); b.setAttribute("aria-label", "Foto " + (k + 1) + ": " + f.tag);
      b.innerHTML = '<img loading="lazy" alt=""><span></span>';
      b.querySelector("img").src = f.src; b.querySelector("span").textContent = f.tag;
      b.onclick = function () { abrir(k); }; thumbs.appendChild(b);
    });
    (D.videos || []).forEach(function (x, k) {
      var b = document.createElement("button"); b.className = "vthumb"; b.setAttribute("aria-label", "Ver vídeo " + (k + 1));
      b.innerHTML = '<img loading="lazy" alt=""><i aria-hidden="true">▶</i><span>Vídeo</span>';
      b.querySelector("img").src = x.poster;
      b.onclick = function () { verVideo(k); };
      thumbs.appendChild(b);
    });
    function ver() { var f = F[i]; lb.querySelector("img").src = f.src; lb.querySelector("img").alt = f.tag; lb.querySelector(".cap").textContent = f.tag + " · " + (i + 1) + " / " + F.length; }
    function abrir(k) { i = k; ver(); lb.classList.add("on"); }
    function cerrar() { lb.classList.remove("on"); }
    document.getElementById("hero").onclick = function () { abrir(0); };
    // «Ver plano» (21/12/2026): solo si alguna foto del anuncio lleva la etiqueta «Plano»; abre la galería en el plano.
    var kp = -1; F.forEach(function (f, k) { if (kp < 0 && /^plano/i.test(String(f.tag || ""))) kp = k; });
    if (kp >= 0) { var pb = document.getElementById("planobtn"); pb.hidden = false; pb.onclick = function () { abrir(kp); };
      // «Ver en 3D» (21/12/2026): si el piso tiene maqueta en planos3d.js, el botón pasa a «Ver en 3D» y abre plano3d.html
      // (allí está también «Plano original»). Si no la tiene, se queda «Ver plano».
      var s3 = document.createElement("script"); s3.src = "planos3d.js?v=" + Date.now().toString().slice(0, 7);
      s3.onload = function () { if ((window.DH_PLANOS3D || {})[REF]) { pb.innerHTML = '<i aria-hidden="true">◈</i>Ver en 3D'; pb.onclick = function () { location.href = "plano3d.html?ref=" + encodeURIComponent(REF); }; } };
      document.head.appendChild(s3); }
    var V = D.videos || [], vlb = document.getElementById("vlb"), vv = vlb.querySelector("video"), j = 0;
    function verVideo(k) { j = (k + V.length) % V.length; vv.pause(); vv.poster = V[j].poster; vv.src = V[j].src; vlb.querySelector(".cap").textContent = "Vídeo " + (j + 1) + " / " + V.length; vlb.querySelector(".p").hidden = vlb.querySelector(".n").hidden = V.length < 2; vlb.classList.add("on"); var pr = vv.play(); if (pr && pr.catch) pr.catch(function () {}); }
    function cerrarVideo() { vv.pause(); vlb.classList.remove("on"); }
    if (document.getElementById("vbtn")) document.getElementById("vbtn").onclick = function () { verVideo(0); };
    vlb.querySelector(".x").onclick = cerrarVideo;
    vlb.querySelector(".p").onclick = function () { verVideo(j - 1); };
    vlb.querySelector(".n").onclick = function () { verVideo(j + 1); };
    vlb.addEventListener("click", function (e) { if (e.target === vlb) cerrarVideo(); });
    document.addEventListener("keydown", function (e) { if (!vlb.classList.contains("on")) return; if (e.key === "Escape") cerrarVideo(); if (e.key === "ArrowRight" && V.length > 1) verVideo(j + 1); if (e.key === "ArrowLeft" && V.length > 1) verVideo(j - 1); });
    lb.querySelector(".x").onclick = cerrar;
    lb.querySelector(".p").onclick = function () { i = (i - 1 + F.length) % F.length; ver(); };
    lb.querySelector(".n").onclick = function () { i = (i + 1) % F.length; ver(); };
    lb.addEventListener("click", function (e) { if (e.target === lb) cerrar(); });
    document.addEventListener("keydown", function (e) { if (!lb.classList.contains("on")) return; if (e.key === "Escape") cerrar(); if (e.key === "ArrowRight") lb.querySelector(".n").click(); if (e.key === "ArrowLeft") lb.querySelector(".p").click(); });
  }

  function subHtml(x) {
    var pz = String(x || "").split(" · "), loc = pz.shift() || "", metro = [], viv = [];
    pz.forEach(function (q) { (/^(metro|cercan|bus|renfe)/i.test(q) ? metro : viv).push(q); });
    var ic = { loc: '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
      metro: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/></svg>',
      viv: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>' };
    function it(k, t) { return t ? '<span class="si si-' + k + '">' + ic[k] + esc(t) + '</span>' : ""; }
    return '<div class="sub">' + it("loc", loc) + it("metro", metro.join(" · ")) + it("viv", viv.join(" · ")) + '</div>';
  }
  var av, b;
  // VISTA DEL PROPIETARIO (27/12/2026): «Cómo reservar» y «Preguntas frecuentes» se ven pero no llevan a
  // ningún sitio (el botón QUIERO RESERVAR funciona como siempre, desde el 27/12 tarde); «Todos los pisos» y «otros pisos» abren también la versión propietario (sin honorarios ni precios de Easy Living).
  var ES_PROP = /[?&]propietario=1/.test(location.search);
  function nada(e) { e.preventDefault(); e.stopImmediatePropagation(); }
  function vistaProp() {
    if (!ES_PROP) return;
    [].forEach.call(document.querySelectorAll('a[href*="quiero-reservar"], a[href*="preguntas-frecuentes"], a[href*="faq.html"]'), function (a) {
      a.removeAttribute("href"); a.removeAttribute("target"); a.style.cursor = "default";
      if (!a.dhNada) { a.dhNada = true; a.addEventListener("click", nada, true); }
    });
    [].forEach.call(document.querySelectorAll('a[href*="#Tipos-de-alojamientos"]'), function (a) { a.setAttribute("href", "./?propietario=1"); });
    // 28/12/2026: reserva, visita/duda y garantía se abren también en versión propietario (dh-prop.js); el logo y el resto de
    // enlaces a la web pública van a la página Propietarios; se ocultan el anuncio de Idealista y el ejemplo de «Mi alquiler».
    [].forEach.call(document.querySelectorAll("a[href]"), function (a) {
      var h = a.getAttribute("href") || "";
      if (/www\.dreamshappen\.es/i.test(h)) { a.setAttribute("href", "https://alquiler.dreamshappen.es/propietarios/"); return; }
      if (/(DATOS_RESERVA|PROPONER_O_PREGUNTAR|GARANTIA)\.html/.test(h) && !/[?&]propietario=1/.test(h)) a.setAttribute("href", h + (h.indexOf("?") >= 0 ? "&" : "?") + "propietario=1");
    });
    ["lnkIdealista", "lnkDemo"].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.setProperty("display", "none", "important"); });
  }
  function abrirAviso(e) { e.preventDefault(); av.classList.add("on"); otros(); }
  // Pisos disponibles para el aviso de piso no disponible (se cargan al abrirlo, una sola vez)
  var otrosHecho = false;
  function otros() {
    if (otrosHecho) return; otrosHecho = true;
    var cargaIdx = window.DH_INDICE ? Promise.resolve() : new Promise(function (ok) {
      var sc = document.createElement("script"); sc.src = "indice.js?v=1"; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
    Promise.all([cargaIdx, fetch(DISP).then(function (r) { return r.json(); })]).then(function (x) {
      var idx = window.DH_INDICE || {}, ps = (x[1] && x[1].pisos) || {}, L = [];
      Object.keys(ps).forEach(function (r) { var v = ps[r]; if (v.e === "D" && r !== String(REF).toUpperCase() && idx[r]) L.push({ r: r, v: v, i: idx[r] }); });
      function k(o) { var m = o.v.t.match(/(\d{2})-(\d{2})-(\d{4})/); return m ? m[3] + m[2] + m[1] : "0"; }
      L.sort(function (a, c) { return k(a) < k(c) ? -1 : k(a) > k(c) ? 1 : 0; });
      if (!L.length) return;
      document.getElementById("otrosLista").innerHTML = L.slice(0, 4).map(function (o) {
        return '<a class="otro" href="' + esc(o.r) + '.html' + (ES_PROP ? '?propietario=1' : '') + '"><img loading="lazy" alt="" src="' + esc(o.i.f) + '"><span><strong>' + esc(o.i.t) + '</strong>' +
          '<em>' + esc(o.v.t.charAt(0) + o.v.t.slice(1).toLowerCase()) + (o.v.p ? ' · ' + eur(o.v.p) + '/mes' : '') + '</em></span></a>';
      }).join("");
      document.getElementById("avisoOtros").hidden = false;
    }).catch(function () {});
  }
  function pintar() {
    function t(id, x) { var e = document.getElementById(id); if (e) e.textContent = x; }
    t("precioTxt", P.alquiler ? eur(P.alquiler) : "Consultar");
    t("fianzaTxt", P.fianza ? eur(P.fianza) : "1 mes");
    t("estanciaTxt", P.estancia || "6 meses");
    var el = P.modalidad === "EASY LIVING";
    var resto = Math.max(0, (P.fianza || 0) - (P.importe || 0));
    document.getElementById("fianzaSub").innerHTML = "<strong>La reserva no es un pago extra: " + (el ? "es una parte de la fianza." : "es la propia fianza.") + "</strong> Se devuelve al finalizar el alquiler, según contrato.";
    t("resLbl", el ? "Tu reserva (30 % de la fianza)" : "Fianza completa: es tu reserva");
    t("resImp", el ? eur(P.importe) : ""); t("restoImp", eur(resto)); document.getElementById("fRestoF").hidden = !(el && resto > 0);
    document.getElementById("plHon").hidden = el; t("honImp", P.alquiler ? eur(P.alquiler) : "1 mes");
    document.getElementById("plWifi").hidden = el;
    // VISTA DEL PROPIETARIO (?propietario=1, se abre desde Mi propiedad, 23/12/2026): sin la línea de honorarios de agencia
    // (texto e importe) y, en Easy Living, sin el precio de 36 € (se queda el servicio). Los enlaces a la página de Easy Living
    // se quitan porque allí sale el precio.
    if (/[?&]propietario=1/.test(location.search)) {
      document.getElementById("plHon").hidden = true;
      var ep = document.getElementById("elPrecio"); if (ep) ep.hidden = true;
      var wp = document.getElementById("wifiPrecio"); if (wp) wp.hidden = true;   // tampoco el precio del Wi-Fi (19 €) en honorarios
      t("elTxt", "Con este piso tus inquilinos cuentan con los servicios Easy Living by Dreams Happen.");
      var inc = document.querySelector("#plEL .elinc2"); if (inc) inc.textContent = "Incluye Wi-Fi, seguro de hogar y menaje.";
      [].forEach.call(document.querySelectorAll('a[href="../EASY_LIVING.html"]'), function (a) { if (a.id === "chipEL") a.removeAttribute("href"); else a.hidden = true; });
    }
    ["chipEL", "plEL", "bloqueEL"].forEach(function (id) { var e = document.getElementById(id); if (e) e.hidden = !el; });
    var ld = document.getElementById("lnkDemo"); if (ld) ld.href = "../MI_ALQUILER.html?demo=entrada" + (el ? "&el=1" : "");
    if (P.hab) { t("habTxt", P.hab); document.getElementById("filaHab").hidden = false; }
    if (P.calle) { t("calleTxt", P.calle); document.getElementById("filaCalle").hidden = false; }
    var li = document.getElementById("lnkIdealista"); if (P.idealista) { li.href = P.idealista; li.hidden = false; } else li.hidden = true;
    var chip = document.getElementById("chipEstado");
    [].forEach.call(document.querySelectorAll(".dh-res"), function (x) { x.removeEventListener("click", abrirAviso); });
    b.removeEventListener("click", abrirAviso);
    if (P.estado === "alquilado") {
      chip.className = "chip no"; chip.textContent = P.larga ? "ALQUILADO LARGA ESTANCIA" : P.hasta ? "ALQUILADO HASTA " + fecha(margen(P.hasta)) : (P.reservado ? "RESERVADO" : "ALQUILADO");
      var conFecha = !!P.hasta && !P.larga, admite = P.admite === "SI";   // ADMITE RESERVA (23/12/2026): un piso alquilado solo admite reservas si se abrió a mano (PERMITIR NUEVA RESERVA)
      t("avisoTit", P.larga ? "Este piso está alquilado en larga estancia" : conFecha ? "Este piso está alquilado hasta el " + fecha(margen(P.hasta)) : "Este piso ya está reservado");
      t("avisoTxt", conFecha && !admite ? "Todavía no admite reservas: el inquilino actual no ha confirmado su salida." : conFecha ? "Ahora mismo hay inquilinos viviendo en él, así que no hacemos visitas: nunca molestamos a nuestros inquilinos." : "Ya no está disponible para nuevas reservas.");
      t("avisoDest", conFecha && admite ? "Puedes reservarlo online para esa fecha, con garantía." : "Mira estos otros pisos disponibles.");
      ["avisoGar", "avisoRes"].forEach(function (id) { document.getElementById(id).hidden = !(conFecha && admite); });
      document.getElementById("lnkOtra").hidden = true;
      t("dispTxt", P.hasta ? "Desde el " + fecha(margen(P.hasta)) : "Consultar");
      t("paso4t", P.hasta ? "· desde el " + fecha(margen(P.hasta)) : "· cuando quede libre");
      [].forEach.call(document.querySelectorAll(".dh-res"), function (x) { x.addEventListener("click", abrirAviso); });
      b.setAttribute("href", "#"); b.removeAttribute("target"); b.setAttribute("role", "button");
      b.addEventListener("click", abrirAviso);
    } else {
      var desde = P.desde && P.desde > hoy() ? P.desde : "";
      t("paso4t", "· tu fecha de entrada");
      chip.className = "chip ok"; chip.textContent = desde ? "DISPONIBLE " + fecha(desde) : "DISPONIBILIDAD INMEDIATA";
      t("dispTxt", desde ? "Desde el " + fecha(desde) : "Inmediata");
      b.removeAttribute("role");
      var conCal = CON_CAL.indexOf(String(REF).toUpperCase()) >= 0;
      if (conCal) { b.href = CAL; b.target = "_blank"; b.rel = "noopener"; } else { b.href = MAIL; b.removeAttribute("target"); }
      document.getElementById("lnkOtra").hidden = !conCal;   // sin calendario el botón ya lleva a «Propón una fecha»
    }
    vistaProp();
  }
  function prueba() {
    var m = location.search.match(/[?&]prueba=([a-z,]+)/); if (!m) return;
    var q = m[1].split(",");
    if (q.indexOf("easyliving") >= 0) { P.modalidad = "EASY LIVING"; P.importe = Math.round(P.alquiler * 0.3); }
    if (q.indexOf("honorarios") >= 0) { P.modalidad = "HONORARIOS"; P.importe = P.fianza; }
    if (q.indexOf("libre") >= 0) { P.estado = "libre"; P.hasta = ""; }
    if (q.indexOf("alquilado") >= 0) { P.estado = "alquilado"; if (!P.hasta) { var d = new Date(); d.setMonth(d.getMonth() + 6); P.hasta = d.toISOString().slice(0, 10); } }
  }
  function airtable() {
    return fetch(PROXY + "v0/appmY7jVeBehY5Mz7/" + encodeURIComponent("CARTERA INMUEBLES") + "?filterByFormula=" +
      encodeURIComponent("{REFERENCIA}='" + REF + "'") + "&maxRecords=1")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var f = d.records && d.records[0] && d.records[0].fields; if (!f) return;
        var sv = function (v) { return v && typeof v === "object" ? v.name : (v || ""); };
        if (f["ALQUILER"]) P.alquiler = +f["ALQUILER"];
        P.fianza = +f["FIANZA"] || P.alquiler;
        P.modalidad = sv(f["MODALIDAD"]) || "HONORARIOS";
        P.importe = +f["IMPORTE RESERVA"] || (P.modalidad === "EASY LIVING" ? P.alquiler * 0.3 : P.fianza);
        P.estancia = sv(f["ESTANCIA MÍNIMA"]) || "6 meses";
        if (f["Nº HAB"]) P.hab = String(f["Nº HAB"]);
        if (f["DIRECCIÓN"]) P.calle = bonita(String(f["DIRECCIÓN"]).split(/\n|,/)[0].trim());
        if (/^https:\/\/(www\.)?idealista\.com\//.test(f["URL ANUNCIO"] || "")) P.idealista = f["URL ANUNCIO"];
        P.admite = sv(f["ADMITE RESERVA"]) || "SI"; var co = (f["Fecha CHECK OUT"] || "").slice(0, 10), conf = sv(f["CONFIRMACION FECHA SALIDA"]) === "SI", bloq = sv(f["RESERVA BLOQUEADA"]) === "SI";
        P.sinMargen = f["PISO NUEVO"] === true;   // lo calcula dh-datos (EMAIL INQUILINO y Fecha CHECK OUT ANTERIOR vacíos y Fecha CHECK IN vacía o futura), sin enviar datos personales
        P.larga = /larga/i.test(P.estancia) || f["LARGA ESTANCIA"] === true;   // también CONTRATO = «LARGA ESTANCIA» (dh-datos lo da como LARGA ESTANCIA: true; 25/12/2026)
        if (P.larga && !/larga/i.test(P.estancia)) P.estancia = "Larga estancia";
        if (P.larga) { P.estado = "alquilado"; P.hasta = ""; P.desde = ""; }   // ESTANCIA MÍNIMA = «Larga estancia» → ALQUILADO LARGA ESTANCIA, sin fecha
        else if (bloq) { P.estado = "alquilado"; P.hasta = ""; P.desde = ""; P.reservado = true; }   // reserva pagada y entrada del nuevo inquilino pendiente (RESERVA BLOQUEADA): RESERVADO, sin QUIERO RESERVAR (23/12/2026)
        else if (co && !conf && co >= hoy()) { P.estado = "alquilado"; P.hasta = co; P.desde = ""; }
        else { P.estado = "libre"; P.hasta = ""; P.desde = co ? margen(co) : ""; }
      })
      .catch(function () {});
  }

  function iniciar() {
    var app = document.getElementById("ficha");
    app.innerHTML = pagina(); app.classList.remove("cargando");
    av = document.getElementById("avisoAlq"); b = document.getElementById("btnVisita");
    var bp = document.getElementById("btnPasos"); if (bp) bp.onclick = function (e) { e.preventDefault(); var o = bp.dataset.o !== "1"; bp.dataset.o = o ? "1" : "0"; [].forEach.call(document.querySelectorAll(".pdet"), function (x) { x.hidden = !o; }); bp.textContent = o ? "Ocultar el detalle" : "Ver el proceso en detalle"; };
    galeria(); pintar(); barra();
    av.querySelector(".cerrar").onclick = function () { av.classList.remove("on"); };
    av.addEventListener("click", function (e) { if (e.target === av) av.classList.remove("on"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") av.classList.remove("on"); });
    airtable().then(function () { prueba(); pintar(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
