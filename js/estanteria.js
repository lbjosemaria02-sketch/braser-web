(function () {
  "use strict";

  /* los precios, las medidas y el envío están en js/tarifas.js */
  var T = window.BRASER_TARIFAS, MEDIDAS = T.MEDIDAS, PROVINCIAS = T.PROVINCIAS, ENVIO = T.ENVIO;
  var calcular = T.calcular, describir = T.describir, euros = T.euros, cm = T.cm;

  var $ = function (id) { return document.getElementById(id); };
  var decimal = function (n) { return (Math.floor(n * 10) / 10).toString().replace(".", ","); };
  var opcion = function (sel, valor, texto) { var o = document.createElement("option"); o.value = valor; o.textContent = texto; sel.appendChild(o); };

  /* ---------- desplegables ---------- */
  /* medidas de serie y, al final, la que ponga el cliente entre el mínimo y el máximo */
  Object.keys(MEDIDAS).forEach(function (id) {
    MEDIDAS[id].forEach(function (n) { opcion($(id), n, n + " cm"); });
    opcion($(id), "otra", "Otra medida");
    $(id).addEventListener("change", function () {
      var otra = $(id + "-otra");
      otra.parentNode.hidden = $(id).value !== "otra";
      if ($(id).value !== "otra") { otra.dataset.previa = $(id).value; return; }
      if (!otra.value) otra.value = otra.dataset.previa || otra.max;
      otra.focus(); otra.select();
    });
  });
  [2, 3, 4, 5].forEach(function (n) { opcion($("filas"), n, n); opcion($("columnas"), n, n); });
  [2, 3, 4, 5, 6].forEach(function (n) { opcion($("apoyo"), n, "Patas de " + n + " cm"); });
  opcion($("apoyo"), "pared", "Colgada en la pared");
  opcion($("provincia"), "", "Elige provincia");
  Object.keys(PROVINCIAS).forEach(function (p) { opcion($("provincia"), p, p); });
  opcion($("provincia"), "fuera", "Baleares, Canarias, Ceuta, Melilla u otro país");

  $("ancho").value = 200; $("alto").value = 100; $("fondo").value = 40;
  $("filas").value = 3; $("columnas").value = 3; $("apoyo").value = 3; $("provincia").value = "";

  /* ---------- cálculo ---------- */
  function medida(id) {
    if ($(id).value !== "otra") return +$(id).value;
    var lista = MEDIDAS[id], n = Math.round(parseFloat(String($(id + "-otra").value).replace(",", ".")) * 10) / 10;
    return n >= lista[0] && n <= lista[lista.length - 1] ? n : NaN;
  }

  var actual = null;

  function leer(escribiendo) {
    var ancho = medida("ancho"), alto = medida("alto"), fondo = medida("fondo"), avisos = [];
    var mal = isNaN(ancho) || isNaN(alto) || isNaN(fondo);
    if (isNaN(ancho)) avisos.push("El ancho tiene que estar entre 100 y 200 cm.");
    if (isNaN(alto)) avisos.push("El alto tiene que estar entre 100 y 150 cm.");
    if (isNaN(fondo)) avisos.push("El fondo tiene que estar entre 40 y 48 cm.");
    if (mal && escribiendo) return null;      /* aún está tecleando: se avisa al salir de la casilla */

    /* más de 140 cm de ancho: mínimo 3 columnas, para que la balda no se combe */
    var dos = $("columnas").querySelector('option[value="2"]');
    dos.disabled = ancho > 140;
    dos.textContent = ancho > 140 ? "2 (hasta 140 cm de ancho)" : "2";
    if (ancho > 140 && $("columnas").value === "2") {
      $("columnas").value = 3;
      avisos.push("Con más de 140 cm de ancho, mínimo 3 columnas.");
    }
    /* colgada, solo hasta 100 cm de alto */
    var pared = $("apoyo").querySelector('option[value="pared"]');
    pared.disabled = alto > 100;
    pared.textContent = "Colgada en la pared" + (alto > 100 ? " (hasta 100 cm de alto)" : "");
    if (alto > 100) {
      if ($("apoyo").value === "pared") $("apoyo").value = 3;
      avisos.push("Con más de 100 cm de alto hay que sujetarla a la pared.");
    }
    $("aviso").textContent = avisos.join(" ");
    if (mal) return null;
    return { ancho: ancho, alto: alto, fondo: fondo, filas: +$("filas").value, columnas: +$("columnas").value, apoyo: $("apoyo").value, provincia: $("provincia").value };
  }

  function pintar(ev) {
    $("fallo").textContent = "";
    var c = leer(ev && ev.type === "input");
    actual = null;
    $("comprar").disabled = $("comprar-barra").disabled = !c;
    if (!c) return;
    var r = calcular(c), p = PROVINCIAS[c.provincia];
    c.precio = r.precio; c.peso = r.peso;
    c.fuera = c.provincia === "fuera";
    c.envio = p ? (p[1] ? 0 : ENVIO) : null;
    c.total = c.envio === null ? null : c.precio + c.envio;
    actual = c;

    $("precio").textContent = euros(c.precio);
    $("d-peso").textContent = c.peso + " kg aprox.";
    $("d-hueco").textContent = decimal(r.huecoAncho) + " × " + decimal(r.huecoAlto) + " cm";
    $("d-envio").textContent = c.fuera ? "A consultar" : c.envio === null ? "Según provincia" : c.envio ? euros(c.envio) : "Gratis";
    $("d-total").textContent = euros(c.total === null ? c.precio : c.total);
    $("l-total").textContent = c.total === null ? "Total sin envío" : "Total";
    $("comprar").textContent = c.fuera ? "Consultar envío" : "Comprar";
    $("comprar-barra").textContent = c.fuera ? "Consultar" : "Comprar";
    $("b-precio").textContent = euros(c.total === null ? c.precio : c.total);
    $("b-peso").textContent = cm(c.ancho) + " × " + cm(c.alto) + " cm · " + c.peso + " kg";
    dibujar(c);
  }

  /* ---------- dibujo a escala ---------- */
  function dibujar(c) {
    var W = 640, suelo = 388, esc = 2.2;                /* 2,2 px por cm: 200 cm = 440 px */
    var w = c.ancho * esc, h = c.alto * esc;
    var patas = c.apoyo === "pared" ? 0 : +c.apoyo;
    var y1 = c.apoyo === "pared" ? suelo - 80 : suelo - patas * esc, y0 = y1 - h;
    var x0 = (W - 50 - w) / 2, x1 = x0 + w;
    var k = 1 - c.fondo / 330;                          /* cuánto encoge el plano de atrás */
    var fx = (x0 + x1) / 2, fy = y0 + h * .3;           /* punto de fuga */
    var atras = function (x, y) { return [fx + (x - fx) * k, fy + (y - fy) * k]; };
    var num = function (n) { return n.toFixed(1); };
    var s = "", f, q;

    if (c.apoyo !== "pared") {
      /* sombra y patas */
      s += '<ellipse cx="' + num(fx) + '" cy="' + (suelo + 1) + '" rx="' + num(w / 2 + 6) + '" ry="5" fill="#d9d4cd"/>';
      /* tubo de 6 × 6 cm; las de los extremos, 5 cm metidas para que no se vean de lado */
      for (q = 0; q <= c.columnas; q++) {
        var px = x0 + w * q / c.columnas + (q === 0 ? 8 : q === c.columnas ? -8 : 0) * esc;
        s += '<rect x="' + num(px - 3 * esc) + '" y="' + num(y1) + '" width="' + num(6 * esc) + '" height="' + num(patas * esc) + '" fill="#2b2e30"/>';
      }
    }
    /* cada hueco es una ventana: se pintan solo las caras interiores que se ven */
    for (f = 0; f < c.filas; f++) for (q = 0; q < c.columnas; q++) {
      var l = x0 + w * q / c.columnas, d = x0 + w * (q + 1) / c.columnas;
      var t = y0 + h * f / c.filas, b = y0 + h * (f + 1) / c.filas;
      var P = [[l, t], [d, t], [d, b], [l, b]], B = P.map(function (p) { return atras(p[0], p[1]); });
      var cara = function (m, n, color) {
        return '<path fill="' + color + '" d="M' + [P[m], P[n], B[n], B[m]].map(function (p) { return num(p[0] - l) + " " + num(p[1] - t); }).join("L") + 'Z"/>';
      };
      s += '<svg x="' + num(l) + '" y="' + num(t) + '" width="' + num(d - l) + '" height="' + num(b - t) + '">';
      if (B[0][0] > l) s += cara(3, 0, "#43484b");
      if (B[1][0] < d) s += cara(1, 2, "#3b4043");
      if (B[0][1] > t) s += cara(0, 1, "#2e3234");
      if (B[3][1] < b) s += cara(2, 3, "#565c5f");
      s += "</svg>";
    }
    /* cantos de la chapa */
    var g = "";
    for (f = 0; f <= c.filas; f++) g += "M" + num(x0) + " " + num(y0 + h * f / c.filas) + "H" + num(x1);
    for (q = 0; q <= c.columnas; q++) g += "M" + num(x0 + w * q / c.columnas) + " " + num(y0) + "V" + num(y1);
    s += '<path d="' + g + '" fill="none" stroke="#1d2022" stroke-width="2" stroke-linecap="square"/>';
    /* suelo y cotas */
    s += '<path d="M30 ' + (suelo + .5) + "H" + (W - 30) + '" stroke="#bdb6ad"/>';
    var cy = y0 - 18, cx = x1 + 18;
    s += '<path d="M' + num(x0) + " " + num(cy) + "H" + num(x1) + "M" + num(x0) + " " + num(cy - 5) + "v10M" + num(x1) + " " + num(cy - 5) + "v10M" +
      num(cx) + " " + num(y0) + "V" + num(y1) + "M" + num(cx - 5) + " " + num(y0) + "h10M" + num(cx - 5) + " " + num(y1) + 'h10" fill="none" stroke="#161616"/>';
    s += '<text x="' + num(fx) + '" y="' + num(cy - 9) + '" text-anchor="middle">' + cm(c.ancho) + " cm</text>";
    s += '<text x="' + num(cx + 9) + '" y="' + num((y0 + y1) / 2 + 5) + '">' + cm(c.alto) + " cm</text>";
    s += '<text x="' + num(fx) + '" y="' + (suelo + 28) + '" text-anchor="middle">Fondo ' + cm(c.fondo) + " cm</text>";
    $("plano").innerHTML = s;
    $("plano").setAttribute("aria-label", "Dibujo a escala: " + describir(c));
  }

  $("opciones").addEventListener("change", pintar);
  $("opciones").addEventListener("input", function (ev) { if (ev.target.type === "number") pintar(ev); });

  /* ---------- fotos ---------- */
  var carrusel = $("carrusel"), minis = [].slice.call(document.querySelectorAll(".minis button"));
  var fotos = [].slice.call(carrusel.children), foto = 0;
  var suave = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function ir(caja, n, sinAnimar) { caja.scrollTo({ left: n * caja.clientWidth, behavior: suave && !sinAnimar ? "smooth" : "auto" }); }
  function pasar(caja, paso) {
    var n = Math.round(caja.scrollLeft / caja.clientWidth) + paso, t = fotos.length;
    ir(caja, (n + t) % t);
  }
  carrusel.addEventListener("scroll", function () {
    var n = Math.round(carrusel.scrollLeft / carrusel.clientWidth);
    if (n === foto) return;
    foto = n;
    minis.forEach(function (m, k) { m.setAttribute("aria-current", k === n ? "true" : "false"); });
    $("cuenta").textContent = (n + 1) + " / " + fotos.length;
  }, { passive: true });
  minis.forEach(function (m, k) { m.addEventListener("click", function () { ir(carrusel, k); }); });
  document.querySelectorAll("[data-paso]").forEach(function (b) {
    b.addEventListener("click", function () { lejos(); pasar($(b.dataset.caja), +b.dataset.paso); });
  });

  /* foto ampliada: un toque acerca, otro aleja */
  var zoom = $("zoom"), tira = $("tira");
  fotos.forEach(function (b, k) {
    var hoja = document.createElement("div"), img = document.createElement("img");
    hoja.className = "hoja"; img.alt = b.firstElementChild.alt; img.dataset.src = b.dataset.grande; img.draggable = false;
    hoja.appendChild(img); tira.appendChild(hoja);
    b.addEventListener("click", function () {
      tira.querySelectorAll("img").forEach(function (im) { if (!im.src) im.src = im.dataset.src; });
      zoom.showModal(); ir(tira, k, true);
    });
    var movido = false, desde = null;
    img.addEventListener("click", function (ev) {
      if (movido) { movido = false; return; }
      if (hoja.classList.contains("cerca")) return lejos();
      var r = img.getBoundingClientRect(), rx = (ev.clientX - r.left) / r.width, ry = (ev.clientY - r.top) / r.height;
      hoja.style.setProperty("--w", Math.max(r.width * 2.4, hoja.clientWidth * 1.6) + "px");
      hoja.classList.add("cerca"); zoom.classList.add("quieto");
      hoja.scrollLeft = img.offsetWidth * rx - hoja.clientWidth / 2;
      hoja.scrollTop = img.offsetHeight * ry - hoja.clientHeight / 2;
    });
    /* arrastrar con el ratón cuando está acercada */
    hoja.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType === "mouse" && hoja.classList.contains("cerca")) desde = [ev.clientX, ev.clientY, hoja.scrollLeft, hoja.scrollTop];
    });
    hoja.addEventListener("pointermove", function (ev) {
      if (!desde) return;
      var dx = ev.clientX - desde[0], dy = ev.clientY - desde[1];
      if (Math.abs(dx) + Math.abs(dy) > 4) movido = true;
      hoja.scrollLeft = desde[2] - dx; hoja.scrollTop = desde[3] - dy;
    });
    ["pointerup", "pointerleave"].forEach(function (e) { hoja.addEventListener(e, function () { desde = null; }); });
  });
  function lejos() {
    tira.querySelectorAll(".cerca").forEach(function (h) { h.classList.remove("cerca"); });
    zoom.classList.remove("quieto");
  }
  zoom.addEventListener("close", function () { lejos(); ir(carrusel, Math.round(tira.scrollLeft / (tira.clientWidth || 1)) || foto, true); });
  $("cerrar-zoom").addEventListener("click", function () { ir(carrusel, Math.round(tira.scrollLeft / tira.clientWidth), true); zoom.close(); });
  zoom.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { ev.preventDefault(); lejos(); pasar(tira, ev.key === "ArrowRight" ? 1 : -1); }
  });

  /* ---------- pedido ---------- */
  var pedido = $("pedido"), form = $("form-pedido"), enviar = $("enviar");
  var PAGO = window.BRASER_PAGO, PREVIA = window.BRASER_PREVIA, cobrando = false;
  var via = function () { return form.elements.pago.value; };
  /* con tarjeta se paga aquí mismo si Square está conectado (js/pago.js) */
  var aqui = function () { return via() === "tarjeta" && (PAGO.activo || PREVIA); };

  function abrir() {
    if (!actual) return;
    if (!actual.provincia) {
      $("fallo").textContent = "Elige la provincia de entrega para calcular el envío.";
      $("provincia").scrollIntoView({ block: "center", behavior: suave ? "smooth" : "auto" });
      $("provincia").focus({ preventScroll: true });
      return;
    }
    if (actual.fuera) {
      location.href = "mailto:info@braser.es?subject=" + encodeURIComponent("Envío de una estantería a medida") +
        "&body=" + encodeURIComponent("Hola, quiero saber cuánto cuesta el envío de esta estantería: " + describir(actual) + ".\n\nLugar de entrega: ");
      $("fallo").textContent = "Escríbenos a info@braser.es o llámanos al 655 33 19 55 y te decimos el precio del envío.";
      return;
    }
    $("p-resumen").textContent = describir(actual) + ". " + actual.peso + " kg aprox.";
    $("p-precio").textContent = euros(actual.precio);
    $("p-envio").textContent = (actual.envio ? euros(actual.envio) : "Gratis") + " (" + actual.provincia + ")";
    $("p-total").textContent = euros(actual.total);
    $("p-err").textContent = "";
    pedido.showModal();
    elegir();
  }

  function rotulo() { enviar.disabled = false; enviar.textContent = aqui() ? "Pagar " + euros(actual.total) : "Enviar pedido"; }
  function elegir() {
    $("caja-tarjeta").hidden = !aqui();
    $("p-err").textContent = "";
    rotulo();
    if (!aqui() || PREVIA) return;
    enviar.disabled = true;
    PAGO.montar("#tarjeta").then(function () { if (!cobrando) rotulo(); }, function () {
      if (!aqui()) return;
      $("p-err").textContent = "No se ha podido cargar el pago con tarjeta. Vuelve a intentarlo, elige transferencia o llámanos al 655 33 19 55.";
    });
  }
  if (PAGO.activo || PREVIA) $("t-tarjeta").textContent = "Pagas ahora, sin salir de esta página.";
  [].forEach.call(form.elements.pago, function (r) { r.addEventListener("change", elegir); });

  $("comprar").addEventListener("click", abrir);
  $("comprar-barra").addEventListener("click", abrir);
  /* mientras se está cobrando no se puede cerrar */
  var cerrar = function () { if (!cobrando) pedido.close(); };
  $("cerrar-pedido").addEventListener("click", cerrar);
  pedido.addEventListener("click", function (ev) { if (ev.target === pedido) cerrar(); });
  pedido.addEventListener("cancel", function (ev) { if (cobrando) ev.preventDefault(); });
  pedido.addEventListener("close", function () { form.hidden = false; $("hecho").hidden = true; });
  window.addEventListener("beforeunload", function (ev) { if (cobrando) { ev.preventDefault(); ev.returnValue = ""; } });

  function terminado(titulo, texto, recibo) {
    $("h-titulo").textContent = titulo; $("h-texto").textContent = texto;
    $("h-recibo").hidden = !recibo; if (recibo) $("h-recibo").firstElementChild.href = recibo;
    form.hidden = true; $("hecho").hidden = false; pedido.scrollTop = 0;
  }

  /* El número de pedido se mantiene mientras no cambie nada: así, si un pago falla y se
     repite, Square lo ve como el mismo pedido y no deja pagarlo dos veces. */
  var ultimo = { firma: "", ref: "" };
  function numero(firma) {
    if (firma !== ultimo.firma) ultimo = { firma: firma, ref: "E" + Date.now().toString(36).toUpperCase() };
    return ultimo.ref;
  }

  /* correo con el pedido para BRASER y respuesta automática para el cliente */
  function avisar(c, ref, val, pago, respuesta) {
    var datos = new FormData();
    var pon = function (k, v) { datos.append(k, v); };
    pon("_subject", (PAGO.pruebas ? "PRUEBA. " : "") + "Pedido " + ref + ": estantería " + cm(c.ancho) + " × " + cm(c.alto) + " cm, " + euros(c.total));
    pon("_template", "table");
    pon("_autoresponse", "Hola, hemos recibido tu pedido " + ref + " en BRASER: estantería de acero de " + describir(c) + ". Total: " + euros(c.total) + ", IVA incluido. " + respuesta + " Se fabrica por encargo: lo normal es un mes, y te confirmamos la fecha de entrega por email. Si tienes cualquier duda, llámanos al 655 33 19 55.");
    pon("_honey", val("_honey"));
    pon("pedido", ref);
    pon("pago", pago);
    pon("ancho", cm(c.ancho) + " cm"); pon("alto", cm(c.alto) + " cm"); pon("fondo", cm(c.fondo) + " cm");
    pon("filas", c.filas); pon("columnas", c.columnas);
    pon("apoyo", c.apoyo === "pared" ? "Colgada en la pared" : "Patas de " + c.apoyo + " cm de alto (tubo 60 × 60)");
    pon("peso", c.peso + " kg"); pon("precio", euros(c.precio)); pon("envio", c.envio ? euros(c.envio) : "Gratis"); pon("total", euros(c.total));
    ["nombre", "email", "telefono", "direccion", "cp", "localidad"].forEach(function (k) { pon(k, val(k)); });
    pon("provincia", c.provincia); pon("observaciones", val("observaciones") || "-");
    return fetch("https://formsubmit.co/ajax/info@braser.es", { method: "POST", headers: { Accept: "application/json" }, body: datos, keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || String(j.success) !== "true") throw new Error("formsubmit"); });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (enviar.disabled) return;
    var val = function (n) { return (form.elements[n].value || "").trim(); };
    var fallo = function (msg, campo) { $("p-err").textContent = msg; form.elements[campo].focus(); };
    if (!val("nombre")) return fallo("Pon tu nombre y apellidos.", "nombre");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("email"))) return fallo("Pon un email válido.", "email");
    if (val("telefono").replace(/\D/g, "").length < 9) return fallo("Pon un teléfono para concertar la entrega.", "telefono");
    if (!val("direccion")) return fallo("Pon la dirección de entrega.", "direccion");
    if (!/^\d{5}$/.test(val("cp"))) return fallo("El código postal son 5 cifras.", "cp");
    if (val("cp").slice(0, 2) !== PROVINCIAS[actual.provincia][0]) return fallo("Ese código postal no es de " + actual.provincia + ". Revísalo o cambia la provincia.", "cp");
    if (!val("localidad")) return fallo("Pon la localidad.", "localidad");
    if (!form.elements.acepto.checked) return fallo("Tienes que aceptar las condiciones de venta.", "acepto");
    $("p-err").textContent = "";

    if (PREVIA) {
      return terminado("Hasta aquí llega la vista previa", aqui() ?
        "En la web de verdad, ahora se cobrarían " + euros(actual.total) + " en la tarjeta y verías aquí la confirmación y el recibo. No se ha enviado ni cobrado nada." :
        "En la web de verdad, ahora te llegaría el pedido por correo y le mandarías al cliente el número de cuenta. No se ha enviado nada.");
    }

    var c = actual, cliente = {};
    ["nombre", "email", "telefono", "direccion", "cp", "localidad", "observaciones"].forEach(function (k) { cliente[k] = val(k); });
    var medidas = { ancho: c.ancho, alto: c.alto, fondo: c.fondo, filas: c.filas, columnas: c.columnas, apoyo: c.apoyo };
    var ref = numero(JSON.stringify([medidas, c.provincia, cliente]));
    enviar.disabled = true;

    if (aqui()) {
      cobrando = true; enviar.textContent = "Cobrando, no cierres la página…";
      PAGO.cobrar({ ref: ref, producto: "estanteria", medidas: medidas, provincia: c.provincia, total: c.total, cliente: cliente })
        .then(function (r) {
          var fin = function () {
            cobrando = false;
            terminado("Pago recibido. Gracias", "Tu número de pedido es " + ref + ". Hemos cobrado " + euros(c.total) + " y te escribimos a " + val("email") + " con la fecha de entrega: lo normal es un mes.", r.recibo);
            form.reset(); ultimo = { firma: "", ref: "" }; rotulo();
          };
          /* ya está cobrado: aunque falle el correo, el pedido entero queda en Square */
          return avisar(c, ref, val, "PAGADO con tarjeta en Square. Pago " + r.pago, "Ya hemos cobrado tu pago con tarjeta.").then(fin, fin);
        })
        .catch(function (e) {
          cobrando = false; rotulo();
          if (e.duda) {
            avisar(c, ref, val, "DUDOSO: se cortó la conexión al pagar con tarjeta. Mira en Square si está cobrado.", "Se ha cortado la conexión al pagar: lo miramos y te decimos.").catch(function () {});
            return terminado("Falta comprobar tu pago", e.texto + " Tu número de pedido es " + ref + ".");
          }
          $("p-err").textContent = e.texto || "No se ha podido cobrar. Vuelve a intentarlo o llámanos al 655 33 19 55.";
        });
      return;
    }

    var trans = via() === "transferencia";
    enviar.textContent = "Un momento…";
    avisar(c, ref, val, trans ? "Transferencia: mándale el número de cuenta." : "Tarjeta: mándale el enlace de pago de Square.",
      trans ? "En breve te mandamos el número de cuenta para la transferencia, y empezamos en cuanto llegue." : "En breve te mandamos el enlace para pagar con tarjeta, y empezamos en cuanto esté pagado.")
      .then(function () {
        terminado("Pedido recibido", "Tu número de pedido es " + ref + ". Te mandamos " + (trans ? "el número de cuenta" : "el enlace de pago") + " a " + val("email") + " y empezamos en cuanto " + (trans ? "llegue la transferencia." : "esté pagado."));
        form.reset(); ultimo = { firma: "", ref: "" }; rotulo();
      })
      .catch(function () {
        rotulo();
        $("p-err").textContent = "No hemos podido registrar el pedido y no se ha cobrado nada. Vuelve a intentarlo o llámanos al 655 33 19 55.";
      });
  });

  pintar();
})();
