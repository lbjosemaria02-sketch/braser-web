/* Servicio de cobro de braser.es. Se aloja en Cloudflare Workers.
   La web manda qué lleva el carrito y los datos de entrega. Aquí se vuelve a calcular el total
   con js/tienda.js (nadie puede pagar menos cambiando el precio en su navegador), se crea el
   pedido en Square y se devuelve el enlace de su página de pago.
   La clave de Square va como secreto SQUARE_TOKEN en Cloudflare: nunca en este archivo. */
import "../js/tienda.js";
const T = globalThis.BRASER_TIENDA;
const corta = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);

function telefono(v) {
  let t = String(v || "").replace(/[^\d+]/g, "").replace(/^00/, "+");
  if (/^\d{9}$/.test(t)) t = "+34" + t;
  return /^\+\d{9,15}$/.test(t) ? t : undefined;
}

async function huella(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].slice(0, 10).map((x) => x.toString(16).padStart(2, "0")).join("");
}

/* Con la misma idempotency_key, repetir la llamada no crea dos pedidos */
async function square(env, metodo, ruta, cuerpo) {
  for (let vez = 0; ; vez++) {
    try {
      const r = await fetch(env.SQUARE_API + ruta, {
        method: metodo,
        headers: { Authorization: "Bearer " + env.SQUARE_TOKEN, "Square-Version": "2026-01-22", "Content-Type": "application/json" },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
        signal: AbortSignal.timeout(6000)
      });
      if (r.status < 500) return await r.json();
    } catch (e) { /* sin respuesta */ }
    if (vez) return null;
  }
}

/* el punto de venta se busca por su nombre, para no cobrar nunca con otro de la misma cuenta */
let local = "";
async function puntoDeVenta(env) {
  if (env.SQUARE_LOCAL) return env.SQUARE_LOCAL;
  if (!local) {
    const r = await square(env, "GET", "/v2/locations");
    const l = ((r && r.locations) || []).find((x) => x.status === "ACTIVE" && corta(x.name, 40).toUpperCase() === "BRASER");
    local = l ? l.id : "";
  }
  return local;
}

export async function enlace(p, env) {
  const no = (estado, mensaje) => ({ estado, ok: false, mensaje });
  const cli = p.cliente || {}, cp = corta(cli.cp, 5);
  if (!/^S[0-9A-Z]{6,12}$/.test(p.ref || "")) return no(400, "Faltan datos del pedido.");
  if (!corta(cli.nombre, 9) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cli.email || "") || !corta(cli.direccion, 9) || !corta(cli.localidad, 9) || !T.llega(cp)) return no(400, "Faltan datos de entrega.");
  const pct = await T.mirarCodigo(p.codigo), c = T.cuenta(p.lineas, pct);
  if (!c.unidades || !Array.isArray(p.lineas) || c.lineas.length !== p.lineas.length) return no(400, "Algo del carrito ya no está a la venta.");
  if (p.total !== c.total) return no(409, "El precio ha cambiado. Recarga la página.");
  const sitio = await puntoDeVenta(env);
  if (!sitio) { console.error("sin punto de venta BRASER"); return no(503, "El pago no está disponible."); }

  const dinero = (n) => ({ amount: n, currency: "EUR" }), prov = T.provincia(cp);
  const lineas = c.lineas.map((a) => ({ name: corta(a.nombre, 200), variation_name: a.detalle, quantity: String(a.n), base_price_money: dinero(a.unidad) }));
  lineas.push({ name: "Envío", quantity: "1", base_price_money: dinero(c.envio) });
  const nota = [p.ref, cli.nombre, cli.telefono, cli.direccion, cp + " " + cli.localidad + " (" + prov + ")", cli.nif && "NIF " + cli.nif, cli.observaciones].filter(Boolean).map((x) => corta(x, 120)).join(" · ");
  const tel = telefono(cli.telefono);
  const r = await square(env, "POST", "/v2/online-checkout/payment-links", {
    idempotency_key: p.ref + "-" + (await huella(JSON.stringify([p.lineas, c.total, cli]))),
    description: "Pedido " + p.ref,
    order: {
      location_id: sitio, reference_id: p.ref, line_items: lineas,
      discounts: c.descuento ? [{ uid: "codigo", name: "Descuento " + pct + " %", type: "FIXED_AMOUNT", amount_money: dinero(c.descuento), scope: "ORDER" }] : undefined,
      taxes: [{ uid: "iva", name: "IVA", percentage: "21", type: "INCLUSIVE", scope: "ORDER" }]
    },
    checkout_options: { redirect_url: env.VUELTA, merchant_support_email: "info@braser.es", ask_for_shipping_address: false, allow_tipping: false, accepted_payment_methods: { apple_pay: true, google_pay: true } },
    pre_populated_data: {
      buyer_email: corta(cli.email, 200), ...(tel ? { buyer_phone_number: tel } : {}),
      buyer_address: { address_line_1: corta(cli.direccion, 200), locality: corta(cli.localidad, 100), administrative_district_level_1: prov, postal_code: cp, country: "ES" }
    },
    payment_note: corta(nota, 500)
  });
  const l = r && r.payment_link;
  if (!l || !l.url) { console.error("enlace", p.ref, r ? JSON.stringify(r.errors) : "sin respuesta"); return no(503, "El pago no está disponible."); }
  const pedido = ((r.related_resources || {}).orders || [])[0];
  if (pedido && pedido.total_money && pedido.total_money.amount !== c.total) {
    console.error("total distinto", p.ref, pedido.total_money.amount, c.total);
    await square(env, "DELETE", "/v2/online-checkout/payment-links/" + l.id);
    return no(503, "El pago no está disponible.");
  }
  return { estado: 200, ok: true, url: l.url };
}

export default {
  async fetch(peticion, env) {
    const origen = peticion.headers.get("Origin") || "", vale = env.ORIGENES.split(",").includes(origen);
    const cab = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin" };
    if (vale) Object.assign(cab, { "Access-Control-Allow-Origin": origen, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" });
    const di = ({ estado, ...resto }) => new Response(JSON.stringify(resto), { status: estado, headers: cab });
    /* al abrir la dirección en el navegador dice si está todo listo, sin enseñar nada más */
    if (peticion.method === "GET") return di({ estado: 200, servicio: "pagos de braser.es", clave: !!env.SQUARE_TOKEN, punto_de_venta: !!(env.SQUARE_TOKEN && (await puntoDeVenta(env))) });
    if (!vale) return di({ estado: 403, ok: false, mensaje: "No permitido." });
    if (peticion.method === "OPTIONS") return new Response(null, { status: 204, headers: cab });
    if (peticion.method !== "POST") return di({ estado: 405, ok: false, mensaje: "No permitido." });
    const texto = await peticion.text(); let p = null;
    try { if (texto.length < 10000) p = JSON.parse(texto); } catch (e) { /* no es JSON */ }
    if (!p || typeof p !== "object") return di({ estado: 400, ok: false, mensaje: "Faltan datos del pedido." });
    try { return di(await enlace(p, env)); }
    catch (e) { console.error("fallo", e && e.message); return di({ estado: 502, ok: false, mensaje: "El pago no está disponible." }); }
  }
};
