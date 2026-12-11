/*  DH-DATOS · Intermediario entre los formularios de GitHub y Airtable (DreamsHappen)
    Cuenta de Cloudflare: info@dreamshappen.es (alta el 09/12/2026). URL: https://dh-datos.curly-math-056c.workers.dev
    - El token de Airtable vive SOLO aquí, como secreto AIRTABLE_TOKEN (Settings → Variables).
    - Cada formulario recibe únicamente los campos de su lista (REGLAS).
    - Solo responde a páginas de https://dreamshappen.github.io y solo a búsquedas por REFERENCIA.
    - VERIFICACION_PERFIL_SOLVENCIA (solo Juan) exige además la clave secreta CLAVE_SOLVENCIA.
    Ruta: /f/<FORMULARIO>/v0/<base>/<tabla>?filterByFormula=...&fields[]=...   (mismo formato que la API de Airtable)
*/
const ORIGEN = "https://dreamshappen.github.io";
const BASE = "appmY7jVeBehY5Mz7";
const TABLAS = { "tbl9wuiEnrJ6lUFDz": "CARTERA INMUEBLES", "tbl9OnyTXRlNl0SA4": "DATOS INQUILINOS", "tblDEOgGd0gJ1sFGb": "DOCUMENTACION INQUILINOS" };
const REGLAS = {
"AGENCIA_AL_INQUILINO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL INQUILINO ANTERIOR","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"AGENCIA_AL_PROPIETARIO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"ALTA_PROPIEDAD":{"CARTERA INMUEBLES":["DIRECCIÓN","REFERENCIA"]},
"APROBAR_PRESUPUESTO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"AUTORIZACION_COMERCIALIZACION":{"CARTERA INMUEBLES":["BANCO","DIRECCIÓN","DNI P1","DNI P2","DNI P3","EMAIL P1","EMAIL P2","EMAIL P3","IBAN","NOMBRE P1","NOMBRE P2","NOMBRE P3","REFERENCIA","SWIFT/BIC","TITULAR PROPIEDAD"]},
"CALCULAR_DEVOLUCION_FIANZA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO ANTERIOR","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"CAMBIO_SUMINISTROS":{"CARTERA INMUEBLES":["DIRECCIÓN","Nº CUPS GAS","Nº CUPS LUZ","REFERENCIA"]},
"CHECK-IN":{"CARTERA INMUEBLES":["COMPAÑIA SUMINISTRADORA GAS","COMPAÑIA SUMINISTRADORA LUZ","DIRECCIÓN","DNI TITULAR GAS","DNI TITULAR LUZ","EMAIL P1","EMAIL P2","EMAIL P3","FACTURA GAS","FACTURA LUZ","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","NOMBRE TITULAR GAS","NOMBRE TITULAR LUZ","Nº CUPS GAS","Nº CUPS LUZ","REFERENCIA"]},
"CHECK-OUT":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","Nº CUPS GAS","Nº CUPS LUZ","REFERENCIA"]},
"COMUNICAR_INCIDENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"CONFIRMAR_FECHA_ENTRADA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"CAMBIO_INQUILINO":{"CARTERA INMUEBLES":["DIRECCIÓN","Fecha CHECK OUT","REFERENCIA"],"DATOS INQUILINOS":["INQUILINO","REFERENCIA"]},
"CONFIRMAR_FECHA_SALIDA":{"CARTERA INMUEBLES":["DIRECCIÓN","Fecha CHECK OUT","NO RENOVAR","REFERENCIA"]},
"CONTACTO_PROPIEDAD":{"CARTERA INMUEBLES":["DIRECCIÓN","REFERENCIA"]},
"DATOS_CONTRATO":{"CARTERA INMUEBLES":["ALQUILER","ALQUILER LETRA","BANCO","COMPAÑIA SUMINISTRADORA GAS","COMPAÑIA SUMINISTRADORA LUZ","DIRECCIÓN","DIRECCIÓN P1","DIRECCIÓN P2","DIRECCIÓN P3","DNI P1","DNI P2","DNI P3","DNI TITULAR GAS","DNI TITULAR LUZ","EMAIL P1","EMAIL P2","EMAIL P3","FOTO ANUNCIO","IBAN","NOMBRE P1","NOMBRE P2","NOMBRE P3","NOMBRE TITULAR GAS","NOMBRE TITULAR LUZ","Nº CUPS GAS","Nº CUPS LUZ","REF. CATASTRAL","REFERENCIA","SWIFT/BIC","TELÉFONO P1","TELÉFONO P2","TELÉFONO P3","TITULAR PROPIEDAD","URL ANUNCIO"]},
"DATOS_RESERVA":{"CARTERA INMUEBLES":["AGENTE","ALQUILER","BANCO","DIRECCIÓN","DNI P1","EMAIL P1","EMAIL P2","EMAIL P3","FOTO ANUNCIO","IBAN","NOMBRE P1","REF. CATASTRAL","REFERENCIA","SWIFT/BIC","TITULAR PROPIEDAD","URL ANUNCIO"]},
"DATOS_SUMINISTROS":{"CARTERA INMUEBLES":["DIRECCIÓN","REFERENCIA"]},
"DEVOLUCION_DE_FIANZA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","Fecha CHECK OUT","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"DOCUMENTACION_CONTRATO":{"CARTERA INMUEBLES":["DIRECCIÓN","FOTO ANUNCIO","REFERENCIA","URL ANUNCIO"]},
"ENVIAR_INCIDENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"ENVIAR_PRESUPUESTO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"ENVIO_SUMINISTROS":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"FINALIZAR_INCIDENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"INFORMAR_INQUILINO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL INQUILINO ANTERIOR","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"INFORMAR_PROPIETARIO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"INQUILINO_A_LA_AGENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"LIQUIDACION":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"MODIFICAR_DATOS":{"CARTERA INMUEBLES":["DIRECCIÓN","REFERENCIA"]},
"PAGO_RESERVA":{"CARTERA INMUEBLES":["AGENTE","ALQUILER","AUTORIZACION FIRMADA","BANCO","BANCO AGENCIA","CERTIFICADO TITULARIDAD","DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","FIRMANTE AUTORIZACION","FOTO ANUNCIO","IBAN","IBAN AGENCIA","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","NOMBRE P1","REFERENCIA","SWIFT/BIC","SWIFT/BIC AGENCIA","TITULAR PROPIEDAD","URL ANUNCIO"]},
"RESCISION":{"CARTERA INMUEBLES":["DIRECCIÓN","DNI P1","DNI P2","DNI P3","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","NOMBRE P1","NOMBRE P2","NOMBRE P3","REFERENCIA"]},
"RESCISION_SALIENTE":{"CARTERA INMUEBLES":["DIRECCIÓN","DNI P1","DNI P2","DNI P3","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","NOMBRE P1","NOMBRE P2","NOMBRE P3","REFERENCIA"]},
"RESOLVEMOS_TUS_DUDAS":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL HASTA CHECK IN","REFERENCIA"]},
"RESOLVER_INCIDENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"RESUELVE_TUS_DUDAS":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL HASTA CHECK IN","Fecha CHECK IN","REFERENCIA"],"DATOS INQUILINOS":["FECHA ENTRADA","REFERENCIA"]},
"REVISION_LIMPIEZA_ALBARAN":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"REVISION_Y_LIMPIEZA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"SOLICITUD_SUMINISTROS":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"VERIFICACION_PERFIL_SOLVENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","REFERENCIA"],"DOCUMENTACION INQUILINOS":["AVALISTA NOMBRE","AVALISTA RELACIÓN","CENTRO DE ESTUDIOS","DOCUMENTO APORTADO","ESPECIFICAR MOTIVO","FECHA ENVÍO","INQUILINO","MOTIVO","NOMBRE DE EMPRESA","REFERENCIA","SOLVENCIA","USADO EN INFORME"]}
};
const MAX_REG = { "CARTERA INMUEBLES": 1, "DATOS INQUILINOS": 10, "DOCUMENTACION INQUILINOS": 40 };
const LIMITE_MIN = 60, LIMITE_REFS_HORA = 40;   // por IP (aproximado)
const visitas = new Map();

