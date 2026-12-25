/* Servicio que cobra en Square los pagos con tarjeta de braser.es.
   Se aloja en Cloudflare Workers. La clave de Square va como secreto SQUARE_TOKEN
   en el panel de Cloudflare: nunca en este archivo ni en el repositorio.

   La web manda las medidas y los datos de entrega. El importe se vuelve a calcular aquí,
   así que nadie puede pagar menos cambiando el precio en su navegador. */
import "../js/tarifas.js";
const T = globalThis.BRASER_TARIFAS;

/* un producto nuevo = una entrada nueva con su cálculo */
const PRODUCTOS = {
  estanteria: {
    nombre: "Estantería de acero a medida",
    presupuesto: (p) => T.presupuesto({ ...p.medidas, provincia: p.provincia }),
    detalle: (p) => T.describir(p.medidas)
  }
};

const RECHAZOS = {
  INSUFFICIENT_FUNDS: "La tarjeta no tiene saldo suficiente.",
  TRANSACTION_LIMIT: "El importe supera el límite de tu tarjeta. Pide a tu banco que lo suba o paga por transferencia.",
  PAYMENT_LIMIT_EXCEEDED: "El importe supera el límite permitido. Puedes pagar por transferencia.",
  CARD_EXPIRED: "La tarjeta está caducada.",
  INVALID_EXPIRATION: "La fecha de caducidad no es correcta.",
  BAD_EXPIRATION: "La fecha de caducidad no es correcta.",
  EXPIRATION_FAILURE: "La fecha de caducidad no es correcta.",
  CVV_FAILURE: "El código CVV no es correcto.",
  INVALID_CARD: "El número de la tarjeta no es correcto.",
  INVALID_CARD_DATA: "Los datos de la tarjeta no son correctos.",
  PAN_FAILURE: "El número de la tarjeta no es correcto.",
  CARD_NOT_SUPPORTED: "No se admite este tipo de tarjeta. Prueba con otra o paga por transferencia.",
  CARD_DECLINED_VERIFICATION_REQUIRED: "Tu banco pide confirmar el pago. Vuelve a intentarlo y acéptalo en su aplicación."
};

const corta = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

function telefono(v) {
  let t = String(v || "").replace(/[^\d+]/g, "").replace(/^00/, "+");
  if (/^\d{9}$/.test(t)) t = "+34" + t;
  return /^\+\d{9,15}$/.test(t) ? t : undefined;
}

async function huella(texto) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(b)].slice(0, 10).map((x) => x.toString(16).padStart(2, "0")).join("");
}

/* Llama a Square. Si no contesta o da un error suyo, repite una vez: con la misma
   idempotency_key Square devuelve el primer resultado en vez de cobrar otra vez. */
async function square(env, metodo, ruta, cuerpo) {
  for (let vez = 0; ; vez++) {
    try {
      const r = await fetch(env.SQUARE_API + ruta, {
        method: metodo,
        headers: { Authorization: "Bearer " + env.SQUARE_TOKEN, "Square-Version": "2026-01-22", "Content-Type": "application/json" },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
        signal: AbortSignal.timeout(20000)
      });
      if (r.status < 500) return { estado: r.status, ...(await r.json()) };
    } catch (e) { /* sin respuesta */ }
    if (vez) return null;
  }
}

