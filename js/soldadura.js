/* Fichas de mesas, borriquetas y escuadras: opciones y fotos. Los precios están en js/tienda.js */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  var T = window.BRASER_TIENDA, PRODUCTOS = T.PRODUCTOS;
  var tipo = document.body.dataset.producto, P = PRODUCTOS[tipo], actual = null, esc = tipo === "esc";
  function miles(t) { return t.replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function neto(n) { var p = (n / 1.21).toFixed(2).split("."); return miles(p[0]) + "," + p[1] + " €"; }
  function euros(n) { var p = n.toFixed(2).split("."); return miles(p[0]) + (p[1] === "00" ? "" : "," + p[1]) + " €"; }
  function poner(id, t) { if ($(id)) $(id).textContent = t; }

  function pintar(ev) {
    var k = $("modelo").value, m = P[k], f = $("formato") ? $("formato").value : "kit", lleva = tipo === "borr" || f === "kitp", sold = $("soldada");
    if (sold) {
      $("op-soldada").hidden = !m.soldar; $("sin-soldar").hidden = !!m.soldar;
      if (ev && ev.target.id === "modelo") sold.checked = false;
      poner("mas-soldada", "+" + euros(m.soldar || 0));
    }
    actual = T.articulo(tipo + "-" + k + (esc ? (m.soldar && sold.checked ? "+s" : "") : "-" + (lleva ? $("apoyo").value : "kit")));
    if ($("apoyo")) $("apoyo").parentNode.classList.toggle("oculta", !lleva);
    poner("precio", neto(actual.precio)); poner("precio-iva", euros(actual.precio)); poner("b-precio", euros(actual.precio));
    poner("d-medida", m.medida); poner("d-chapa", m.chapa + " mm"); poner("d-desc", m.desc || "");
    poner("d-peso", String(actual.peso).replace(".", ",") + " kg aprox."); poner("d-agujeros", m.agujeros + " de 16 mm");
    poner("d-alto", lleva ? "90 cm, regulable" : "Según tus patas");
    poner("d-envio", euros(esc ? T.portePaquete(m.peso) : m.envio));
    poner("b-peso", "con IVA · " + (esc ? m.nombre : m.medida));
    if (ev && ev.target.id === "modelo") {
      if (esc) { document.querySelector(".cab h1").textContent = m.nombre; $("txt").hidden = true; }
      /* las primeras fotos cambian con el modelo */
      var base = "img/productos/";
      var mias = esc ? [base + "escuadra-" + k + "-1", base + (/^(planas|galgas)$/.test(k) ? "escuadras-accesorios" : /^(topes|pack)/.test(k) ? "escuadras-todas" : "escuadra-" + k + "-2")] :
        [base + m.foto];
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
  if ($("soldada")) $("soldada").addEventListener("change", pintar);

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

  /* ---------- al carrito ---------- */
  ["comprar", "comprar-barra"].forEach(function (id) { $(id).addEventListener("click", function () { BRASER_CARRITO.meter(actual.clave); BRASER_CARRITO.abrir(); }); });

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
