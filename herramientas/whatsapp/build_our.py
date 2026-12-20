# Genera our.html (app OUR) y enviar.html (redirige a OUR › Formularios) a partir de enlaces.py,
# e imprime el bloque FORMS para la pestaña Formularios del PANEL POR REFERENCIA.
# Uso: python3 herramientas/whatsapp/build_our.py
import os, sys, json
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(os.path.join(H, '..', '..'))
sys.path.insert(0, H)
import enlaces as E

d = E.data()
tpl = open(os.path.join(H, 'our_tpl.html'), encoding='utf-8').read()
open(os.path.join(R, 'our.html'), 'w', encoding='utf-8').write(tpl.replace('/*DATA*/null', json.dumps(d, ensure_ascii=False)))

# enviar.html: se mantiene la dirección (y su vista previa) pero abre OUR en Formularios con la misma referencia
open(os.path.join(R, 'enviar.html'), 'w', encoding='utf-8').write('''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>OUR · DreamsHappen</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="DreamsHappen">
<meta property="og:title" content="OUR · Plataforma de la agencia">
<meta property="og:description" content="Todos los enlaces de DreamsHappen, listos para enviar por WhatsApp o email.">
<meta property="og:image" content="https://alquiler.dreamshappen.es/og/formularios.jpg">
<!-- La app ENVIAR (20/12/2026) es ahora la pestaña Formularios de OUR (our.html). Generado por herramientas/whatsapp/build_our.py -->
<script>location.replace("our.html"+location.search+"#form")</script>
</head><body><p><a href="our.html#form">Abrir OUR · Formularios</a></p></body></html>
''')

# Bloque para el PANEL POR REFERENCIA (misma estructura y nombres)
GH = 'https://alquiler.dreamshappen.es/'
NOTE = {"inq": "para enviárselos o rellenarlos por él", "int": "para quien busca piso", "prop": "", "age": "los que rellenáis Olga y tú"}
CC = {"inq": "inq", "int": "pag", "prop": "prop", "age": "age"}
def ref_of(k):
    it = E.items[k]
    if k == 'FICHA': return 'pisos/'
    if it['ref'] and it['u'] == GH + k + '.html': return k
    return it['u']
forms = [{"who": n, "c": CC[i], "note": NOTE[i], "groups": [[g, [[E.items[k]['t'] + (" · pisos/REFERENCIA.html" if k == 'FICHA' else ""), ref_of(k)] for k in ks]] for g, ks in G]} for i, n, c, G in E.SECS]
open(os.path.join(H, 'panel_forms.json'), 'w', encoding='utf-8').write(json.dumps(forms, ensure_ascii=False))
print('our.html y enviar.html generados ·', len(E.items), 'enlaces · panel_forms.json listo')