export async function cobrar(p, env) {
  const no = (estado, mensaje) => ({ estado, ok: false, mensaje });
  const producto = Object.prototype.hasOwnProperty.call(PRODUCTOS, p.producto) ? PRODUCTOS[p.producto] : null;
  const cli = p.cliente || {}, cp = corta(cli.cp, 5);
  const cuenta = producto && p.medidas && producto.presupuesto(p);
  if (!cuenta || !/^E[0-9A-Z]{6,12}$/.test(p.ref || "") || !p.token || typeof p.token !== "string") return no(400, "Faltan datos del pedido. No se ha cobrado nada.");
  if (!corta(cli.nombre, 9) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cli.email || "") || !corta(cli.direccion, 9) || !corta(cli.localidad, 9)) return no(400, "Faltan datos de entrega. No se ha cobrado nada.");
  if (!/^\d{5}$/.test(cp) || cp.slice(0, 2) !== T.PROVINCIAS[p.provincia][0]) return no(400, "El código postal no es de esa provincia. No se ha cobrado nada.");
  if (p.total !== cuenta.total) return no(409, "El precio ha cambiado. Recarga la página y vuelve a intentarlo. No se ha cobrado nada.");

  const dinero = (n) => ({ amount: Math.round(n * 100), currency: "EUR" });
  const total = dinero(cuenta.total), tel = telefono(cli.telefono);
  const direccion = {
    address_line_1: corta(cli.direccion, 200), locality: corta(cli.localidad, 100), administrative_district_level_1: p.provincia,
    postal_code: cp, country: "ES"
  };

  /* 1. el pedido, con las medidas y la dirección: queda guardado en Square */
  const lineas = [{ name: producto.nombre, quantity: "1", base_price_money: dinero(cuenta.precio), note: corta(producto.detalle(p), 400) }];
  if (cuenta.envio) lineas.push({ name: "Envío a " + p.provincia, quantity: "1", base_price_money: dinero(cuenta.envio) });
  const alta = await square(env, "POST", "/v2/orders", {
    idempotency_key: p.ref + "-pedido",
    order: {
      location_id: env.SQUARE_LOCAL, reference_id: p.ref, line_items: lineas,
      taxes: [{ uid: "iva", name: "IVA", percentage: "21", type: "INCLUSIVE", scope: "ORDER" }],
      fulfillments: [{ type: "SHIPMENT", state: "PROPOSED", shipment_details: {
        recipient: { display_name: corta(cli.nombre, 200), email_address: corta(cli.email, 200), phone_number: tel, address: direccion },
        shipping_note: corta(cli.observaciones, 400) || undefined
      } }]
    }
  });
  const pedido = alta && alta.order;
  if (!pedido || pedido.total_money.amount !== total.amount) {
    console.error("pedido", p.ref, alta ? JSON.stringify(alta.errors || pedido.total_money) : "sin respuesta");
    return no(503, "El pago con tarjeta no está disponible ahora mismo. No se ha cobrado nada. Puedes pagar por transferencia o llamarnos al 655 33 19 55.");
  }

  /* 2. el cobro */
  const r = await square(env, "POST", "/v2/payments", {
    idempotency_key: p.ref + "-" + (await huella(p.token)),
    source_id: p.token, amount_money: total, order_id: pedido.id, location_id: env.SQUARE_LOCAL, autocomplete: true,
    reference_id: p.ref, note: "Pedido " + p.ref + ". " + corta(producto.detalle(p), 300),
    buyer_email_address: corta(cli.email, 200), buyer_phone_number: tel, shipping_address: direccion,
    customer_details: { customer_initiated: true, seller_keyed_in: false }
  });
  const pago = r && r.payment;
  if (pago && (pago.status === "COMPLETED" || pago.status === "APPROVED")) return { estado: 200, ok: true, pago: pago.id, recibo: pago.receipt_url };

  const error = r && r.errors && r.errors[0];
  if (error && error.category === "PAYMENT_METHOD_ERROR") {
    return no(402, (RECHAZOS[error.code] || "Tu banco ha rechazado el pago. Prueba con otra tarjeta o paga por transferencia.") + " No se ha cobrado nada.");
  }

  /* 3. respuesta rara o sin respuesta: se mira si el pedido consta como pagado */
  console.error("pago", p.ref, error ? error.category + " " + error.code : "sin respuesta");
  const mira = await square(env, "GET", "/v2/orders/" + pedido.id);
  const debe = mira && mira.order && mira.order.net_amount_due_money;
  if (debe && debe.amount === 0) {
    const cobro = (mira.order.tenders || [])[0];
    return { estado: 200, ok: true, pago: (cobro && (cobro.payment_id || cobro.id)) || pedido.id };
  }
  if (r && debe) return no(503, "No se ha podido cobrar y no se ha cobrado nada. Vuelve a intentarlo o paga por transferencia.");
  return { estado: 502, ok: false, duda: true };
}

export default {
  async fetch(peticion, env) {
    const origen = peticion.headers.get("Origin") || "";
    const vale = env.ORIGENES.split(",").includes(origen);
    const cab = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin" };
    if (vale) Object.assign(cab, { "Access-Control-Allow-Origin": origen, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" });
    const di = (r) => { const { estado, ...resto } = r; return new Response(JSON.stringify(resto), { status: estado, headers: cab }); };

    if (!vale) return di({ estado: 403, ok: false, mensaje: "No permitido." });
    if (peticion.method === "OPTIONS") return new Response(null, { status: 204, headers: cab });
    if (peticion.method !== "POST") return di({ estado: 405, ok: false, mensaje: "No permitido." });
    const texto = await peticion.text();
    let p = null;
    try { if (texto.length < 10000) p = JSON.parse(texto); } catch (e) { /* no es JSON */ }
    if (!p || typeof p !== "object") return di({ estado: 400, ok: false, mensaje: "Faltan datos del pedido. No se ha cobrado nada." });
    try { return di(await cobrar(p, env)); }
    catch (e) { console.error("fallo", e && e.message); return di({ estado: 502, ok: false, duda: true }); }
  }
};
