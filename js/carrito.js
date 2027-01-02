/* Carrito, datos de entrega y paso al pago. Los precios salen de js/tienda.js */
(function () {
  "use strict";
  var T = window.BRASER_TIENDA, CAJON = "braser-carrito", ruta = "img/productos/";
  var lineas = [], codigo = "", pct = 0, ref = "", cuenta = T.cuenta([]);

  function euros(c) { var p = (c / 100).toFixed(2).split("."); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (p[1] === "00" ? "" : "," + p[1]) + " €"; }
  function leer() {
    try {
      var g = JSON.parse(localStorage.getItem(CAJON)) || {};
      lineas = (g.lineas || []).filter(function (l) { return l && T.articulo(l.k) && l.n > 0; }); codigo = String(g.codigo || "");
    } catch (e) { lineas = []; codigo = ""; }
  }
  function guardar() { try { localStorage.setItem(CAJON, JSON.stringify({ lineas: lineas, codigo: codigo })); } catch (e) { /* sin almacenamiento, el carrito dura lo que la página */ } }
  function crear(e, clase, texto) { var n = document.createElement(e); if (clase) n.className = clase; if (texto != null) n.textContent = texto; return n; }

  /* ---------- panel ---------- */
  var V = document.body.dataset.v || "1";
  var panel = crear("dialog", "pedido carro"); panel.setAttribute("aria-label", "Carrito");
  panel.innerHTML =
    '<div class="dentro"><button type="button" class="cerrar" id="c-cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
    '<section id="c-lista"><h2>Tu carrito</h2><div id="c-lineas"></div><p id="c-vacio" class="vacio">Está vacío. <a href="productos.html">Ver productos</a></p>' +
    '<div id="c-pie"><p class="truco" id="c-truco"></p><dl class="datos"><div><dt>Productos</dt><dd id="c-sub"></dd></div><div id="c-desc"><dt>Descuento <button type="button" id="c-quita">quitar</button></dt><dd id="c-dto"></dd></div><div><dt id="c-lenv">Envío</dt><dd id="c-env"></dd></div><div class="total"><dt>Total, IVA incluido</dt><dd id="c-tot"></dd></div></dl>' +
    '<details class="cupon" id="c-cupon"><summary>Tengo un código de descuento</summary><div><input id="c-cod" aria-label="Código de descuento" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40"><button type="button" id="c-pon">Aplicar</button></div><p class="err" id="c-cerr" role="status"></p></details>' +
    '<button type="button" class="negro" id="c-seguir">Hacer el pedido</button><button type="button" class="enlace" id="c-mas">Seguir comprando</button></div></section>' +
    '<section id="c-datos" hidden><button type="button" class="enlace atras" id="c-atras">← Volver al carrito</button><h2>¿Dónde te lo mandamos?</h2>' +
    '<form id="c-form" novalidate><div class="field"><label for="p-nom">Nombre y apellidos</label><input id="p-nom" name="nombre" autocomplete="name"></div>' +
    '<div class="field"><label for="p-mail">Email</label><input id="p-mail" name="email" type="email" autocomplete="email" inputmode="email"></div>' +
    '<div class="field"><label for="p-tel">Teléfono</label><input id="p-tel" name="telefono" type="tel" autocomplete="tel" inputmode="tel"></div>' +
    '<div class="field"><label for="p-dir">Dirección</label><input id="p-dir" name="direccion" autocomplete="street-address" placeholder="Calle y número, o nave"></div>' +
    '<div class="cp"><div class="field"><label for="p-cp">Código postal</label><input id="p-cp" name="cp" autocomplete="postal-code" inputmode="numeric" maxlength="5"></div><div class="field"><label for="p-loc">Localidad <i id="p-prov"></i></label><input id="p-loc" name="localidad" autocomplete="address-level2"></div></div>' +
    '<details class="cupon"><summary>Añadir NIF para la factura o una nota</summary><div class="field"><label for="p-nif">NIF</label><input id="p-nif" name="nif"></div><div class="field"><label for="p-obs">Nota</label><textarea id="p-obs" name="observaciones" placeholder="Por ejemplo: calle estrecha, llamar antes"></textarea></div></details>' +
    '<input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<label class="acepto"><input type="checkbox" name="acepto"><span>Acepto las <a href="condiciones-venta.html" target="_blank" rel="noopener">condiciones de venta</a> y la <a href="privacidad.html" target="_blank" rel="noopener">política de privacidad</a>.</span></label>' +
    '<p class="err" id="p-err" role="alert"></p><button type="submit" class="negro" id="enviar"></button><p class="bajo" id="p-aviso"></p></form></section>' +
    '<section id="hecho" class="hecho" hidden><h2>Pedido recibido</h2><p id="h-texto"></p><button type="button" class="negro" id="h-cerrar">Volver a la tienda</button></section></div>';
  document.body.appendChild(panel);
  var $ = function (id) { return document.getElementById(id); }, form = $("c-form"), enviar = $("enviar");
  var boton = document.querySelector(".cesta"), chapa = boton && boton.querySelector("b");

  function ver(cual) { ["c-lista", "c-datos", "hecho"].forEach(function (s) { $(s).hidden = s !== cual; }); panel.scrollTop = 0; }
  function abrir() { ver("c-lista"); pintar(); if (!panel.open) panel.showModal(); }

  function linea(a) {
    var f = crear("div", "linea"), img = crear("img"); img.src = ruta + a.foto + ".jpg?v=" + V; img.alt = ""; img.width = 84; img.height = 84; f.appendChild(img);
    var t = crear("div"), n = crear("a", "", a.nombre); n.href = a.pagina; t.appendChild(n); t.appendChild(crear("small", "", a.detalle));
    var c = crear("div", "cuantos");
    [["−", -1, "Quitar una unidad de "], [null], ["+", 1, "Añadir una unidad de "]].forEach(function (b) {
      if (!b[0]) { var u = crear("span", "", a.n); u.setAttribute("aria-label", a.n + " unidades"); c.appendChild(u); return; }
      var x = crear("button", "", b[0]); x.type = "button"; x.setAttribute("aria-label", b[2] + a.nombre); x.disabled = b[1] > 0 && a.n >= T.TOPE;
      x.addEventListener("click", function () { cambiar(a.clave, a.n + b[1]); }); c.appendChild(x);
    });
    t.appendChild(c); f.appendChild(t);
    var d = crear("div", "imp"); d.appendChild(crear("b", "", euros(a.importe)));
    var q = crear("button", "enlace", "Quitar"); q.type = "button"; q.setAttribute("aria-label", "Quitar " + a.nombre); q.addEventListener("click", function () { cambiar(a.clave, 0); }); d.appendChild(q);
    f.appendChild(d); return f;
  }
  function pintar() {
    cuenta = T.cuenta(lineas, pct);
    var hay = cuenta.unidades > 0;
    if (chapa) { chapa.textContent = cuenta.unidades; chapa.hidden = !hay; boton.setAttribute("aria-label", hay ? "Carrito, " + cuenta.unidades + (cuenta.unidades === 1 ? " artículo" : " artículos") : "Carrito vacío"); }
    $("c-lineas").replaceChildren.apply($("c-lineas"), cuenta.lineas.map(linea));
    $("c-vacio").hidden = hay; $("c-pie").hidden = !hay;
    $("c-sub").textContent = euros(cuenta.subtotal); $("c-env").textContent = euros(cuenta.envio); $("c-tot").textContent = euros(cuenta.total);
    $("c-lenv").textContent = cuenta.pale ? "Envío en palé, península" : "Envío, península";
    $("c-desc").hidden = !pct; $("c-dto").textContent = "−" + euros(cuenta.descuento); $("c-cupon").hidden = !!pct;
    var solo = cuenta.pale && cuenta.lineas.every(function (a) { return a.pale; });
    $("c-truco").textContent = solo ? "Las escuadras que añadas ahora van en el mismo palé y no pagan envío." : "";
  }
  function cambiar(k, n) {
    lineas = lineas.map(function (l) { return l.k === k ? { k: k, n: Math.min(T.TOPE, n) } : l; }).filter(function (l) { return l.n > 0; });
    ref = ""; guardar(); pintar();
  }
  function meter(k) {
    if (!T.articulo(k)) return;
    var l = lineas.filter(function (x) { return x.k === k; })[0];
    if (l) cambiar(k, l.n + 1); else { lineas.push({ k: k, n: 1 }); cambiar(k, 1); }
  }
  window.BRASER_CARRITO = { meter: meter, abrir: abrir };

  /* botones «Añadir» de las tarjetas: suman sin sacarte de la página */
  document.querySelectorAll("[data-mete]").forEach(function (b) {
    var t, antes = b.textContent;
    b.addEventListener("click", function () {
      meter(b.dataset.mete); b.textContent = "Añadido"; b.classList.add("ya"); clearTimeout(t);
      t = setTimeout(function () { b.textContent = antes; b.classList.remove("ya"); }, 1400);
    });
  });
  if (boton) boton.addEventListener("click", abrir);
  $("c-cerrar").addEventListener("click", function () { panel.close(); });
  $("c-mas").addEventListener("click", function () { panel.close(); });
  $("h-cerrar").addEventListener("click", function () { panel.close(); });
  panel.addEventListener("click", function (ev) { if (ev.target === panel) panel.close(); });
  window.addEventListener("storage", function (ev) { if (ev.key === CAJON) { leer(); pintar(); } });

  /* ---------- código de descuento ---------- */
  function probar(texto, callado) {
    return T.mirarCodigo(texto).then(function (p) {
      pct = p; codigo = p ? String(texto).trim().toUpperCase() : ""; ref = ""; guardar(); pintar();
      if (!callado) $("c-cerr").textContent = p ? "" : "Ese código no existe o ya ha caducado.";
    });
  }
  $("c-pon").addEventListener("click", function () { if ($("c-cod").value.trim()) probar($("c-cod").value); });
  $("c-cod").addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); $("c-pon").click(); } });
  $("c-quita").addEventListener("click", function () { $("c-cod").value = ""; probar(""); $("c-cerr").textContent = ""; });

  /* ---------- datos y pago ---------- */
  function rotulo() { return T.PAGOS ? "Pagar " + euros(cuenta.total) : "Enviar pedido · " + euros(cuenta.total); }
  $("c-seguir").addEventListener("click", function () {
    $("p-err").textContent = ""; enviar.disabled = false; enviar.textContent = rotulo();
    $("p-aviso").textContent = T.PAGOS ? "Pasas a la página segura de Square para pagar con tarjeta." : "Te mandamos por email el enlace de Square para pagarlo con tarjeta.";
    ver("c-datos"); $("p-nom").focus({ preventScroll: true });
  });
  $("c-atras").addEventListener("click", function () { ver("c-lista"); });
  $("p-cp").addEventListener("input", function () { var p = T.provincia(this.value.trim()); $("p-prov").textContent = p ? "(" + p + ")" : ""; });
  window.addEventListener("pageshow", function (ev) { if (ev.persisted) { leer(); pintar(); enviar.disabled = false; enviar.textContent = rotulo(); } });

  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function pedirEnlace(datos) {
    if (!T.PAGOS) return Promise.resolve(null);
    var c = window.AbortController ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, 15000);
    return fetch(T.PAGOS, { method: "POST", headers: { "Content-Type": "application/json" }, signal: c ? c.signal : undefined, body: JSON.stringify(datos) })
      .then(function (r) { return r.json(); }).then(function (j) { clearTimeout(t); return j && j.ok && /^https:\/\//.test(j.url) ? j.url : null; })
      .catch(function () { clearTimeout(t); return null; });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (enviar.disabled || !cuenta.unidades) return;
    var val = function (n) { return (form.elements[n].value || "").trim(); };
    var fallo = function (msg, campo) { $("p-err").textContent = msg; form.elements[campo].focus(); };
    if (!val("nombre")) return fallo("Pon tu nombre y apellidos.", "nombre");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("email"))) return fallo("Pon un email válido.", "email");
    if (val("telefono").replace(/\D/g, "").length < 9) return fallo("Pon un teléfono para la entrega.", "telefono");
    if (!val("direccion")) return fallo("Pon la dirección de entrega.", "direccion");
    if (!T.provincia(val("cp"))) return fallo("Revisa el código postal: son 5 cifras.", "cp");
    if (!T.llega(val("cp"))) return fallo("En la web solo vendemos con envío a la península. Llámanos y vemos qué cuesta llevártelo.", "cp");
    if (!val("localidad")) return fallo("Pon la localidad.", "localidad");
    if (!form.elements.acepto.checked) return fallo("Tienes que aceptar las condiciones de venta.", "acepto");
    $("p-err").textContent = ""; enviar.disabled = true; enviar.textContent = "Un momento…";
    ref = ref || "S" + Date.now().toString(36).toUpperCase();

    var c = cuenta, total = euros(c.total), que = c.lineas.map(function (a) { return a.n + " × " + a.nombre + " (" + a.detalle.toLowerCase() + ")"; });
    var corto = c.lineas.length === 1 ? que[0] : c.unidades + " artículos", datos = { pedido: ref };
    que.forEach(function (q, i) { datos["producto_" + (i + 1)] = q + " = " + euros(c.lineas[i].importe); });
    if (c.descuento) datos.descuento = codigo + ", −" + euros(c.descuento);
    datos.envio = euros(c.envio); datos.total = total; datos.peso = c.peso + " kg aprox.";
    ["nombre", "email", "telefono", "nif", "direccion", "cp", "localidad"].forEach(function (k) { datos[k] = val(k) || "-"; });
    datos.provincia = T.provincia(val("cp")); datos.observaciones = val("observaciones") || "-";

    pedirEnlace({ ref: ref, lineas: lineas, codigo: codigo, total: c.total, cliente: { nombre: val("nombre"), email: val("email"), telefono: val("telefono"), nif: val("nif"), direccion: val("direccion"), cp: val("cp"), localidad: val("localidad"), observaciones: val("observaciones") } }).then(function (url) {
      var fd = new FormData();
      fd.append("_subject", "Pedido " + ref + " SIN PAGAR TODAVÍA: " + corto + ", " + total);
      fd.append("_template", "table"); fd.append("_honey", val("_honey"));
      fd.append("estado", url ? "El cliente ha pasado a pagar en Square. No fabriques hasta ver el cobro en Square." : "SIN PAGAR. Mándale el enlace de pago de Square por email.");
      Object.keys(datos).forEach(function (k) { fd.append(k, datos[k]); });
      if (!url) fd.append("_autoresponse", "Hola, hemos recibido tu pedido " + ref + " en BRASER: " + que.join("; ") + ". Total: " + total + ", IVA y envío incluidos. Te mandamos por email el enlace para pagarlo con tarjeta y, en cuanto lo pagues, empezamos. Si tienes cualquier duda, llámanos al 655 33 19 55.");
      var aviso = fetch("https://formsubmit.co/ajax/info@braser.es", { method: "POST", headers: { Accept: "application/json" }, body: fd }).then(function (r) { return r.json(); }).then(function (j) { if (!j || String(j.success) !== "true") throw new Error("formsubmit"); });
      if (url) {
        /* el pedido ya está guardado en Square: se le da un momento al correo y se pasa a pagar */
        try { localStorage.setItem("braser-pedido", JSON.stringify({ corto: corto, datos: datos })); } catch (e) { /* sin almacenamiento no hay segundo aviso */ }
        return Promise.race([aviso.catch(function () { }), espera(5000)]).then(function () { location.href = url; });
      }
      return aviso.then(function () {
        $("h-texto").textContent = "Tu número es " + ref + ". Te mandamos a " + val("email") + " el enlace para pagarlo con tarjeta y, en cuanto lo pagues, empezamos.";
        lineas = []; codigo = ""; pct = 0; ref = ""; guardar(); pintar(); form.reset(); $("p-prov").textContent = ""; ver("hecho"); enviar.disabled = false;
      });
    }).catch(function () {
      $("p-err").textContent = "No hemos podido registrar el pedido y no se te ha cobrado nada. Vuelve a intentarlo o llámanos al 655 33 19 55.";
      enviar.disabled = false; enviar.textContent = rotulo();
    });
  });

  leer(); pintar();
  if (codigo) probar(codigo, true);
  /* un enlace con ?codigo=... deja el descuento puesto */
  var pide = new URLSearchParams(location.search).get("codigo");
  if (pide) probar(pide, true);
})();
