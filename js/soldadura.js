/* Mesas y borriquetas de soldadura: precios, opciones, fotos y reserva */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* =====================================================================
     PRECIOS (IVA incluido): lo que se toca para ajustar
     kit = piezas para soldar · montada = soldada y pintada, con patas y pies
     En la mesa, el kit va sin patas y PATAS es lo que se suma por ellas.
     Si cambias un precio, cambia también el «Desde» de index.html y productos.html.
     ===================================================================== */
  var PATAS = 189, RUEDAS = 20;
  var PRODUCTOS = {
    mesa: {
      nombre: "Mesa de soldadura",
      s: { medida: "1200 × 600 mm", chapa: 6, kit: 379, montada: 749, peso: 81, total: 109, agujeros: 253, envioKit: 89 },
      m: { medida: "1200 × 800 mm", chapa: 6, kit: 449, montada: 849, peso: 97, total: 125, agujeros: 345, envioKit: 89 },
      l: { medida: "1500 × 1000 mm", chapa: 8, kit: 849, montada: 1249, peso: 169, total: 197, agujeros: 551, envioKit: 129 }
    },
    borr: {
      nombre: "Borriqueta de soldadura",
      s: { medida: "1200 mm", chapa: 6, kit: 529, montada: 729, total: 105, agujeros: 173, envioKit: 89 },
      m: { medida: "1500 mm", chapa: 6, kit: 579, montada: 779, total: 111, agujeros: 215, envioKit: 89 },
      l: { medida: "2000 mm", chapa: 6, kit: 639, montada: 839, total: 124, agujeros: 285, envioKit: 89 }
    }
  };
  var ENVIO_MONTADA = 149;
  var ENVIO_CERCA = 49;     /* provincias marcadas con true */
  var PROVINCIAS = {
    "A Coruña": ["15"], "Álava": ["01"], "Albacete": ["02"], "Alicante": ["03"], "Almería": ["04"], "Asturias": ["33"],
    "Ávila": ["05"], "Badajoz": ["06", true], "Barcelona": ["08"], "Bizkaia": ["48"], "Burgos": ["09"], "Cáceres": ["10", true],
    "Cádiz": ["11"], "Cantabria": ["39"], "Castellón": ["12"], "Ciudad Real": ["13"], "Córdoba": ["14"], "Cuenca": ["16"],
    "Gipuzkoa": ["20"], "Girona": ["17"], "Granada": ["18"], "Guadalajara": ["19"], "Huelva": ["21", true], "Huesca": ["22"],
    "Jaén": ["23"], "La Rioja": ["26"], "León": ["24"], "Lleida": ["25"], "Lugo": ["27"], "Madrid": ["28"], "Málaga": ["29"],
    "Murcia": ["30"], "Navarra": ["31"], "Ourense": ["32"], "Palencia": ["34"], "Pontevedra": ["36"], "Salamanca": ["37"],
    "Segovia": ["40"], "Sevilla": ["41", true], "Soria": ["42"], "Tarragona": ["43"], "Teruel": ["44"], "Toledo": ["45"],
    "Valencia": ["46"], "Valladolid": ["47"], "Zamora": ["49"], "Zaragoza": ["50"]
  };
  /* ===================================================================== */

  var tipo = document.body.dataset.producto, P = PRODUCTOS[tipo], actual = null;
  var FORMATO = { kit: tipo === "mesa" ? "kit sin patas" : "kit para soldar", kitp: "kit con patas", montada: "montada, soldada y pintada" };
  function neto(n) { var p = (n / 1.21).toFixed(2).split("."); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + p[1] + " €"; }
  function euros(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €"; }

  Object.keys(PROVINCIAS).sort(function (a, b) { return a.localeCompare(b, "es"); }).forEach(function (p) { $("provincia").add(new Option(p, p)); });
  $("provincia").insertBefore(new Option("Elige provincia", "", true, true), $("provincia").firstChild);
  $("provincia").value = "";

  function describir(c) {
    return P.nombre + " de " + c.medida + ", " + FORMATO[c.formato] + (c.apoyo ? ", con " + (c.apoyo === "ruedas" ? "ruedas con freno" : "pies regulables") : "");
  }
  function pintar(ev) {
    var m = P[$("modelo").value], f = $("formato").value, lleva = !(tipo === "mesa" && f === "kit");
    var pr = f === "montada" ? m.montada : m.kit + (f === "kitp" ? PATAS : 0);
    var apoyo = lleva ? $("apoyo").value : "";
    if (apoyo === "ruedas") pr += RUEDAS;
    var pv = $("provincia").value;
    var envio = pv ? (PROVINCIAS[pv][1] ? ENVIO_CERCA : f === "montada" ? ENVIO_MONTADA : m.envioKit) : null;
    var peso = lleva ? m.total : m.peso;
    actual = { modelo: $("modelo").value, medida: m.medida, chapa: m.chapa, formato: f, apoyo: apoyo, provincia: pv, precio: pr, envio: envio, total: pr + (envio || 0), peso: peso };
    $("apoyo").parentNode.classList.toggle("oculta", !lleva);
    $("sin-patas").hidden = lleva;
    $("precio").textContent = neto(pr);
    $("precio-iva").textContent = euros(pr); $("d-iva").textContent = euros(pr);
    $("d-peso").textContent = peso + " kg aprox.";
    $("d-agujeros").textContent = m.agujeros + " de 16 mm";
    $("d-alto").textContent = lleva ? "90 cm, regulable" : "Según tus patas";
    $("d-envio").textContent = envio === null ? "Elige provincia" : euros(envio);
    $("l-total").textContent = envio === null ? "Total con IVA, sin envío" : "Total con IVA";
    $("d-total").textContent = euros(actual.total);
    $("b-precio").textContent = euros(actual.total);
    $("b-peso").textContent = "con IVA · " + m.medida;
    if (ev && ev.target.id === "provincia") $("fallo").textContent = "";
    if (ev && ev.target.id === "modelo") {
      if (tipo === "mesa") {   /* una sola foto principal, que cambia con la medida */
        var base = "img/productos/mesa-soldadura-" + { s: "1200x600", m: "1200x800", l: "1500x1000" }[actual.modelo];
        fotos[0].dataset.grande = base + "-grande.jpg"; fotos[0].firstElementChild.src = base + ".jpg"; minis[0].firstElementChild.src = base + ".jpg";
        var gr = tira.querySelector("img"); gr.dataset.src = base + "-grande.jpg"; if (gr.src) gr.src = gr.dataset.src;
        ir(carrusel, 0);
      } else ir(carrusel, $("modelo").selectedIndex);
    }
  }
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

  /* ---------- reserva ---------- */
  var pedido = $("pedido"), form = $("form-pedido"), enviar = $("enviar"), ref = "";

  function abrir() {
    if (!actual.provincia) {
      $("fallo").textContent = "Elige la provincia de entrega para calcular el envío.";
      $("provincia").scrollIntoView({ block: "center", behavior: suave ? "smooth" : "auto" });
      $("provincia").focus({ preventScroll: true });
      return;
    }
    $("p-foto").src = fotos[tipo === "mesa" ? 0 : $("modelo").selectedIndex].firstElementChild.src;
    $("p-resumen").textContent = describir(actual) + ". " + actual.peso + " kg aprox.";
    $("p-precio").textContent = euros(actual.precio);
    $("p-envio").textContent = euros(actual.envio) + " (" + actual.provincia + ")";
    $("p-total").textContent = euros(actual.total);
    $("p-err").textContent = "";
    pedido.showModal();
  }
  $("comprar").addEventListener("click", abrir);
  $("comprar-barra").addEventListener("click", abrir);
  $("cerrar-pedido").addEventListener("click", function () { pedido.close(); });
  pedido.addEventListener("click", function (ev) { if (ev.target === pedido) pedido.close(); });
  pedido.addEventListener("close", function () { form.hidden = false; $("hecho").hidden = true; });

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
    var c = actual, datos = new FormData(), pon = function (k, v) { datos.append(k, v); };
    ref = ref || "S" + Date.now().toString(36).toUpperCase();
    pon("_subject", "Reserva " + ref + ": " + describir(c) + ", " + euros(c.total));
    pon("_template", "table");
    pon("_autoresponse", "Hola, hemos recibido tu reserva " + ref + " en BRASER: " + describir(c) + ". Total: " + euros(c.total) + ", IVA y envío incluidos. No tienes que pagar nada todavía: te escribimos con la fecha de entrega y la carga máxima, y entonces decides. Si tienes cualquier duda, llámanos al 655 33 19 55.");
    pon("_honey", val("_honey"));
    pon("reserva", ref); pon("producto", describir(c)); pon("chapa", c.chapa + " mm"); pon("peso", c.peso + " kg");
    pon("precio", euros(c.precio)); pon("envio", euros(c.envio)); pon("total", euros(c.total));
    pon("pago", "SIN PAGAR. Prefiere " + form.elements.pago.value + ": " + (form.elements.pago.value === "tarjeta" ? "mándale el enlace de Square" : "mándale el número de cuenta") + " cuando confirmes fecha y carga máxima.");
    ["nombre", "email", "telefono", "direccion", "cp", "localidad"].forEach(function (k) { pon(k, val(k)); });
    pon("provincia", c.provincia); pon("observaciones", val("observaciones") || "-");
    enviar.disabled = true; enviar.textContent = "Un momento…";
    fetch("https://formsubmit.co/ajax/info@braser.es", { method: "POST", headers: { Accept: "application/json" }, body: datos, keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || String(j.success) !== "true") throw new Error("formsubmit"); })
      .then(function () {
        $("h-titulo").textContent = "Reserva recibida";
        $("h-texto").textContent = "Tu número es " + ref + ". Te escribimos a " + val("email") + " con la fecha de entrega y la carga máxima. Hasta entonces no pagas nada.";
        form.hidden = true; $("hecho").hidden = false; pedido.scrollTop = 0; form.reset(); ref = "";
      })
      .catch(function () { $("p-err").textContent = "No hemos podido registrar la reserva. Vuelve a intentarlo o llámanos al 655 33 19 55."; })
      .then(function () { enviar.disabled = false; enviar.textContent = "Enviar reserva"; });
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
})();
