/* Mesas, borriquetas y escuadras de soldadura: precios, opciones, fotos y compra */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* =====================================================================
     PRECIOS Y PORTES (IVA incluido): lo que se toca para ajustar.
     En la mesa, el kit va sin patas y PATAS es lo que se suma por ellas.
     Si cambias un precio, cámbialo también en su enlace de Square.
     ===================================================================== */
  var PATAS = 219, RUEDAS = 20;
  var PRODUCTOS = {
    mesa: {
      nombre: "Mesa de soldadura",
      s: { medida: "1200 × 600 mm", chapa: 6, kit: 449, peso: 85, total: 112, agujeros: 72, envio: 89 },
      m: { medida: "1200 × 800 mm", chapa: 6, kit: 549, peso: 101, total: 129, agujeros: 96, envio: 99 },
      l: { medida: "1500 × 1000 mm", chapa: 8, kit: 999, peso: 177, total: 204, agujeros: 150, envio: 129 }
    },
    borr: {
      nombre: "Borriqueta de soldadura",
      s: { medida: "1200 mm", chapa: 6, kit: 649, total: 106, agujeros: 80, envio: 99 },
      m: { medida: "1500 mm", chapa: 6, kit: 699, total: 112, agujeros: 98, envio: 109 },
      l: { medida: "2000 mm", chapa: 8, kit: 949, total: 143, agujeros: 128, envio: 129 }
    },
    esc: {
      e200: { nombre: "Escuadra 200", medida: "200 × 200 × 50 mm", chapa: 4, kit: 24, peso: "2,1", envio: 9.9, desc: "La de diario. Dos caras perforadas a 90 grados y ranura en la vertical." },
      e200s: { nombre: "Escuadra 200 sin esquina", medida: "200 × 200 × 50 mm", chapa: 4, kit: 24, peso: "1,9", envio: 9.9, desc: "Con el rincón libre, para soldar la junta sin soltar la pieza." },
      e250: { nombre: "Escuadra 250 ancha", medida: "250 × 250 × 100 mm", chapa: 4, kit: 45, peso: "3,7", envio: 9.9, desc: "El doble de apoyo, para tubo grande y piezas pesadas." },
      e500: { nombre: "Escuadra alta 500", medida: "250 × 500 × 50 mm", chapa: 4, kit: 59, peso: "5,4", envio: 9.9, desc: "Para montantes y patas. Úsala siempre atornillada a la mesa, porque suelta se cae de lado." },
      e3c: { nombre: "Esquina de tres caras", medida: "250 × 250 × 250 mm", chapa: 4, kit: 75, peso: "5,7", envio: 9.9, desc: "Para unir tres tubos en una esquina, como en la base de una estructura." },
      sop: { nombre: "Soporte para tornillo de banco", medida: "250 × 250 × 150 mm", chapa: 6, kit: 79, peso: "6,9", envio: 9.9, desc: "Se atornilla al lateral de la mesa, a ras del tablero. El tornillo de banco no va incluido." },
      topes: { nombre: "Juego de 4 topes", medida: "de 50 a 125 mm", chapa: 8, kit: 25, peso: "1", envio: 9.9, desc: "Recto con ranura, en V, excéntrico y giratorio. No hay que soldarlos." },
      gir: { nombre: "Escuadra giratoria", medida: "250 × 183 × 100 mm", chapa: 4, kit: 35, peso: "2", envio: 9.9, desc: "Gira hasta 45 grados a cada lado, con los ángulos grabados, y se fija con dos tornillos. A cero es una escuadra de 90 con diez agujeros para atornillarle otras piezas." },
      angulos: { nombre: "Bloque de ángulos", medida: "175 × 165 × 50 mm", chapa: 4, kit: 27, peso: "1,3", envio: 9.9, desc: "90, 60, 45 y 30 grados en una sola pieza, según la cara en que la apoyes. Arriba lleva una V para tubo redondo." },
      bloque: { nombre: "Bloque de apoyo", medida: "200 × 100 × 50 mm", chapa: 4, kit: 27, peso: "1,4", envio: 9.9, desc: "Levanta la pieza 50, 100 o 200 mm según cómo lo pongas. Por un extremo tiene una V para tubo redondo." },
      planas: { nombre: "Juego de 4 planas", medida: "regla de 400 mm, T, L y plantilla de ángulos", chapa: 8, kit: 45, peso: "4", envio: 9.9, desc: "Se atornillan a la mesa como tope y sirven para medir y marcar: la regla, la T y la L llevan los milímetros grabados, y la plantilla da 90, 60, 45 y 30 grados. No hay que soldarlas." },
      galgas: { nombre: "Juego de 12 galgas", medida: "60 × 80 mm", chapa: "de 1 a 6", kit: 19, peso: "1,1", envio: 9.9, desc: "Dos de cada grosor, para calzar y nivelar sin sacar el tornillo. Las esquinas miden el cordón de soldadura, de 3 a 12 mm. No hay que soldarlas." },
      antorcha: { nombre: "Soporte de antorcha y herramientas", medida: "250 × 115 × 100 mm", chapa: 4, kit: 29, peso: "1,7", envio: 9.9, desc: "Se atornilla al lateral de la mesa. Sitio para la antorcha, la piqueta, el cepillo, los alicates, las boquillas y las llaves allen." },
      pack4: { nombre: "Juego de 4 escuadras 200", medida: "200 × 200 × 50 mm", chapa: 4, kit: 85, peso: "8", envio: 9.9, desc: "Dos normales y dos sin esquina. Lo justo para empezar un marco." },
      packall: { nombre: "Juego completo", medida: "6 piezas y 4 topes", chapa: "4, 6 y 8", kit: 289, peso: "27", envio: 16.9, desc: "Las cuatro escuadras, la esquina de tres caras, el soporte para tornillo de banco y los 4 topes." }
    }
  };
  /* Enlaces de pago de Square. Sin enlace, el pedido llega igual y se manda el pago por email.
     Claves: mesa-s-kit, mesa-s-pies, mesa-s-ruedas, borr-s-pies, borr-s-ruedas, esc-e200... */
  var ENLACES = {
  };
  /* ===================================================================== */

  var tipo = document.body.dataset.producto, P = PRODUCTOS[tipo], actual = null, esc = tipo === "esc";
  function miles(t) { return t.replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function neto(n) { var p = (n / 1.21).toFixed(2).split("."); return miles(p[0]) + "," + p[1] + " €"; }
  function euros(n) { var p = n.toFixed(2).split("."); return miles(p[0]) + (p[1] === "00" ? "" : "," + p[1]) + " €"; }
  function poner(id, t) { if ($(id)) $(id).textContent = t; }

  function pintar(ev) {
    var k = $("modelo").value, m = P[k], f = $("formato") ? $("formato").value : "kit", lleva = tipo === "borr" || f === "kitp";
    var apoyo = lleva ? $("apoyo").value : "";
    var pr = m.kit + (f === "kitp" ? PATAS : 0) + (apoyo === "ruedas" ? RUEDAS : 0);
    var peso = lleva ? m.total : m.peso;
    var que = esc ? m.nombre + (/^(topes|planas|galgas)$/.test(k) ? "" : ", kit para soldar") :
      P.nombre + " de " + m.medida + ", kit " + (tipo === "mesa" ? (lleva ? "con patas y " : "sin patas") : "con ") + (lleva ? (apoyo === "ruedas" ? "ruedas con freno" : "pies regulables") : "");
    actual = { modelo: k, sku: tipo + "-" + k + (esc ? "" : "-" + (apoyo || "kit")), que: que, chapa: m.chapa, precio: pr, envio: m.envio, total: pr + m.envio, peso: peso };
    if ($("apoyo")) $("apoyo").parentNode.classList.toggle("oculta", !lleva);
    poner("precio", neto(pr)); poner("precio-iva", euros(pr));
    poner("d-medida", m.medida); poner("d-chapa", m.chapa + " mm"); poner("d-desc", m.desc || "");
    poner("d-peso", peso + " kg aprox."); poner("d-agujeros", m.agujeros + " de 16 mm");
    poner("d-alto", lleva ? "90 cm, regulable" : "Según tus patas");
    poner("d-envio", euros(m.envio)); poner("d-total", euros(actual.total)); poner("b-precio", euros(actual.total));
    poner("b-peso", "con IVA y envío · " + (esc ? m.nombre : m.medida));
    if (ev && ev.target.id === "modelo") {
      /* las primeras fotos cambian con el modelo */
      var base = "img/productos/", n = { s: 0, m: 1, l: 2 }[k];
      var mias = esc ? [base + "escuadra-" + k + "-1", base + (/^(planas|galgas)$/.test(k) ? "escuadras-accesorios" : /^(topes|pack)/.test(k) ? "escuadras-todas" : "escuadra-" + k + "-2")] :
        [base + (tipo === "mesa" ? ["mesa-soldadura-1200x600", "mesa-soldadura-1200x800", "mesa-soldadura-1500x1000"] : ["borriqueta-soldadura-1200", "borriqueta-soldadura-1500", "borriqueta-soldadura-2000"])[n]];
      var grandes = tira.querySelectorAll("img");
      mias.forEach(function (b, i) {
        fotos[i].dataset.grande = b + "-grande.jpg?v=" + V; fotos[i].firstElementChild.src = minis[i].firstElementChild.src = b + ".jpg?v=" + V;
        grandes[i].dataset.src = b + "-grande.jpg?v=" + V; if (grandes[i].src) grandes[i].src = grandes[i].dataset.src;
      });
      ir(carrusel, 0);
    }
  }
  var V = document.body.dataset.v || "1";
  $("opciones").addEventListener("change", pintar);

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

  /* ---------- compra: los datos llegan por email y el pago se hace en Square ---------- */
  var pedido = $("pedido"), form = $("form-pedido"), enviar = $("enviar"), ref = "";
  var FUERA = { "07": 1, "35": 1, "38": 1, "51": 1, "52": 1 };

  function abrir() {
    $("p-foto").src = fotos[0].firstElementChild.src;
    $("p-resumen").textContent = actual.que + ". " + actual.peso + " kg aprox.";
    $("p-precio").textContent = euros(actual.precio);
    $("p-envio").textContent = euros(actual.envio);
    $("p-total").textContent = euros(actual.total);
    $("p-err").textContent = "";
    enviar.textContent = boton();
    $("p-aviso").textContent = ENLACES[actual.sku] ? "Al continuar nos llegan tus datos de entrega y pasas a la página segura de Square para pagar con tarjeta." : "Nos llega tu pedido y te mandamos por email el enlace de Square para pagarlo con tarjeta.";
    pedido.showModal();
  }
  function boton() { return ENLACES[actual.sku] ? "Ir a pagar " + euros(actual.total) : "Enviar pedido"; }
  $("comprar").addEventListener("click", abrir);
  $("comprar-barra").addEventListener("click", abrir);
  $("cerrar-pedido").addEventListener("click", function () { pedido.close(); });
  pedido.addEventListener("click", function (ev) { if (ev.target === pedido) pedido.close(); });
  pedido.addEventListener("close", function () { form.hidden = false; $("hecho").hidden = true; });
  window.addEventListener("pageshow", function (ev) { if (ev.persisted) { enviar.disabled = false; enviar.textContent = boton(); } });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (enviar.disabled) return;
    var val = function (n) { return (form.elements[n].value || "").trim(); };
    var fallo = function (msg, campo) { $("p-err").textContent = msg; form.elements[campo].focus(); };
    if (!val("nombre")) return fallo("Pon tu nombre y apellidos.", "nombre");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("email"))) return fallo("Pon un email válido.", "email");
    if (val("telefono").replace(/\D/g, "").length < 9) return fallo("Pon un teléfono para la entrega.", "telefono");
    if (!val("direccion")) return fallo("Pon la dirección de entrega.", "direccion");
    if (!/^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(val("cp"))) return fallo("Revisa el código postal: son 5 cifras.", "cp");
    if (FUERA[val("cp").slice(0, 2)]) return fallo("En la web solo vendemos con envío a la península. Llámanos y vemos qué cuesta llevártelo.", "cp");
    if (!val("localidad")) return fallo("Pon la localidad.", "localidad");
    if (!val("provincia")) return fallo("Pon la provincia.", "provincia");
    if (!form.elements.acepto.checked) return fallo("Tienes que aceptar las condiciones de venta.", "acepto");
    $("p-err").textContent = "";
    var c = actual, enlace = ENLACES[c.sku], datos = {}, fd = new FormData();
    ref = ref || "S" + Date.now().toString(36).toUpperCase();
    datos.pedido = ref; datos.producto = c.que; datos.chapa = c.chapa + " mm"; datos.peso = c.peso + " kg";
    datos.precio = euros(c.precio); datos.envio = euros(c.envio); datos.total = euros(c.total);
    ["nombre", "email", "telefono", "nif", "direccion", "cp", "localidad", "provincia"].forEach(function (k) { datos[k] = val(k) || "-"; });
    datos.observaciones = val("observaciones") || "-";
    fd.append("_subject", "Pedido " + ref + " SIN PAGAR TODAVÍA: " + c.que + ", " + euros(c.total));
    fd.append("_template", "table");
    fd.append("_honey", val("_honey"));
    fd.append("estado", enlace ? "El cliente ha pasado a pagar en Square. No fabriques hasta ver el cobro en Square." : "SIN PAGAR. Mándale el enlace de pago de Square por email.");
    Object.keys(datos).forEach(function (k) { fd.append(k, datos[k]); });
    if (!enlace) fd.append("_autoresponse", "Hola, hemos recibido tu pedido " + ref + " en BRASER: " + c.que + ". Total: " + euros(c.total) + ", IVA y envío incluidos. Te mandamos por email el enlace para pagarlo con tarjeta y, en cuanto lo pagues, empezamos. Si tienes cualquier duda, llámanos al 655 33 19 55.");
    enviar.disabled = true; enviar.textContent = "Un momento…";
    fetch("https://formsubmit.co/ajax/info@braser.es", { method: "POST", headers: { Accept: "application/json" }, body: fd, keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || String(j.success) !== "true") throw new Error("formsubmit"); })
      .then(function () {
        if (enlace) {
          try { localStorage.setItem("braser-pedido", JSON.stringify(datos)); } catch (e) { /* sin almacenamiento no hay segundo aviso */ }
          location.href = enlace;
          return true;
        }
        $("h-titulo").textContent = "Pedido recibido";
        $("h-texto").textContent = "Tu número es " + ref + ". Te mandamos a " + val("email") + " el enlace para pagarlo con tarjeta y, en cuanto lo pagues, empezamos.";
        form.hidden = true; $("hecho").hidden = false; pedido.scrollTop = 0; form.reset(); ref = "";
      })
      .catch(function () { $("p-err").textContent = "No hemos podido registrar el pedido y no se te ha cobrado nada. Vuelve a intentarlo o llámanos al 655 33 19 55."; })
      .then(function (fuera) { if (!fuera) { enviar.disabled = false; enviar.textContent = boton(); } });
  });

  /* tarjetas de medida: eligen el modelo y vuelven a la ficha */
  document.querySelectorAll("[data-elige]").forEach(function (b) {
    b.addEventListener("click", function () {
      $("modelo").value = b.dataset.elige; pintar({ target: $("modelo") });
      document.querySelector(".ficha").scrollIntoView({ behavior: suave ? "smooth" : "auto" });
    });
  });
  /* el vídeo del láser se mueve solo cuando está a la vista */
  var corte = document.querySelector(".laser video");
  if (corte) {
    if (!suave || !window.IntersectionObserver) corte.controls = true;
    else new IntersectionObserver(function (e) { if (e[0].isIntersecting) { var p = corte.play(); if (p) p.catch(function () { corte.controls = true; }); } else corte.pause(); }, { threshold: .25 }).observe(corte);
  }

  pintar();
  var pide = new URLSearchParams(location.search).get("m");
  if (pide && P[pide] && pide !== "nombre") { $("modelo").value = pide; pintar({ target: $("modelo") }); }
})();
