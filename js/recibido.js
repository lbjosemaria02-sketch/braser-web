/* Al volver de Square: avisa al taller de que el pedido se ha pagado, con los datos de entrega */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search), pago = q.get("orderId") || q.get("transactionId"), d = null;
  try { d = JSON.parse(localStorage.getItem("braser-pedido")); } catch (e) { d = null; }
  if (!pago || !d || !d.pedido) return;
  document.getElementById("numero").textContent = "Tu número de pedido es " + d.pedido + ": " + d.producto + ".";
  var fd = new FormData();
  fd.append("_subject", "Pedido " + d.pedido + " PAGADO: " + d.producto + ", " + d.total);
  fd.append("_template", "table");
  fd.append("estado", "El cliente ha vuelto de Square con el pago terminado. Comprueba el cobro en Square antes de fabricar.");
  fd.append("numero_en_square", pago);
  Object.keys(d).forEach(function (k) { fd.append(k, d[k]); });
  fetch("https://formsubmit.co/ajax/info@braser.es", { method: "POST", headers: { Accept: "application/json" }, body: fd, keepalive: true })
    .then(function (r) { return r.json(); })
    .then(function (j) { if (j && String(j.success) === "true") localStorage.removeItem("braser-pedido"); })
    .catch(function () { /* el primer aviso ya llegó al hacer el pedido */ });
})();
