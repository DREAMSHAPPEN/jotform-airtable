/* DH VERSIÓN PROPIETARIO (28/12/2026, v=3). Solo actúa si la página se abre con ?propietario=1
   (así llegan los propietarios desde su ficha, el listado y los emails). No cambia campos ni envíos.
   1) Los enlaces a la web pública (www.dreamshappen.es) pasan a la página Propietarios; «Todos los pisos»
      abre el listado en versión propietario; «Cómo reservar», «Quiero reservar» de la web y «Preguntas
      frecuentes» se ven pero no llevan a ningún sitio.
   2) Los enlaces a fichas, listado, garantía, reserva y visita/duda conservan ?propietario=1.
   3) Se ocultan los bloques de texto que mencionan honorarios o Easy Living (y su precio).
   4) En CAMBIO_SUMINISTROS deja una marca para que la página de confirmación enseñe Mi propiedad. */
(function () {
  if (!/[?&]propietario=1/.test(location.search)) return;
  var PROP = "https://alquiler.dreamshappen.es/propietarios/", LISTA = "https://alquiler.dreamshappen.es/pisos/?propietario=1";
  var RE = /honorarios|agency fees?|easy\s*living|36\s*€/i;
  function nada(e) { e.preventDefault(); e.stopImmediatePropagation(); }
  function inerte(a) { a.removeAttribute("href"); a.removeAttribute("target"); a.style.cursor = "default"; if (!a.dhNada) { a.dhNada = true; a.addEventListener("click", nada, true); } }
  function marca(h) { if (/[?&]propietario=1/.test(h)) return h; var p = h.split("#"); return p[0] + (p[0].indexOf("?") >= 0 ? "&" : "?") + "propietario=1" + (p[1] ? "#" + p[1] : ""); }
  function enlaces() {
    [].forEach.call(document.querySelectorAll("a[href]"), function (a) {
      var h = a.getAttribute("href") || "";
      if (/faq(\.html|\/|$)|preguntas-frecuentes|quiero-reservar/i.test(h)) { if (/#privacidad/.test(h)) a.setAttribute("href", marca(h)); else inerte(a); return; }
      if (/www\.dreamshappen\.es/i.test(h)) {
        if (/\/blog\//i.test(h)) return;
        a.setAttribute("href", /viviendas-de-alquiler/i.test(h) ? LISTA : PROP); return;
      }
      if (/(^|\/)(pisos\/|GARANTIA\.html|DATOS_RESERVA\.html|PROPONER_O_PREGUNTAR\.html)/.test(h) && !/[?&]propietario=1/.test(h)) a.setAttribute("href", marca(h));
    });
  }
  function ocultar() {
    if (!document.body) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, L = [];
    while ((n = w.nextNode())) { if (RE.test(n.nodeValue)) L.push(n); }
    L.forEach(function (t) {
      var e = t.parentElement; if (!e || /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(e.tagName)) return;
      var b = e.closest("li.form-line, #dh-el-precio, details") || e.closest("p, li, section, div");
      if (b && b !== document.body) { b.dhOculto = true; b.style.setProperty("display", "none", "important"); }   // se repite: otros bloques de la página reescriben estilos
    });
  }
  function campos() {   // cláusulas que van escritas dentro de un campo del formulario
    [].forEach.call(document.querySelectorAll("textarea, input[type=text]"), function (c) {
      if (!RE.test(c.value || "")) return;
      var b = c.closest("li.form-line") || c; b.dhOculto = true; b.style.setProperty("display", "none", "important");
    });
  }
  function pasar() { try { enlaces(); ocultar(); campos(); } catch (e) {} }
  if (/CAMBIO_SUMINISTROS/i.test(location.pathname)) { try { localStorage.setItem("dhPropSum", String(Date.now())); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasar); else pasar();
  var k = 0, iv = setInterval(function () { pasar(); if (++k > 40) { clearInterval(iv); setInterval(pasar, 2000); } }, 500);   // los formularios pintan texto y enlaces después de cargar
})();
