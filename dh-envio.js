/* DH ENVÍO (25/12/2026, v=3) — bloque común de todos los formularios. No cambia campos, valores ni el envío.
   Nunca cancela un envío. Los puntos 1 a 3 solo actúan DESPUÉS de pulsar el botón de enviar:
   1) Si JotForm no deja enviar porque falta algo, el botón vuelve a su texto (no se queda en «Please wait...»)
      y encima del botón sale un aviso claro con lo que falta (ES/EN según el idioma de la página).
   2) Si lo que falta son campos que rellena el sistema (solo lectura) y están vacíos, el aviso dice que no han
      cargado los datos del piso y ofrece «Volver a cargar los datos» y un botón de WhatsApp a la agencia con la
      referencia ya escrita.
   3) Si el envío lleva mucho rato en espera sin avanzar, sale un aviso con «Volver a intentar» y WhatsApp.
   4) Si el formulario se abre con la REFERENCIA ya escrita (visita anterior recuperada) y los datos del piso
      bloqueados o vacíos, lanza una vez la búsqueda de la referencia (v=2).
   Respeta el bloqueo de GUARDA REFERENCIA (un botón bloqueado por la referencia sigue bloqueado) y la
   comprobación de firmas (no toca sus avisos). Idioma: document.documentElement.lang (lo pone i18n.js). */