function cabeceras(extra) {
  return Object.assign({ "Access-Control-Allow-Origin": ORIGEN, "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-DH-Clave", "Vary": "Origin", "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8" }, extra || {});
}
function resp(estado, obj) { return new Response(JSON.stringify(obj), { status: estado, headers: cabeceras() }); }
function limpiaRef(r) { r = (r || "").toUpperCase().replace(/\s+/g, ""); return /^[A-Z0-9_.\-\/]{2,20}$/.test(r) ? r : null; }

function demasiadas(ip, ref) {
  const ahora = Date.now(); let v = visitas.get(ip);
  if (!v || ahora - v.inicio > 3600000) { v = { inicio: ahora, min: ahora, n: 0, refs: new Set() }; visitas.set(ip, v); }
  if (ahora - v.min > 60000) { v.min = ahora; v.n = 0; }
  v.n++; if (ref) v.refs.add(ref);
  if (visitas.size > 5000) visitas.clear();
  return v.n > LIMITE_MIN || v.refs.size > LIMITE_REFS_HORA;
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cabeceras() });
    if (req.method !== "GET") return resp(405, { error: "Método no permitido" });
    const origen = req.headers.get("Origin");
    if (origen && origen !== ORIGEN) return resp(403, { error: "Origen no permitido" });

    const url = new URL(req.url);
    // /f/<FORM>[/k/<clave>]/v0/<base>/<tabla>
    const m = url.pathname.match(/^\/f\/([A-Za-z0-9_\-]+)(?:\/k\/([^\/]+))?\/v0\/([^\/]+)\/([^\/]+)\/?$/);
    if (!m) return resp(404, { error: "Ruta no válida" });
    const form = m[1], clave = m[2] ? decodeURIComponent(m[2]) : (req.headers.get("X-DH-Clave") || "");
    if (m[3] !== BASE) return resp(403, { error: "Base no permitida" });
    let tabla = decodeURIComponent(m[4]); tabla = TABLAS[tabla] || tabla;
    const regla = REGLAS[form];
    if (!regla || !regla[tabla]) return resp(403, { error: "Tabla no permitida para este formulario" });
    if (tabla === "DOCUMENTACION INQUILINOS" && (!env.CLAVE_SOLVENCIA || clave !== env.CLAVE_SOLVENCIA))
      return resp(401, { error: "Falta la clave de acceso" });

    // Solo búsquedas por REFERENCIA: se extrae la referencia y se rehace la fórmula aquí
    const f = url.searchParams.get("filterByFormula") || "";
    const mr = f.match(/\{?REFERENCIA\}?\s*=\s*'([^']*)'/);
    const ref = mr ? limpiaRef(mr[1]) : null;
    if (!ref) return resp(400, { error: "Referencia no válida" });
    const ip = req.headers.get("CF-Connecting-IP") || "?";
    if (demasiadas(ip, ref)) return resp(429, { error: "Demasiadas consultas. Inténtalo más tarde." });

    let formula = "{REFERENCIA}='" + ref + "'";
    if (tabla === "DATOS INQUILINOS") formula = "AND(" + formula + ",{CHECK IN HECHO})";
    if (tabla === "DOCUMENTACION INQUILINOS") {
      const md = f.match(/DATEADD\(NOW\(\),\s*-(\d{1,3}),\s*'days'\)/); const dias = md ? Math.min(+md[1], 365) : 60;
      formula = "AND(" + formula + ", NOT({USADO EN INFORME}), IS_AFTER({FECHA ENVÍO}, DATEADD(NOW(), -" + dias + ", 'days')))";
    }
    const permitidos = regla[tabla];
    let pedidos = url.searchParams.getAll("fields[]").filter(x => permitidos.includes(x));
    if (!pedidos.length) pedidos = permitidos;
    const max = Math.min(+(url.searchParams.get("maxRecords") || MAX_REG[tabla]) || MAX_REG[tabla], MAX_REG[tabla]);

    const q = new URLSearchParams();
    q.set("filterByFormula", formula); q.set("maxRecords", String(max));
    pedidos.forEach(x => q.append("fields[]", x));
    if (tabla === "DOCUMENTACION INQUILINOS") { q.set("sort[0][field]", "FECHA ENVÍO"); q.set("sort[0][direction]", "asc"); }
    const r = await fetch("https://api.airtable.com/v0/" + BASE + "/" + encodeURIComponent(tabla) + "?" + q.toString().replace(/\+/g, "%20"),
      { headers: { "Authorization": "Bearer " + env.AIRTABLE_TOKEN } });
    if (!r.ok) return resp(502, { error: "Airtable respondió " + r.status });
    const d = await r.json();
    const records = (d.records || []).map(x => {
      const fl = {}; for (const k of pedidos) if (x.fields && k in x.fields) fl[k] = x.fields[k];
      return { id: x.id, createdTime: x.createdTime, fields: fl };
    });
    return resp(200, { records });
  }
};
