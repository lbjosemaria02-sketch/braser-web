/* Al volver de Square: vacía el carrito y avisa al taller de que el pedido se ha pagado */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search), pago = q.get("orderId") || q.get("transactionId"), p = null;
  try { p = JSON.parse(localStorage.getItem("braser-pedido")); } catch (e) { p = null; }
  if (!pago || !p || !p.datos) return;
  var d = p.datos;
  document.getElementById("numero").textContent = "Tu número de pedido es " + d.pedido + ": " + p.corto + ".";
  try { localStorage.removeItem("braser-carrito"); } catch (e) { /* nada que vaciar */ }
  var fd = new FormData();
  fd.append("_subject", "Pedido " + d.pedido + " PAGADO: " + p.corto + ", " + d.total);
  fd.append("_template", "table");
  fd.append("estado", "El cliente ha vuelto de Square con el pago terminado. Comprueba el cobro en Square antes de fabricar.");
  fd.append("numero_en_square", pago);
  Object.keys(d).forEach(function (k) { fd.append(k, d[k]); });
  fetch("https://formsubmit.co/ajax/info@braser.es", { method: "POST", headers: { Accept: "application/json" }, body: fd, keepalive: true })
    .then(function (r) { return r.json(); })
    .then(function (j) { if (j && String(j.success) === "true") localStorage.removeItem("braser-pedido"); })
    .catch(function () { /* el primer aviso ya llegó al hacer el pedido */ });
})();
