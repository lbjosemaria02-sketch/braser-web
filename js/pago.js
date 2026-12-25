/* Pago con tarjeta dentro de la web, con Square.
   Los datos de la tarjeta se escriben en un recuadro de Square y no pasan por BRASER.
   El cobro lo hace pagos/worker.js, que es el único que conoce la clave secreta.

   Mientras falte algún dato en CLAVES, la web no enseña el recuadro de la tarjeta:
   recoge el pedido y José María manda el enlace de pago por email. */
(function () {
  "use strict";

  /* Estos tres datos son públicos. La clave secreta de Square NUNCA va aquí. */
  var CLAVES = {
    app: "",        /* Application ID, empieza por sq0idp- */
    local: "",      /* Location ID del punto de venta BRASER */
    servicio: ""    /* dirección del servicio, https://braser-pagos.….workers.dev */
  };
  /* Lo mismo, con dinero de mentira. Se usa entrando en estanteria-acero.html?pruebas */
  var PRUEBAS = { app: "", local: "", servicio: "" };

  var pruebas = /[?&]pruebas\b/.test(location.search) && !!PRUEBAS.app;
  var K = pruebas ? PRUEBAS : CLAVES;
  var cargando = null, tarjeta = null;

  function guion() {
    return new Promise(function (bien, mal) {
      if (window.Square) return bien();
      var s = document.createElement("script");
      s.src = pruebas ? "https://sandbox.web.squarecdn.com/v1/square.js" : "https://web.squarecdn.com/v1/square.js";
      s.onload = bien;
      s.onerror = function () { s.remove(); mal(new Error("square.js")); };
      document.head.appendChild(s);
    });
  }

  /* pone el recuadro de la tarjeta dentro de `donde`; solo la primera vez */
  function montar(donde) {
    if (!cargando) {
      cargando = guion().then(function () {
        var pagos = window.Square.payments(K.app, K.local);
        if (pagos.setLocale) pagos.setLocale("es-ES");
        return pagos.card({ style: {
          ".input-container": { borderColor: "#161616", borderRadius: "0px" },
          ".input-container.is-focus": { borderColor: "#ff5a1f" },
          ".input-container.is-error": { borderColor: "#c2310b" },
          ".message-text.is-error": { color: "#c2310b" },
          "input": { color: "#161616", fontSize: "16px" },
          "input::placeholder": { color: "#6b6b6b" }
        } });
      }).then(function (t) {
        return t.attach(donde).then(function () { tarjeta = t; });
      });
      cargando.catch(function () { cargando = null; });
    }
    return cargando;
  }

  /* fallo con el texto que se enseña; `duda` = no se sabe si se ha cobrado */
  function fallo(texto, duda) { var e = new Error(texto); e.texto = texto; e.duda = !!duda; return e; }

  function autorizar(p) {
    var nombre = p.cliente.nombre.split(/\s+/);
    return tarjeta.tokenize({
      amount: p.total.toFixed(2), currencyCode: "EUR", intent: "CHARGE", customerInitiated: true, sellerKeyedIn: false,
      billingContact: {
        givenName: nombre[0], familyName: nombre.slice(1).join(" ") || nombre[0], email: p.cliente.email, phone: p.cliente.telefono,
        addressLines: [p.cliente.direccion], city: p.cliente.localidad, countryCode: "ES"
      }
    }).then(function (r) {
      if (r.status === "OK") return r.token;
      if (r.status === "Cancel" || r.status === "Abort") throw fallo("Se ha cancelado la comprobación del banco. No se ha cobrado nada.");
      throw fallo("Revisa los datos de la tarjeta. No se ha cobrado nada.");
    }, function () {
      throw fallo("Tu banco no ha podido comprobar la tarjeta. No se ha cobrado nada. Prueba otra vez o paga por transferencia.");
    });
  }

  /* Si se corta la conexión se repite la misma petición: Square la reconoce y no cobra dos veces. */
  function mandar(cuerpo, quedan) {
    return fetch(K.servicio, { method: "POST", headers: { "Content-Type": "application/json" }, body: cuerpo })
      .then(function (r) { return r.json(); })
      .catch(function () {
        if (!quedan) return { ok: false, duda: true };
        return new Promise(function (sigue) { setTimeout(sigue, 1500); }).then(function () { return mandar(cuerpo, quedan - 1); });
      });
  }

  /* p = { ref, medidas, provincia, total, cliente }. Devuelve { pago, recibo } o falla con .texto */
  function cobrar(p) {
    return autorizar(p).then(function (token) {
      var cuerpo = {}; Object.keys(p).forEach(function (k) { cuerpo[k] = p[k]; });
      cuerpo.token = token;
      return mandar(JSON.stringify(cuerpo), 2);
    }).then(function (r) {
      if (r && r.ok) return r;
      if (!r || r.duda) throw fallo("Se ha cortado la conexión y no sabemos si el pago ha llegado. No lo repitas: llámanos al 655 33 19 55 y lo miramos.", true);
      throw fallo(r.mensaje || "No se ha podido cobrar. No se ha cobrado nada.");
    });
  }

  window.BRASER_PAGO = { activo: !!(K.app && K.local && K.servicio), pruebas: pruebas, montar: montar, cobrar: cobrar };
})();
