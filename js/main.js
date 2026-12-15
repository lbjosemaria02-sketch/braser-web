(function () {
  "use strict";
  /* menú del móvil */
  var header = document.querySelector(".header");
  var burger = document.querySelector(".burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = header.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".menu a").forEach(function (a) {
      a.addEventListener("click", function () { header.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
  }

  /* marca en el menú la sección que se está viendo */
  var links = document.querySelectorAll(".menu a[href^='#']");
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.classList.remove("on"); });
          map[e.target.id].classList.add("on");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* formulario: se envía en segundo plano a FormSubmit, que nos lo reenvía por correo con el adjunto.
     FormSubmit tarda a veces cerca de un minuto en contestar: mientras, se avisa al cliente para que espere. */
  var form = document.getElementById("form");
  if (form) {
    var err = document.getElementById("err");
    var btn = form.querySelector("button[type=submit]");
    var say = function (msg, ok) { err.textContent = msg; err.style.color = ok ? "var(--muted)" : ""; };
    var reset = function () { btn.disabled = false; btn.textContent = "Enviar solicitud"; };
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var val = function (n) { return (form.elements[n].value || "").trim(); };
      var fail = function (msg, field) { say(msg); form.elements[field].focus(); };
      if (!val("nombre")) return fail("Pon tu nombre.", "nombre");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("email"))) return fail("Pon un email válido para poder contestarte.", "email");
      if (!val("mensaje")) return fail("Cuéntanos qué necesitas.", "mensaje");
      var f = form.elements.attachment.files;
      if (f && f[0] && f[0].size > 10 * 1024 * 1024) return fail("El archivo pasa de 10 MB. Mándalo por email o en un .zip más pequeño.", "attachment");
      if (!window.fetch || !window.FormData) { form.submit(); return; }
      btn.disabled = true; btn.textContent = "Enviando…";
      say("Enviando tu solicitud. Puede tardar hasta un minuto, no cierres esta página.", true);
      var data = new FormData(form);
      if (!(f && f[0])) data.delete("attachment");
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 150000);
      fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
        method: "POST", headers: { "Accept": "application/json" }, body: data, signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { return r.json(); }).then(function (j) {
        clearTimeout(timer);
        if (j && String(j.success) === "true") { window.location.href = "gracias.html"; return; }
        throw new Error((j && j.message) || "error");
      }).catch(function () {
        clearTimeout(timer); reset();
        say("No hemos podido enviar la solicitud. Vuelve a intentarlo, llámanos al 655 33 19 55 o escríbenos a info@braser.es.");
      });
    });
    window.addEventListener("pageshow", reset);
  }

  /* vídeo de portada: horizontal en ordenador, vertical en móvil.
     No se carga si el usuario pide menos movimiento o ahorro de datos. */
  var hv = document.querySelector(".hero-video");
  if (hv) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var saveData = navigator.connection && navigator.connection.saveData;
    if (reduce || saveData) {
      hv.remove();
    } else {
      var movil = window.matchMedia("(max-width: 760px)").matches;
      hv.poster = hv.getAttribute(movil ? "data-poster-movil" : "data-poster");
      hv.src = hv.getAttribute(movil ? "data-src-movil" : "data-src");
      hv.muted = true;
      var p = hv.play();
      if (p && p.catch) p.catch(function () { /* si el navegador no deja reproducir, se queda la foto */ });
    }
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
