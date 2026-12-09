/* subidas.js — DreamsHappen (dic 2026)
   Reduce las fotos en el propio móvil antes de que JotForm las suba y avisa del tamaño máximo.
   - Fotos (jpg, png, heic…): lado largo máx. 2000 px, JPG calidad 0,8. Solo si así pesa menos.
   - PDF y otros archivos: no se tocan; si superan el máximo, se avisa.
   - Los textos van en español; en los formularios con i18n.js se traducen allí (EN + RX).
   No cambia nombres de campo ni lo que recibe Make/Airtable: solo llega el archivo más ligero. */
(function () {
  "use strict";
  var LADO = 2000, CALIDAD = 0.8, MIN_BYTES = 1200 * 1024;
  var PROPIO = "__dhReducido";

  function mb(b) { return (b / 1048576).toFixed(1).replace(".", ","); }
  function maxBytes(input) { var k = parseInt(input.getAttribute("data-file-maxsize"), 10); return (k > 0 ? k : 10240) * 1024; }
  function esFoto(f) { return /^image\//.test(f.type) && !/gif|svg/.test(f.type) || /\.(heic|heif)$/i.test(f.name); }
  function puedeCambiarFiles() { try { return typeof DataTransfer === "function" && !!new DataTransfer().items; } catch (e) { return false; } }

  function caja(input) {
    var li = input.closest("li.form-line") || input.parentNode;
    var c = li.querySelector(".dh-subida");
    if (!c) {
      c = document.createElement("div");
      c.className = "dh-subida";
      c.innerHTML = '<div class="dh-subida-nota"></div><div class="dh-subida-estado" aria-live="polite"></div>';
      var dentro = li.querySelector(".form-input-wide, .form-input") || li;
      dentro.appendChild(c);
    }
    c.querySelector(".dh-subida-nota").textContent = "Máximo " + Math.floor(maxBytes(input) / 1048576) + " MB por archivo. Las fotos del móvil se reducen automáticamente.";
    return c;
  }
  function estado(input, texto, tipo) {
    var e = caja(input).querySelector(".dh-subida-estado");
    e.textContent = texto || "";
    e.className = "dh-subida-estado" + (tipo ? " dh-" + tipo : "");
  }

  function cargar(file) {
    return new Promise(function (ok, ko) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () { ok({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); ko(new Error("no se puede leer")); };
      img.src = url;
    });
  }
  function reducir(file) {
    return cargar(file).then(function (r) {
      var w = r.img.naturalWidth, h = r.img.naturalHeight, k = Math.min(1, LADO / Math.max(w, h));
      if (k === 1 && file.size < MIN_BYTES) { URL.revokeObjectURL(r.url); return file; }
      var cv = document.createElement("canvas");
      cv.width = Math.round(w * k); cv.height = Math.round(h * k);
      var cx = cv.getContext("2d");
      cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
      cx.drawImage(r.img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(r.url);
      return new Promise(function (ok) { cv.toBlob(ok, "image/jpeg", CALIDAD); }).then(function (blob) {
        if (!blob || blob.size >= file.size) return file;
        var nombre = file.name.replace(/\.[^.]+$/, "") + ".jpg";
        return new File([blob], nombre, { type: "image/jpeg", lastModified: Date.now() });
      });
    }).catch(function () { return file; });
  }

  function procesar(input, files, despues) {
    var max = maxBytes(input), antes = 0, ahora = 0, fotos = 0;
    estado(input, "Reduciendo foto…", "info");
    return Promise.all(Array.prototype.map.call(files, function (f) {
      if (!esFoto(f)) return Promise.resolve(f);
      fotos++;
      return reducir(f).then(function (n) { antes += f.size; ahora += n.size; return n; });
    })).then(function (lista) {
      var grandes = lista.filter(function (f) { return f.size > max; });
      if (grandes.length) {
        var g = grandes[0];
        estado(input, "«" + g.name + "» pesa " + mb(g.size) + " MB y el máximo es " + Math.floor(max / 1048576) + " MB. Si es un PDF, comprímelo o haz una foto del documento.", "error");
      } else if (fotos && ahora < antes) {
        estado(input, "Foto reducida: " + mb(antes) + " MB → " + mb(ahora) + " MB", "ok");
      } else {
        estado(input, "");
      }
      despues(lista);
    });
  }

  function poner(input, lista) {
    var dt = new DataTransfer();
    lista.forEach(function (f) { dt.items.add(f); });
    input.files = dt.files;
    input[PROPIO] = true;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    input[PROPIO] = false;
  }

  if (!puedeCambiarFiles()) return; // navegador muy antiguo: JotForm sigue funcionando como siempre

  // Elegir archivo (móvil y ordenador)
  window.addEventListener("change", function (ev) {
    var input = ev.target;
    if (!input || input.type !== "file" || input[PROPIO] || !input.files || !input.files.length) return;
    var hay = Array.prototype.some.call(input.files, esFoto) || Array.prototype.some.call(input.files, function (f) { return f.size > maxBytes(input); });
    if (!hay) { estado(input, ""); return; }
    ev.stopImmediatePropagation();
    var files = Array.prototype.slice.call(input.files);
    procesar(input, files, function (lista) { poner(input, lista); });
  }, true);

  // Arrastrar y soltar en el ordenador
  window.addEventListener("drop", function (ev) {
    var zona = ev.target && ev.target.closest && ev.target.closest("li.form-line");
    var input = zona && zona.querySelector('input[type="file"]');
    var dt = ev.dataTransfer;
    if (!input || !dt || !dt.files || !dt.files.length) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    document.querySelectorAll(".qq-upload-drop-area-active").forEach(function (n) { n.classList.remove("qq-upload-drop-area-active"); });
    procesar(input, Array.prototype.slice.call(dt.files), function (lista) { poner(input, lista); });
  }, true);

  var CSS = ".dh-subida{margin-top:8px;font-size:13px;line-height:1.4}"
    + ".dh-subida-nota{color:#1f5f8b}"
    + ".dh-subida-estado{margin-top:4px;font-weight:600}"
    + ".dh-subida-estado:empty{display:none}"
    + ".dh-info{color:#8a5a00}.dh-ok{color:#1b7a3a}.dh-error{color:#b3261e}";
  function iniciar() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    document.querySelectorAll('input[type="file"]').forEach(caja);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