(function () {
  if (window.__dhEnvio) return; window.__dhEnvio = true;
  var WA = "34604205083", ESPERA_MS = 90000;
  var T = {
    es: {
      falta1: "No se ha podido enviar: falta 1 dato.", faltaN: "No se ha podido enviar: faltan {n} datos.",
      revisa: "Revisa lo marcado en rojo y vuelve a pulsar el botón:",
      datos: "No se han cargado los datos del piso.",
      datosX: "Estos datos los rellena el sistema a partir de la REFERENCIA y ahora están vacíos, por eso no se puede enviar. No es un error tuyo.",
      datosRef: "Comprueba que la REFERENCIA del piso es correcta y pulsa «Volver a cargar los datos». Si siguen vacíos, escríbenos por WhatsApp y lo arreglamos.",
      recargar: "Volver a cargar los datos", wa: "Escribir por WhatsApp", ver: "Ver",
      lento: "El envío está tardando más de lo normal.",
      lentoX: "Si has adjuntado fotos o documentos, puede tardar unos minutos: no cierres la página. Si no avanza, pulsa «Volver a intentar» o escríbenos por WhatsApp.",
      reintentar: "Volver a intentar",
      waDatos: "Hola, en el formulario {f} no se cargan los datos del piso{r}. ¿Podéis revisarlo?",
      waLento: "Hola, no consigo enviar el formulario {f}{r}. ¿Podéis ayudarme?", ref: " (referencia {r})", campo: "Campo sin nombre"
    },
    en: {
      falta1: "The form could not be sent: 1 item is missing.", faltaN: "The form could not be sent: {n} items are missing.",
      revisa: "Check the fields marked in red and press the button again:",
      datos: "The flat details have not loaded.",
      datosX: "These details are filled in by the system from the REFERENCE and they are empty right now, which is why the form cannot be sent. It is not your mistake.",
      datosRef: "Check that the flat REFERENCE is correct and press “Reload the details”. If they are still empty, message us on WhatsApp and we will sort it out.",
      recargar: "Reload the details", wa: "Message us on WhatsApp", ver: "Show",
      lento: "Sending is taking longer than usual.",
      lentoX: "If you attached photos or documents it can take a few minutes: do not close the page. If it does not move on, press “Try again” or message us on WhatsApp.",
      reintentar: "Try again",
      waDatos: "Hello, the flat details do not load in the {f} form{r}. Could you check it?",
      waLento: "Hello, I cannot send the {f} form{r}. Could you help me?", ref: " (reference {r})", campo: "Unnamed field"
    }
  };
  function L() { return /^en/i.test(document.documentElement.lang || "") ? T.en : T.es; }
  function form() { return document.querySelector("form.jotform-form"); }
  function visible(el) { return !!el && el.offsetParent !== null; }
  function botones() { var f = form(); return f ? f.querySelectorAll(".form-submit-button:not(.js-new-sacl-button)") : []; }
  function refCampo() {
    var f = form(); if (!f) return null;
    var r = f.querySelector('input[type="text"][name^="q"][name*="eferencia"]'); if (r) return r;
    var ls = f.querySelectorAll("label.form-label"); /* formularios cuyo campo no se llama «referencia» (p. ej. CAMBIO_INQUILINO) */
    for (var i = 0; i < ls.length; i++) if (/^\s*(referencia|reference)\b/i.test(ls[i].textContent || "") && ls[i].htmlFor) { r = document.getElementById(ls[i].htmlFor); if (r && r.tagName === "INPUT") return r; }
    return null;
  }
  function refValor() { var r = refCampo(); return r ? String(r.value || "").replace(/\s+/g, "").toUpperCase() : ""; }
  function etiqueta(li) {
    var l = li.querySelector("label.form-label, .form-label"); if (!l) return L().campo;
    var c = l.cloneNode(true), q = c.querySelectorAll(".form-required, .form-sub-label, small");
    for (var i = 0; i < q.length; i++) q[i].parentNode.removeChild(q[i]);
    return (c.textContent || "").replace(/\s+/g, " ").replace(/\*\s*$/, "").trim() || L().campo;
  }
  function conError() {
    var f = form(), out = []; if (!f) return out;
    var lis = f.querySelectorAll("li.form-line-error");
    for (var i = 0; i < lis.length; i++) if (visible(lis[i])) out.push(lis[i]);
    return out;
  }
  /* ¿El campo con error lo rellena el sistema (solo lectura o bloqueado) y está vacío? */
  function esDatoDelPiso(li) {
    var ins = li.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="number"], textarea'), n = 0;
    for (var i = 0; i < ins.length; i++) {
      var el = ins[i]; if (el.type === "hidden") continue; n++;
      var soloLectura = el.readOnly || el.disabled || /\bform-readonly\b/.test(el.className);
      if (!soloLectura || String(el.value || "").trim()) return false;
    }
    return n > 0;
  }
  function caja() {
    var d = document.getElementById("dh-envio-aviso"); if (d) return d;
    var bs = botones(), b = null;
    for (var i = 0; i < bs.length; i++) if (visible(bs[i])) { b = bs[i]; break; }
    if (!b && bs.length) b = bs[0]; if (!b) return null;
    var w = b.closest(".form-buttons-wrapper") || b.parentNode;
    d = document.createElement("div"); d.id = "dh-envio-aviso"; d.setAttribute("role", "alert"); d.className = "notranslate";
    d.style.cssText = "display:none;box-sizing:border-box;width:100%;margin:0 0 14px;padding:14px 16px;border:2px solid #bb271a;border-radius:10px;background:#fff5f3;color:#5a120b;font:14px/1.45 Arial,Helvetica,sans-serif;text-align:left";
    w.parentNode.insertBefore(d, w); return d;
  }
  function el(tag, txt, css) { var x = document.createElement(tag); if (txt != null) x.textContent = txt; if (css) x.style.cssText = css; return x; }
  function boton(txt, color, fn, href) {
    var x = document.createElement(href ? "a" : "button");
    if (href) { x.href = href; x.target = "_blank"; x.rel = "noopener"; } else { x.type = "button"; x.addEventListener("click", fn); }
    x.textContent = txt;
    x.style.cssText = "display:inline-block;margin:10px 10px 0 0;padding:10px 16px;border:0;border-radius:999px;background:" + color + ";color:#fff;font:700 14px/1.2 Arial,Helvetica,sans-serif;text-decoration:none;cursor:pointer";
    return x;
  }
  function enlaceWA(plantilla) {
    var t = L(), r = refValor(), f = (document.title || "").replace(/\s+/g, " ").trim();
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(plantilla.replace("{f}", f).replace("{r}", r ? t.ref.replace("{r}", r) : ""));
  }
  var estado = null, firmaAviso = ""; /* estado: null | "faltan" | "lento" */
  function ocultar() { var d = document.getElementById("dh-envio-aviso"); if (d) d.style.display = "none"; estado = null; firmaAviso = ""; }
  function pintarFaltan(lis) {
    var d = caja(); if (!d) return; var t = L(); estado = "faltan";
    var piso = [], otros = [], firma = (t === T.en ? "en" : "es") + "|" + refValor();
    for (var i = 0; i < lis.length; i++) { var dp = esDatoDelPiso(lis[i]); (dp ? piso : otros).push(lis[i]); firma += "|" + lis[i].id + (dp ? "*" : "") + etiqueta(lis[i]); }
    if (firma === firmaAviso && d.style.display !== "none") return; /* ya está escrito igual: no se repinta */
    firmaAviso = firma;
    d.textContent = "";
    d.appendChild(el("div", lis.length === 1 ? t.falta1 : t.faltaN.replace("{n}", lis.length), "font-weight:700;font-size:15px;margin:0 0 6px"));
    function lista(arr) {
      var ul = el("ul", null, "margin:6px 0 0;padding:0 0 0 20px");
      arr.forEach(function (li) {
        var it = el("li", null, "margin:2px 0"), a = el("a", etiqueta(li), "color:#5a120b;font-weight:700;text-decoration:underline;cursor:pointer");
        a.setAttribute("role", "button"); a.tabIndex = 0;
        a.addEventListener("click", function () { try { li.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { li.scrollIntoView(); } });
        it.appendChild(a); ul.appendChild(it);
      });
      return ul;
    }
    if (otros.length) { d.appendChild(el("div", t.revisa)); d.appendChild(lista(otros)); }
    if (piso.length) {
      var p = el("div", null, otros.length ? "margin-top:12px;padding-top:10px;border-top:1px solid #e3b5ae" : "");
      p.appendChild(el("div", t.datos, "font-weight:700"));
      p.appendChild(lista(piso));
      p.appendChild(el("div", t.datosX, "margin-top:6px"));
      p.appendChild(el("div", t.datosRef, "margin-top:6px"));
      p.appendChild(boton(t.recargar, "#C84E16", recargar));
      p.appendChild(boton(t.wa, "#1E7A46", null, enlaceWA(t.waDatos)));
      d.appendChild(p);
    }
    d.style.display = "";
  }
  function pintarLento() {
    var d = caja(); if (!d) return; var t = L(); estado = "lento"; firmaAviso = "";
    d.textContent = "";
    d.appendChild(el("div", t.lento, "font-weight:700;font-size:15px;margin:0 0 6px"));
    d.appendChild(el("div", t.lentoX));
    d.appendChild(boton(t.reintentar, "#C84E16", function () { restaurarBotones(); ocultar(); }));
    d.appendChild(boton(t.wa, "#1E7A46", null, enlaceWA(t.waLento)));
    d.style.display = "";
  }
  /* Vuelve a lanzar la búsqueda de la referencia (el mismo evento que al escribirla) */
  function recargar() {
    var r = refCampo(); if (!r) return;
    r.dispatchEvent(new Event("input", { bubbles: true }));
    try { r.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
    setTimeout(function () { if (estado === "faltan") { var e = conError(); if (!e.length) ocultar(); } }, 4000);
  }
  /* El botón vuelve a su texto. Si GUARDA REFERENCIA o el autorrelleno lo tienen bloqueado (cursor
     not-allowed), sigue bloqueado: aquí solo se deshace el «Please wait...» de JotForm. */
  function restaurarBotones() {
    var bs = botones(), i, b, habia = false, espera = (window.JotForm && JotForm.texts && JotForm.texts.pleaseWait) || "";
    for (i = 0; i < bs.length; i++) if (/\blastDisabled\b/.test(bs[i].className)) habia = true;
    if (!habia) return;
    try { if (window.JotForm && typeof JotForm.enableButtons === "function") JotForm.enableButtons(); } catch (e) {}
    setTimeout(function () {
      for (i = 0; i < bs.length; i++) {
        b = bs[i];
        if (/\blastDisabled\b/.test(b.className) || (espera && b.innerHTML === espera)) {
          var viejo = b.oldText || b.oldText2; if (viejo && b.innerHTML !== viejo) b.innerHTML = viejo;
          b.classList.remove("lastDisabled"); b.disabled = false;
        }
        if (b.style.cursor === "not-allowed") b.disabled = true;
      }
    }, 60);
  }
  var enviando = false, intento = 0, relojLento = null;
  function trasIntento() {
    var mio = ++intento; clearTimeout(relojLento);
    [80, 500, 1500, 3500].forEach(function (ms) {
      setTimeout(function () {
        if (mio !== intento) return;
        var e = conError();
        if (e.length) { restaurarBotones(); pintarFaltan(e); }
        else if (estado === "faltan") ocultar();
      }, ms);
    });
    relojLento = setTimeout(function () {
      if (mio !== intento || enviando || conError().length) return;
      var bs = botones(), colgado = false;
      for (var i = 0; i < bs.length; i++) if (visible(bs[i]) && /\blastDisabled\b/.test(bs[i].className)) colgado = true;
      if (colgado) pintarLento();
    }, ESPERA_MS);
  }
  /* Solo escucha (fase de captura, en document): nunca cancela ni para la propagación */
  document.addEventListener("submit", function (e) { var f = form(); if (f && e.target === f) trasIntento(); }, true);
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".form-submit-button") : null, f = form();
    if (b && f && f.contains(b) && !/\bjs-new-sacl-button\b/.test(b.className)) trasIntento();
  }, true);
  window.addEventListener("pagehide", function () { enviando = true; });
  window.addEventListener("beforeunload", function () { enviando = true; });
  /* 4) ARRANQUE CON LA REFERENCIA YA PUESTA (v=2). Si al abrir el formulario la REFERENCIA ya viene escrita sin
     que nadie la haya tecleado (JotForm recupera lo escrito en una visita anterior, el navegador restaura la
     página, autocompletar…), GUARDA REFERENCIA la da por buena y activa el botón, pero el autorrelleno no se
     lanza: los datos del piso se quedan bloqueados (o vacíos) y JotForm no deja enviar. Aquí se lanza UNA vez
     la misma búsqueda que al escribir la referencia, solo si nadie la ha lanzado ya y los datos del piso
     siguen bloqueados o vacíos. */
  var refTecleada = false;
  document.addEventListener("input", function (e) { var r = refCampo(); if (r && e.target === r) refTecleada = true; }, true);
  function datosSinCargar() {
    var f = form(); if (!f) return false;
    var ins = f.querySelectorAll('li.form-line input[type="text"], li.form-line input[type="email"], li.form-line textarea'), r = refCampo();
    for (var i = 0; i < ins.length; i++) {
      var x = ins[i]; if (x === r) continue;
      if (x.disabled && x.style.opacity === "0.4") return true; /* bloqueado por el autorrelleno */
      if (/_direccion/i.test(x.name || "") && (x.readOnly || /\bform-readonly\b/.test(x.className)) && !String(x.value || "").trim()) return true; /* DIRECCIÓN de solo lectura vacía */
    }
    return false;
  }
  function arranque() {
    if (refTecleada) return;
    var r = refCampo(); if (!r || r.disabled || String(r.value || "").replace(/\s+/g, "").length < 2) return;
    if (!datosSinCargar()) return;
    r.dispatchEvent(new Event("input", { bubbles: true })); /* pone refTecleada = true: no se repite */
  }
  /* Lo tecleado (o lo que JotForm recupera) ANTES de terminar de cargar la página no cuenta: el autorrelleno
     empieza a escuchar al terminar la carga, así que esa referencia tampoco se ha buscado (v=3). */
  window.addEventListener("load", function () { refTecleada = false; [2000, 4500, 8000].forEach(function (ms) { setTimeout(arranque, ms); }); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { refTecleada = false; setTimeout(arranque, 800); } }); /* vuelta atrás del navegador */

  /* Al corregir un campo, el aviso se pone al día (o se quita si ya no falta nada) */
  var relojCambio = null;
  function alCambiar() {
    if (estado !== "faltan") return; clearTimeout(relojCambio);
    relojCambio = setTimeout(function () { if (estado !== "faltan") return; var e = conError(); if (e.length) pintarFaltan(e); else ocultar(); }, 700);
  }
  document.addEventListener("change", alCambiar, true);
  document.addEventListener("input", alCambiar, true);
  /* Si se cambia el idioma con el aviso a la vista, se vuelve a escribir en el idioma nuevo */
  try {
    new MutationObserver(function () {
      if (estado === "faltan") { var e = conError(); if (e.length) pintarFaltan(e); else ocultar(); }
      else if (estado === "lento") pintarLento();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  } catch (e) {}
})();
