/*  DH-DATOS · Intermediario entre los formularios de GitHub y Airtable (DreamsHappen)
    Cuenta de Cloudflare: info@dreamshappen.es (alta el 09/12/2026). URL: https://dh-datos.curly-math-056c.workers.dev
    - El token de Airtable vive SOLO aquí, como secreto AIRTABLE_TOKEN (Settings → Variables).
    - Cada formulario recibe únicamente los campos de su lista (REGLAS).
    - FICHA (19/12/2026): fichas de pisos de GitHub (pisos/REF.html): precio, disponibilidad y reserva al día, sin datos personales.
    - Solo responde a páginas de https://dreamshappen.github.io y https://alquiler.dreamshappen.es (19/12/2026, dirección propia) y solo a búsquedas por REFERENCIA.
    - VERIFICACION_PERFIL_SOLVENCIA (solo Juan) exige además la clave secreta CLAVE_SOLVENCIA.
    Ruta: /f/<FORMULARIO>/v0/<base>/<tabla>?filterByFormula=...&fields[]=...   (mismo formato que la API de Airtable)
    Ruta: /estado?c=<CÓDIGO>  o  /estado?ref=<REFERENCIA>[&t=entrada|salida] (desde 16/12)  (página «Mi alquiler», MI_ALQUILER.html, desde 14/12/2026). Busca el código en CÓDIGO ENTRADA
          o CÓDIGO SALIDA de CARTERA INMUEBLES y devuelve solo los pasos y fechas: nunca nombres, DNI, emails, teléfonos ni importes.
          Devuelve también easyLiving (true si MODALIDAD = EASY LIVING) para mostrar el enlace a EASY_LIVING.html (16/12/2026).
    Ruta: /myhome?ref=<REFERENCIA>&email=<EMAIL> (20/12/2026): portal My Home (myhome/index.html). Solo con el email de un inquilino actual.
    Ruta: /mipropiedad?ref=<REFERENCIA>&email=<EMAIL> (23/12/2026): portal Mi propiedad (mipropiedad/index.html). /myproperty queda solo como alias mientras se publica el cambio. Solo con EMAIL P1/P2/P3 del piso.
          Lee también la tabla CONTRATOS (el token debe poder leerla: es de solo lectura de toda la base DH).
*/
const ORIGENES = ["https://dreamshappen.github.io", "https://alquiler.dreamshappen.es", "https://www.dreamshappen.es", "https://dreamshappen.es"];
const ORIGEN = ORIGENES[0];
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
"CONFIRMAR_FECHA_SALIDA":{"CARTERA INMUEBLES":["DIRECCIÓN","Fecha CHECK OUT","MODALIDAD","NO RENOVAR","REFERENCIA"]},
"CONTACTO_PROPIEDAD":{"CARTERA INMUEBLES":["DIRECCIÓN","REFERENCIA"]},
"DATOS_CONTRATO":{"CARTERA INMUEBLES":["ALQUILER","ALQUILER LETRA","BANCO","COMPAÑIA SUMINISTRADORA GAS","COMPAÑIA SUMINISTRADORA LUZ","DIRECCIÓN","DIRECCIÓN P1","DIRECCIÓN P2","DIRECCIÓN P3","DNI P1","DNI P2","DNI P3","DNI TITULAR GAS","DNI TITULAR LUZ","EMAIL P1","EMAIL P2","EMAIL P3","FOTO ANUNCIO","IBAN","NOMBRE P1","NOMBRE P2","NOMBRE P3","NOMBRE TITULAR GAS","NOMBRE TITULAR LUZ","Nº CUPS GAS","Nº CUPS LUZ","REF. CATASTRAL","REFERENCIA","SWIFT/BIC","TELÉFONO P1","TELÉFONO P2","TELÉFONO P3","TITULAR PROPIEDAD","URL ANUNCIO","MODALIDAD"]},
"ANUNCIO":{"CARTERA INMUEBLES":["ALQUILER","ASCENSOR","BAJA","BAÑOS","DIRECCIÓN","ESTANCIA MÍNIMA","EXTERIOR / INTERIOR","EXTRAS","FIANZA","METRO / ZONA","METROS CUADRADOS","MODALIDAD","NOMBRE TARJETA","Nº HAB","PLANTA","PUNTOS FUERTES","REFERENCIA","URL ANUNCIO","VÍDEO TIKTOK"]},
"FICHA":{"CARTERA INMUEBLES":["ALQUILER","CONFIRMACION FECHA SALIDA","DIRECCIÓN","ESTANCIA MÍNIMA","FIANZA","Fecha CHECK OUT","IMPORTE RESERVA","MODALIDAD","Nº HAB","REFERENCIA","RESERVA BLOQUEADA","ADMITE RESERVA","URL ANUNCIO"]},
"DATOS_RESERVA":{"CARTERA INMUEBLES":["AGENTE","ALQUILER","BANCO","DIRECCIÓN","DNI P1","EMAIL P1","EMAIL P2","EMAIL P3","FOTO ANUNCIO","IBAN","IMPORTE RESERVA","MODALIDAD","NOMBRE P1","REF. CATASTRAL","REFERENCIA","RESERVA BLOQUEADA","ADMITE RESERVA","SWIFT/BIC","TITULAR PROPIEDAD","URL ANUNCIO"]},
"DATOS_SUMINISTROS":{"CARTERA INMUEBLES":["DIRECCIÓN","REFERENCIA"]},
"DEVOLUCION_DE_FIANZA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","Fecha CHECK OUT","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"DOCUMENTACION_CONTRATO":{"CARTERA INMUEBLES":["DIRECCIÓN","EASY LIVING POR RESIDENTE","FOTO ANUNCIO","MESES EASY LIVING","MODALIDAD","REFERENCIA","URL ANUNCIO"]},
"ENVIAR_INCIDENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"ENVIAR_PRESUPUESTO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"ENVIO_SUMINISTROS":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"FINALIZAR_INCIDENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"INFORMAR_INQUILINO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL INQUILINO","EMAIL INQUILINO ANTERIOR","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"INFORMAR_PROPIETARIO":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"INQUILINO_A_LA_AGENCIA":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"LIQUIDACION":{"CARTERA INMUEBLES":["DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"LIQUIDACION_CHECK-IN_PROPIETARIO":{"CARTERA INMUEBLES":["ALQUILER","DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","FIANZA","FIANZA PENDIENTE","Fecha CHECK IN","Fecha CHECK OUT","HON","IMPORTE RESERVA","MODALIDAD","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","REFERENCIA"]},
"PROPUESTA_PROPIETARIO":{"CARTERA INMUEBLES":["ALQUILER","AUTORIZACION FIRMADA","DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","Fecha CHECK OUT","HON","NAME P1","NAME P2","NAME P3","NO RENOVAR","Nº HAB","REFERENCIA"]},
"MODIFICAR_DATOS":{"CARTERA INMUEBLES":["DIRECCIÓN","REFERENCIA"]},
"PAGO_RESERVA":{"CARTERA INMUEBLES":["AGENTE","ALQUILER","AUTORIZACION FIRMADA","BANCO AGENCIA","BANCO","CERTIFICADO TITULARIDAD","DIRECCIÓN","EMAIL P1","EMAIL P2","EMAIL P3","FIRMANTE AUTORIZACION","FOTO ANUNCIO","IBAN AGENCIA","IBAN","IMPORTE RESERVA","MODALIDAD","NAME P1","NAME P2","NAME P3","NOMBRE AGENTE","NOMBRE P1","REFERENCIA","RESERVA BLOQUEADA","ADMITE RESERVA","SWIFT/BIC AGENCIA","SWIFT/BIC","TITULAR PROPIEDAD","URL ANUNCIO"]},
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


// ───────── «Mi alquiler» (14/12/2026) ─────────
const DIA = 86400000;
function hoyMadrid() { return new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Madrid" })).toISOString().slice(0, 10); }
function sel(v) { return v && typeof v === "object" ? v.name : (v || ""); }
// 25/12/2026 · LARGA ESTANCIA: CONTRATO = «LARGA ESTANCIA» = piso alquilado sin fecha de salida (su Fecha CHECK OUT 01/01/2028 no es real: nunca se enseña).
// PISO NUEVO: sin inquilino todavía (EMAIL INQUILINO y Fecha CHECK OUT ANTERIOR vacíos y Fecha CHECK IN vacía o futura): su Fecha CHECK OUT es la
// disponibilidad que indicó Juan en el alta y se enseña tal cual, sin el margen de + 7 días (que es solo para pisos de los que sale un inquilino).
function esLargaMarca(f) { return /^\s*LARGA ESTANCIA/i.test(String(f["CONTRATO"] || "")); }
function esPisoNuevo(f, hoy) { const ci = String(f["Fecha CHECK IN"] || "").slice(0, 10); return !esLargaMarca(f) && !String(f["EMAIL INQUILINO"] || "").trim() && !f["Fecha CHECK OUT ANTERIOR"] && (!ci || ci > hoy); }
const EXTRA_FICHA = ["CONTRATO", "EMAIL INQUILINO", "Fecha CHECK OUT ANTERIOR", "Fecha CHECK IN"];   // se leen para calcular las dos marcas; NUNCA se devuelven
async function at(env, tabla, formula, campos, extra) {
  const q = new URLSearchParams(); q.set("filterByFormula", formula); q.set("maxRecords", "50");
  campos.forEach(x => q.append("fields[]", x)); if (extra) for (const k in extra) q.set(k, extra[k]);
  const r = await fetch("https://api.airtable.com/v0/" + BASE + "/" + encodeURIComponent(tabla) + "?" + q.toString().replace(/\+/g, "%20"),
    { headers: { "Authorization": "Bearer " + env.AIRTABLE_TOKEN } });
  if (!r.ok) throw new Error("Airtable " + r.status);
  return ((await r.json()).records || []).map(x => x.fields || {});
}
async function estado(url, env, ip) {
  let c = (url.searchParams.get("c") || "").trim();
  // Entrada por REFERENCIA (16/12/2026): /estado?ref=HE4A[&t=entrada|salida]. Enlace genérico de «Mi alquiler»
  // para el inquilino y para la agencia (app OUR, EMAILS POR REFERENCIA). Sin clave: decisión de Juan.
  // Si el piso tiene los dos códigos y no se dice cuál, devuelve {elige:true} para que la página pregunte.
  if (!c && url.searchParams.has("ref")) {
    const ref = limpiaRef(url.searchParams.get("ref"));
    if (!ref) return resp(400, { error: "Referencia no válida" });
    if (demasiadas(ip, "REF:" + ref)) return resp(429, { error: "Demasiadas consultas. Inténtalo más tarde." });
    const fil = await at(env, "CARTERA INMUEBLES", "UPPER(TRIM({REFERENCIA}))='" + ref + "'", ["REFERENCIA", "CÓDIGO ENTRADA", "CÓDIGO SALIDA"]);
    if (fil.length !== 1) return resp(404, { error: "noref" });
    const ce = (fil[0]["CÓDIGO ENTRADA"] || "").trim(), cs = (fil[0]["CÓDIGO SALIDA"] || "").trim();
    const t = url.searchParams.get("t");
    if (t === "entrada") c = ce; else if (t === "salida") c = cs;
    else if (ce && cs) return resp(200, { elige: true, ref: fil[0]["REFERENCIA"] });
    else c = ce || cs;
    if (!c) return resp(404, { error: "sincodigo" });
  }
  if (!/^[ES][A-Za-z0-9]{15,39}$/.test(c)) return resp(400, { error: "Enlace no válido" });
  if (demasiadas(ip, "EST:" + c)) return resp(429, { error: "Demasiadas consultas. Inténtalo más tarde." });
  const tipo = c[0] === "E" ? "entrada" : "salida";
  const campoCod = tipo === "entrada" ? "CÓDIGO ENTRADA" : "CÓDIGO SALIDA";
  const pisos = await at(env, "CARTERA INMUEBLES", "{" + campoCod + "}='" + c + "'",
    ["REFERENCIA", "DIRECCIÓN", "CONTRATO", "CÓDIGO ENTRADA DESDE", "Fecha CHECK IN", "Fecha ENTREGA LLAVES", "Hora ENTREGA LLAVES",
     "CONFIRMACION FECHA ENTRADA", "Fecha CHECK OUT", "Fecha CHECK OUT ANTERIOR", "Fecha FRANJA HORARIA", "Hora FRANJA HORARIA",
     "CONFIRMACION FECHA SALIDA", "CONFIRMACION FRANJA HORARIA", "CONFIRMACION CHECK OUT", "FECHA FIRMA CONTRATO", "MODALIDAD"]);
  if (pisos.length !== 1) return resp(404, { error: "caducado" });
  const p = pisos[0], ref = p["REFERENCIA"], hoy = hoyMadrid();
  const base = { tipo, ref, direccion: (p["DIRECCIÓN"] || "").split("\n")[0].trim(), hoy, easyLiving: sel(p["MODALIDAD"]) === "EASY LIVING" };
  const contrato = (p["CONTRATO"] || "").toUpperCase();

  if (tipo === "entrada") {
    const desde = (p["CÓDIGO ENTRADA DESDE"] || hoy).slice(0, 10);
    const limite = new Date(new Date(desde).getTime() - 7 * DIA).toISOString().slice(0, 10);
    // Caso (15/12/2026): 2.º carácter del código Z = cambio de inquilino sin renovar, R = renovación;
    // CONTRATO dice si la renovación es con cambio. Si una renovación ya no tiene CONTRATO (16.DL lo vacía), está terminada.
    let caso = "normal";
    if (c[1] === "Z") caso = "cambio";
    else if (contrato === "RENOVACION") caso = "renovacion";
    else if (contrato.indexOf("RENOVACION") === 0) caso = "renovacionCambio";
    else if (c[1] === "R") caso = "renovado";
    const inq = await at(env, "DATOS INQUILINOS", "{REFERENCIA}='" + ref + "'", ["FECHA ENTRADA", "CHECK IN HECHO"]);
    const nuevos = inq.filter(x => (x["FECHA ENTRADA"] || "") >= limite);
    const total = nuevos.length, hechos = nuevos.filter(x => x["CHECK IN HECHO"]).length;
    const renov = caso === "renovacion" || caso === "renovado";
    let docs = 0;
    if (total && !renov) {
      const d = await at(env, "DOCUMENTACION INQUILINOS",
        "AND({REFERENCIA}='" + ref + "', NOT(IS_BEFORE({FECHA ENVÍO}, '" + limite + "')))", ["FECHA ENVÍO"]);
      docs = d.length;
    }
    const firmada = (p["FECHA FIRMA CONTRATO"] || "") >= limite;
    const salidaF = total ? (p["Fecha CHECK OUT"] || null) : null;

    if (caso !== "normal") {
      let ok, orden, fechaCambio = null;
      const inicio = p["Fecha CHECK IN"] || null;
      if (renov) {
        orden = ["reserva", "datos", "firma"];
        ok = caso === "renovado" ? { reserva: true, datos: true, firma: true } : { reserva: true, datos: total > 0, firma: firmada };
      } else {
        orden = ["reserva", "datos", "documentacion", "firma", "cambio"];
        fechaCambio = caso === "cambio" ? (nuevos.map(x => x["FECHA ENTRADA"]).sort()[0] || null) : inicio;
        const necesarios = caso === "cambio" ? total : 1;
        ok = { reserva: true, datos: total > 0, documentacion: total > 0 && docs >= necesarios, firma: firmada,
          cambio: firmada && !!fechaCambio && hoy >= fechaCambio.slice(0, 10) };
      }
      for (let i = orden.length - 2; i >= 0; i--) if (ok[orden[i + 1]]) ok[orden[i]] = true;
      return resp(200, Object.assign(base, { caso, orden, pasos: ok, renovacion: renov,
        documentacion: { recibidas: Math.min(docs, caso === "cambio" ? total : docs), total: caso === "cambio" ? total : 0 },
        fechas: { inicio, cambio: fechaCambio, salida: p["Fecha CHECK OUT"] || null } }));
    }

    docs = Math.min(docs, total);
    const llaves = sel(p["CONFIRMACION FECHA ENTRADA"]) === "SI" && (p["Fecha ENTREGA LLAVES"] || "") >= limite;
    const ok = {
      reserva: true,
      datos: total > 0,
      documentacion: total > 0 && docs >= total,
      // FECHA FIRMA CONTRATO la escribe Make (Al firmarse el CONTRATO / FORZAR) cuando firman todos
      firma: llaves || hechos > 0 || firmada,
      llaves: llaves || hechos > 0,
      checkin: hechos > 0
    };
    // Si un paso posterior está hecho, los anteriores también
    const orden = ["reserva", "datos", "documentacion", "firma", "llaves", "checkin"];
    for (let i = orden.length - 2; i >= 0; i--) if (ok[orden[i + 1]]) ok[orden[i]] = true;
    const checkIn = total ? (p["Fecha CHECK IN"] || null) : null;
    return resp(200, Object.assign(base, { caso, pasos: ok, renovacion: false, documentacion: { recibidas: docs, total },
      fechas: { entrada: checkIn, llaves: llaves ? p["Fecha ENTREGA LLAVES"] : null, hora: llaves ? (p["Hora ENTREGA LLAVES"] || "") : "",
        salida: salidaF } }));
  }

  // salida
  const fSalida = p["Fecha CHECK OUT ANTERIOR"] || null;
  const checkout = sel(p["CONFIRMACION CHECK OUT"]) === "SI";
  const franja = checkout || sel(p["CONFIRMACION FRANJA HORARIA"]) === "SI";
  const dias = fSalida ? Math.round((new Date(hoy) - new Date(fSalida)) / DIA) : null;
  return resp(200, Object.assign(base, {
    renovacion: contrato === "RENOVACION",
    pasos: { fecha: true, franja, checkout, fianza: false },
    fechas: { salida: fSalida, franja: franja ? (p["Fecha FRANJA HORARIA"] || null) : null, hora: franja ? (p["Hora FRANJA HORARIA"] || "") : "",
      limiteFianza: fSalida ? new Date(new Date(fSalida).getTime() + 30 * DIA).toISOString().slice(0, 10) : null },
    diasDesdeSalida: dias
  }));
}

// ───────── «My Home» (20/12/2026) ─────────
// /myhome?ref=<REFERENCIA>&email=<EMAIL>. Entra solo si el email es el de un inquilino actual del piso
// (DATOS INQUILINOS, fila que Make borra al pasar la FECHA SALIDA) o el EMAIL INQUILINO / EMAIL HASTA CHECK IN de CARTERA.
// Devuelve fase (entrada | estancia | salida), pasos de «Mi alquiler» si hay entrada o salida en marcha,
// suministros cambiados y Easy Living. Nunca nombres completos, DNI, teléfonos ni importes (solo el nombre de pila del que entra).
// Clave maestra de la agencia (23/12/2026): /myhome y /mipropiedad aceptan &clave=<CLAVE_MAESTRA> en vez del email.
// La clave es el secreto CLAVE_MAESTRA del intermediario (Cloudflare › dh-datos › Configuración › Variables y secretos), mínimo 10 caracteres.
// Sin el secreto puesto, ninguna clave entra. Devuelve null si no se pasó clave, true si es buena y false si no.
function esMaestra(url, env) {
  const c = (url.searchParams.get("clave") || "").trim();
  if (!c) return null;
  const k = String(env.CLAVE_MAESTRA || "");
  if (k.length < 10 || c.length !== k.length) return false;
  let d = 0; for (let i = 0; i < k.length; i++) d |= k.charCodeAt(i) ^ c.charCodeAt(i);
  return d === 0;
}
async function myhome(url, env, ip) {
  const ref = limpiaRef(url.searchParams.get("ref"));
  let email = (url.searchParams.get("email") || "").trim().toLowerCase();
  if (!ref) return resp(400, { error: "noref" });
  if (demasiadas(ip, "MH:" + ref)) return resp(429, { error: "muchas" });
  const maestra = esMaestra(url, env);
  if (maestra === false) return resp(403, { error: "noclave" });
  if (!maestra && !/^[^\s@'"\\]{1,64}@[^\s@'"\\]{1,190}\.[a-z]{2,}$/.test(email)) return resp(400, { error: "noemail" });
  const piso = await at(env, "CARTERA INMUEBLES", "UPPER(TRIM({REFERENCIA}))='" + ref + "'",
    ["REFERENCIA", "DIRECCIÓN", "EMAIL INQUILINO", "EMAIL HASTA CHECK IN", "MODALIDAD", "CÓDIGO ENTRADA", "CÓDIGO SALIDA",
     "CONFIRMACION CAMBIO SUMINISTROS", "Fecha CHECK OUT", "Fecha CHECK IN"]);
  if (piso.length !== 1) return resp(404, { error: "noref" });
  const p = piso[0];
  if (maestra) email = ((p["EMAIL INQUILINO"] || p["EMAIL HASTA CHECK IN"] || "").toLowerCase().split(/[\s,;]+/)[0]) || "";
  const inq = await at(env, "DATOS INQUILINOS", "AND(UPPER(TRIM({REFERENCIA}))='" + ref + "', LOWER(TRIM({EMAIL INQUILINO}))='" + email + "')",
    ["INQUILINO", "CHECK IN HECHO", "FECHA SALIDA"]);
  const enCartera = [p["EMAIL INQUILINO"], p["EMAIL HASTA CHECK IN"]].some(x => (x || "").toLowerCase().split(/[\s,;]+/).includes(email));
  if (!inq.length && !enCartera && !maestra) return resp(403, { error: "noacceso" });
  const nombre = inq.length ? ((inq[0]["INQUILINO"] || "").trim().split(/\s+/)[0] || "") : "";
  const checkin = inq.some(x => x["CHECK IN HECHO"]);
  const cs = (p["CÓDIGO SALIDA"] || "").trim(), ce = (p["CÓDIGO ENTRADA"] || "").trim();
  const pasosDe = async c => {
    const u = new URL("https://x/estado"); u.searchParams.set("c", c);
    const r = await estado(u, env, ip);
    return r.status === 200 ? await r.json() : null;
  };
  let fase = "estancia", pasos = null;
  // CÓDIGO SALIDA dura hasta la siguiente salida: solo es «salida» si la fecha de salida en marcha es la de este inquilino (±5 días)
  const miSalida = inq.length ? (inq[0]["FECHA SALIDA"] || "") : "";
  if (cs && miSalida) {
    const s = await pasosDe(cs);
    const f = s && s.fechas && s.fechas.salida;
    if (f && Math.abs(new Date(f) - new Date(miSalida)) <= 5 * DIA) { fase = "salida"; pasos = s; }
  }
  if (fase === "estancia" && ce && !checkin) { const e = await pasosDe(ce); if (e) { fase = "entrada"; pasos = e; } }
  // «reserva»: inquilino nuevo (su email es el EMAIL HASTA CHECK IN), sin check-in hecho y sin entrada en marcha todavía
  if (fase === "estancia" && !checkin && (p["EMAIL HASTA CHECK IN"] || "").toLowerCase().split(/[\s,;]+/).includes(email)) {
    const fci = String(p["Fecha CHECK IN"] || "").slice(0, 10);
    if (!fci || new Date(fci) >= new Date(Date.now() - 3 * DIA)) fase = "reserva";
  }
  return resp(200, { ref: p["REFERENCIA"], direccion: (p["DIRECCIÓN"] || "").split("\n")[0].trim(), nombre, fase, maestra: !!maestra,
    easyLiving: sel(p["MODALIDAD"]) === "EASY LIVING", suministros: sel(p["CONFIRMACION CAMBIO SUMINISTROS"]) === "SI",
    salidaContrato: inq.length ? (inq[0]["FECHA SALIDA"] || p["Fecha CHECK OUT"] || null) : (p["Fecha CHECK OUT"] || null),
    hoy: hoyMadrid(), pasos });
}

// ───────── «Mi propiedad» (23/12/2026) ─────────
// /mipropiedad?ref=<REFERENCIA>&email=<EMAIL>. Entra solo si el email es el EMAIL P1, P2 o P3 del piso (un piso cada vez).
// Devuelve el estado del piso, la entrada y la salida en marcha (mismos pasos que «Mi alquiler»), la renovación, la
// comercialización, el historial de contratos (CONTRATOS) con el enlace a cada informe de solvencia y lo que falta del
// propietario. Nunca nombres, DNI, emails ni teléfonos de inquilinos, ni importes (solo el nombre de pila del propietario).
function dmas(d, n) { const x = new Date(String(d).slice(0, 10) + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
// Enlace a la publicación del piso en una red (URL INSTAGRAM / URL TIKTOK de CARTERA): solo https de ese dominio
function redSocial(u, dominio) { u = String(u || "").trim(); try { const x = new URL(u); return x.protocol === "https:" && (x.hostname === dominio || x.hostname.endsWith("." + dominio)) ? x.href : null; } catch (e) { return null; } }
async function mipropiedad(url, env, ip) {
  const ref = limpiaRef(url.searchParams.get("ref"));
  let email = (url.searchParams.get("email") || "").trim().toLowerCase();
  if (!ref) return resp(400, { error: "noref" });
  if (demasiadas(ip, "MP:" + ref)) return resp(429, { error: "muchas" });
  const maestra = esMaestra(url, env);
  if (maestra === false) return resp(403, { error: "noclave" });
  if (!maestra && !/^[^\s@'"\\]{1,64}@[^\s@'"\\]{1,190}\.[a-z]{2,}$/.test(email)) return resp(400, { error: "noemail" });
  const piso = await at(env, "CARTERA INMUEBLES", "UPPER(TRIM({REFERENCIA}))='" + ref + "'",
    ["REFERENCIA", "DIRECCIÓN", "EMAIL P1", "EMAIL P2", "EMAIL P3", "NAME P1", "NAME P2", "NAME P3", "MODALIDAD", "HON", "BAJA",
     "CÓDIGO ENTRADA", "CÓDIGO SALIDA", "Fecha CHECK IN", "Fecha CHECK OUT", "Fecha CHECK OUT ANTERIOR", "CONFIRMACION FECHA SALIDA",
     "FECHA ENVÍO PROPUESTA", "FECHA RENTA CONFIRMADA", "NO RENOVAR", "CONTRATO", "EMAIL INQUILINO", "ESTANCIA MÍNIMA", "ADMITE RESERVA", "FECHA REVISIÓN SALIDA", "AUTORIZACION FIRMADA", "Nº CUPS LUZ", "URL ANUNCIO", "URL INSTAGRAM", "URL TIKTOK"]);
  if (piso.length !== 1) return resp(404, { error: "noref" });
  const p = piso[0], hoy = hoyMadrid();
  let n = 0;
  [1, 2, 3].forEach(i => { if (!n && (p["EMAIL P" + i] || "").toLowerCase().split(/[\s,;]+/).includes(email)) n = i; });
  if (!n && maestra) n = [1, 2, 3].find(i => p["EMAIL P" + i]) || 1;
  if (!n) return resp(403, { error: "noacceso" });
  const nombre = ((p["NAME P" + n] || "").trim().split(/\s+/)[0]) || "";

  // Contratos (CONTRATOS): fechas, tipo, nº de inquilinos y enlace al informe de solvencia. Sin rentas ni nombres.
  const cs = await at(env, "CONTRATOS", "UPPER(TRIM({REFERENCIA}))='" + ref + "'",
    ["FECHA ENTRADA", "FECHA SALIDA", "CHECK-IN REAL", "CHECK-OUT REAL", "TIPO", "Nº INQUILINOS", "INFORME SOLVENCIA"]);
  const contratos = cs.filter(x => x["FECHA ENTRADA"]).map(x => ({
    entrada: String(x["CHECK-IN REAL"] || x["FECHA ENTRADA"]).slice(0, 10),
    fin: String(x["FECHA SALIDA"] || "").slice(0, 10) || null,
    salidaReal: x["CHECK-OUT REAL"] ? String(x["CHECK-OUT REAL"]).slice(0, 10) : null,
    tipo: sel(x["TIPO"]) || "", inquilinos: parseInt(x["Nº INQUILINOS"], 10) || null,
    informe: /^https:\/\/alquiler\.dreamshappen\.es\/INFORME_SOLVENCIA\.html\?id=[A-Za-z0-9\-]+$/.test(x["INFORME SOLVENCIA"] || "") ? x["INFORME SOLVENCIA"] : null
  })).sort((a, b) => a.entrada < b.entrada ? -1 : 1);
  const actual = contratos.filter(c => c.entrada <= hoy && (c.salidaReal || c.fin || "9999") >= hoy).pop() || null;
  const proximo = contratos.find(c => c.entrada > hoy) || null;

  const fCO = String(p["Fecha CHECK OUT"] || "").slice(0, 10), fCOA = String(p["Fecha CHECK OUT ANTERIOR"] || "").slice(0, 10);
  const marcaLarga = esLargaMarca(p);   // CONTRATO = «LARGA ESTANCIA» (25/12/2026)
  const larga = /larga/i.test(sel(p["ESTANCIA MÍNIMA"])) || marcaLarga;
  const contrato = (p["CONTRATO"] || "").toUpperCase();
  // Salida prevista del inquilino actual: si ya hay otro reservado, Fecha CHECK OUT es la del nuevo
  const salidaPrevista = actual ? (proximo && fCOA ? fCOA : (fCO || actual.fin)) : null;
  const estadoPiso = p["BAJA"] ? "baja" : actual ? (larga ? "larga" : "alquilado") : (marcaLarga ? "larga" : "libre");   // con la marca, alquilado aunque no haya fila en CONTRATOS

  // Entrada y salida en marcha (mismos pasos que «Mi alquiler»)
  const pasosDe = async c => {
    const u = new URL("https://x/estado"); u.searchParams.set("c", c);
    const r = await estado(u, env, ip);
    return r.status === 200 ? await r.json() : null;
  };
  let salida = null, entrada = null;
  const codS = (p["CÓDIGO SALIDA"] || "").trim(), codE = (p["CÓDIGO ENTRADA"] || "").trim();
  if (codS && fCOA && fCOA >= dmas(hoy, -45) && fCOA <= dmas(hoy, 75)) {
    const s = await pasosDe(codS);
    if (s && s.fechas && s.fechas.salida && !s.renovacion) {
      const fr = String(p["FECHA REVISIÓN SALIDA"] || "").slice(0, 10);
      salida = { pasos: s.pasos, fechas: s.fechas, revision: fr && fr >= dmas(s.fechas.salida, -3) ? fr : null };
    }
  }
  if (codE) {
    const e = await pasosDe(codE);
    if (e && e.pasos && !(e.pasos.checkin || e.pasos.cambio || (e.renovacion && e.pasos.firma))) {
      const f = e.fechas || {};
      const ini = f.entrada || f.inicio || f.cambio || null;
      if (!ini || ini >= dmas(hoy, -7)) entrada = { caso: e.caso, orden: e.orden || null, pasos: e.pasos, fechas: f, renovacion: !!e.renovacion };
    }
  }

  // Renovación
  let renovacion = null;
  if (contrato.indexOf("RENOVACION") === 0) renovacion = { estado: "enMarcha", conCambio: contrato !== "RENOVACION" };
  else if (proximo && proximo.tipo.toUpperCase().indexOf("RENOV") === 0) renovacion = { estado: "renovado", desde: proximo.entrada };
  else if (actual && !larga && p["NO RENOVAR"]) renovacion = { estado: "noRenovar", fecha: salidaPrevista };
  else if (actual && !larga && sel(p["CONFIRMACION FECHA SALIDA"]) === "SI" && salidaPrevista) renovacion = { estado: "seVa", fecha: salidaPrevista };
  else if (actual && !larga && salidaPrevista && salidaPrevista <= dmas(hoy, 90)) renovacion = { estado: "pendiente", fecha: salidaPrevista };

  // Comercialización: anunciado si está libre o el inquilino se va y aún no hay otro reservado
  let comercializacion = null;
  if (estadoPiso !== "baja" && estadoPiso !== "larga") {
    if (proximo && (!renovacion || renovacion.estado !== "renovado")) comercializacion = { estado: "reservado", entrada: proximo.entrada };
    else if (estadoPiso === "libre" || (renovacion && (renovacion.estado === "seVa" || renovacion.estado === "noRenovar"))) {
      const base = estadoPiso === "libre" ? "" : (salidaPrevista || "");
      const nuevo = estadoPiso === "libre" && esPisoNuevo(p, hoy);   // piso nuevo: disponible desde su Fecha CHECK OUT, tal cual
      const disp = nuevo ? fCO : (base ? dmas(base, 7) : "");
      comercializacion = { estado: sel(p["ADMITE RESERVA"]) === "NO" ? "reservado" : "anunciado", disponible: disp && disp > hoy ? disp : null, sinMargen: nuevo || undefined };
    }
  }

  // Lo que necesitamos del propietario (solo lo que consta en Airtable)
  const pendientes = [];
  const fEP = String(p["FECHA ENVÍO PROPUESTA"] || "").slice(0, 10), fRC = String(p["FECHA RENTA CONFIRMADA"] || "").slice(0, 10), desde = dmas(hoy, -120);
  const proximoContrato = (actual && !larga && salidaPrevista && salidaPrevista >= hoy && salidaPrevista <= dmas(hoy, 90)) ? { fin: salidaPrevista, consulta: dmas(salidaPrevista, -60), propuesta: fEP >= desde ? fEP : null, renta: fRC >= desde ? fRC : null } : null;
  if (estadoPiso !== "baja") {
    if (!(p["AUTORIZACION FIRMADA"] || []).length) pendientes.push("autorizacion");
    if (!String(p["Nº CUPS LUZ"] || "").trim()) pendientes.push("suministros");
  }

  return resp(200, { ref: p["REFERENCIA"], direccion: (p["DIRECCIÓN"] || "").split("\n")[0].trim(), nombre, hoy, maestra: !!maestra,
    estado: estadoPiso, salidaPrevista: estadoPiso === "larga" ? null : salidaPrevista, contratoHasta: actual ? actual.fin : null,
    fidelidad: ["V1", "V2"].includes(sel(p["HON"])), easyLiving: sel(p["MODALIDAD"]) === "EASY LIVING",
    entrada, salida, renovacion, comercializacion, pendientes, autorizacion: (p["AUTORIZACION FIRMADA"] || []).length > 0, proximoContrato,
    instagram: redSocial(p["URL INSTAGRAM"], "instagram.com"), tiktok: redSocial(p["URL TIKTOK"], "tiktok.com"),
    contratos: contratos.map(c => Object.assign(c, { actual: c === actual, proximo: c === proximo })) });
}

export default {
  async fetch(req, env) {
    const res = await atender(req, env);
    const o = req.headers.get("Origin");
    if (o && ORIGENES.includes(o)) res.headers.set("Access-Control-Allow-Origin", o);
    return res;
  }
};

async function atender(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cabeceras() });
    if (req.method !== "GET") return resp(405, { error: "Método no permitido" });
    const origen = req.headers.get("Origin");
    if (origen && !ORIGENES.includes(origen)) return resp(403, { error: "Origen no permitido" });

    const url = new URL(req.url);
    if (url.pathname === "/estado" || url.pathname === "/estado/") {
      try { return await estado(url, env, req.headers.get("CF-Connecting-IP") || "?"); }
      catch (e) { return resp(502, { error: "No se pudo consultar. Inténtalo en unos minutos." }); }
    }
    if (url.pathname === "/myhome" || url.pathname === "/myhome/") {
      try { return await myhome(url, env, req.headers.get("CF-Connecting-IP") || "?"); }
      catch (e) { return resp(502, { error: "No se pudo consultar. Inténtalo en unos minutos." }); }
    }
    if (url.pathname === "/mipropiedad" || url.pathname === "/mipropiedad/" || url.pathname === "/myproperty" || url.pathname === "/myproperty/") {
      try { return await mipropiedad(url, env, req.headers.get("CF-Connecting-IP") || "?"); }
      catch (e) { return resp(502, { error: "No se pudo consultar. Inténtalo en unos minutos." }); }
    }
    if (url.pathname === "/disponibilidad" || url.pathname === "/disponibilidad/") {
      try { return await disponibilidad(env, req.headers.get("CF-Connecting-IP") || "?"); }
      catch (e) { return resp(502, { error: "No se pudo consultar. Inténtalo en unos minutos." }); }
    }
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
    if (tabla === "CARTERA INMUEBLES" && (form === "DATOS_RESERVA" || form === "PAGO_RESERVA")) formula = "AND(" + formula + ",NOT({BAJA}))";  // pisos dados de baja: no se pueden reservar (20/12/2026)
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
    if (form === "FICHA") EXTRA_FICHA.forEach(x => q.append("fields[]", x));
    if (tabla === "DOCUMENTACION INQUILINOS") { q.set("sort[0][field]", "FECHA ENVÍO"); q.set("sort[0][direction]", "asc"); }
    const r = await fetch("https://api.airtable.com/v0/" + BASE + "/" + encodeURIComponent(tabla) + "?" + q.toString().replace(/\+/g, "%20"),
      { headers: { "Authorization": "Bearer " + env.AIRTABLE_TOKEN } });
    if (!r.ok) return resp(502, { error: "Airtable respondió " + r.status });
    const d = await r.json();
    const records = (d.records || []).map(x => {
      const fl = {}; for (const k of pedidos) if (x.fields && k in x.fields) fl[k] = x.fields[k];
      if (form === "FICHA" && fl["DIRECCIÓN"]) fl["DIRECCIÓN"] = String(fl["DIRECCIÓN"]).split(String.fromCharCode(10))[0].split(",")[0].trim();  // solo calle y número, nunca piso ni puerta
      if (form === "FICHA") { const hoyF = hoyMadrid(); if (esLargaMarca(x.fields || {})) fl["LARGA ESTANCIA"] = true; else if (esPisoNuevo(x.fields || {}, hoyF)) fl["PISO NUEVO"] = true; }
      return { id: x.id, createdTime: x.createdTime, fields: fl };
    });
    return resp(200, { records });
}

// ───────── Disponibilidad de todos los pisos para la web de IONOS (19/12/2026) ─────────
// GET /disponibilidad → { hoy, pisos: { REF: { e: "D"|"A", t: "texto de la etiqueta", p: precio (ALQUILER, desde 19/12/2026 noche) } } }
// Una sola consulta para toda la página (cuenta como 1 en el límite por visitante). Sin datos personales:
// solo referencia y disponibilidad. Misma regla que pisos/ficha.js. Se guarda 60 s en memoria.
let DISP = { t: 0, d: null };
function fmtDisp(d) { return d.slice(8, 10) + "-" + d.slice(5, 7) + "-" + d.slice(0, 4); }
function mas2Disp(d) { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + 7); return x.toISOString().slice(0, 10); }
async function disponibilidad(env, ip) {
  if (demasiadas(ip, "DISP")) return resp(429, { error: "Demasiadas consultas. Inténtalo más tarde." });
  if (DISP.d && Date.now() - DISP.t < 60000) return resp(200, DISP.d);
  const hoy = hoyMadrid(), pisos = {};
  let offset = "";
  for (let i = 0; i < 10; i++) {
    const q = new URLSearchParams(); q.set("filterByFormula", "{REFERENCIA}!=''"); q.set("pageSize", "100");
    ["REFERENCIA", "Fecha CHECK OUT", "CONFIRMACION FECHA SALIDA", "RESERVA BLOQUEADA","ADMITE RESERVA", "ALQUILER", "ESTANCIA MÍNIMA", "BAJA"].concat(EXTRA_FICHA).forEach(x => q.append("fields[]", x));
    if (offset) q.set("offset", offset);
    const r = await fetch("https://api.airtable.com/v0/" + BASE + "/" + encodeURIComponent("CARTERA INMUEBLES") + "?" + q.toString().replace(/\+/g, "%20"),
      { headers: { "Authorization": "Bearer " + env.AIRTABLE_TOKEN } });
    if (!r.ok) throw new Error("Airtable " + r.status);
    const j = await r.json();
    (j.records || []).forEach(x => {
      const f = x.fields || {}, ref = String(f["REFERENCIA"] || "").trim().toUpperCase(); if (!ref || f["BAJA"]) return;
      const co = String(f["Fecha CHECK OUT"] || "").slice(0, 10), conf = sel(f["CONFIRMACION FECHA SALIDA"]) === "SI", bloq = sel(f["RESERVA BLOQUEADA"]) === "SI";
      const conMargen = esPisoNuevo(f, hoy) ? (d => d) : mas2Disp;   // piso nuevo: la fecha tal cual
      let v;
      if (/larga/i.test(sel(f["ESTANCIA MÍNIMA"])) || esLargaMarca(f)) v = { e: "A", t: "ALQUILADO LARGA ESTANCIA", l: 1 };
      else if (co && (!bloq && !conf) && co >= hoy) v = { e: "A", t: "ALQUILADO HASTA " + fmtDisp(conMargen(co)) };
      else if (bloq) v = { e: "A", t: "RESERVADO" };
      else { const d = co ? conMargen(co) : ""; v = d && d > hoy ? { e: "D", t: "DISPONIBLE " + fmtDisp(d) } : { e: "D", t: "DISPONIBILIDAD INMEDIATA" }; }
      const alq = Number(f["ALQUILER"]); if (alq > 0) v.p = Math.round(alq);
      pisos[ref] = v;
    });
    offset = j.offset || ""; if (!offset) break;
  }
  DISP = { t: Date.now(), d: { hoy, pisos } };
  return resp(200, DISP.d);
}
