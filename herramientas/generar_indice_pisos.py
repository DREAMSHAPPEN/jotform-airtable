#!/usr/bin/env python3
"""Genera pisos/indice.js (referencia → título, subtítulo y primera foto) a partir de las fichas pisos/REF.html.
Lo usan el listado alquiler.dreamshappen.es/pisos/ y el aviso «Pisos disponibles» de las fichas (21/12/2026).
Volver a ejecutarlo siempre que se cree, cambie o borre una ficha:  python3 herramientas/generar_indice_pisos.py"""
import re, json, glob, os
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = {}
for f in sorted(glob.glob(os.path.join(raiz, "pisos", "*.html"))):
    ref = os.path.basename(f)[:-5]
    if ref.lower() == "index": continue
    m = re.search(r"var DATOS = (\{.*?\n\});", open(f, encoding="utf-8").read(), re.S)
    if not m: continue
    d = json.loads(m.group(1))
    out[d.get("ref", ref)] = {"t": d.get("titulo", ""), "s": d.get("sub", ""), "f": ((d.get("fotos") or [{}])[0]).get("src", "")}
with open(os.path.join(raiz, "pisos", "indice.js"), "w", encoding="utf-8") as w:
    w.write("/* Generado por herramientas/generar_indice_pisos.py: no editar a mano. */\nwindow.DH_INDICE = " + json.dumps(out, ensure_ascii=False, indent=0) + ";\n")
print(len(out), "pisos en pisos/indice.js")
