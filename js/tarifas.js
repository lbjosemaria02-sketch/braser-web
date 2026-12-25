/* Precios, medidas y envío de la estantería.
   Los usan la web (js/estanteria.js) y el servicio que cobra (pagos/worker.js):
   así el importe que se cobra se calcula con las mismas reglas que el que se ve. */
(function (g) {
  "use strict";

  /* =====================================================================
     PRECIOS Y MEDIDAS: lo que se toca para ajustar la estantería
     ===================================================================== */

  /* Precio (IVA incluido) según los metros cuadrados de chapa, contados siempre
     como si el fondo fuera de 40. Entre un punto y el siguiente va en proporción.
       2,4 m² = 100 × 100 cm, 2 filas × 2 columnas
       3,4 m² = 150 × 100 cm, 2 filas × 3 columnas
       4,8 m² = 200 × 100 cm, 3 filas × 3 columnas
       5,6 m² = 200 × 150 cm, 3 filas × 3 columnas */
  var PUNTOS = [[2.4, 1200], [3.4, 1500], [4.8, 1999], [5.6, 2300]];
  var EXTRA_M2 = 250;      /* cada m² de más a partir del último punto */
  /* El resultado se lleva a la tarifa más cercana, para que los precios
     salgan redondos. El fondo (40 a 48) no cambia el precio. */
  var TARIFAS = [1200, 1500, 1700, 1999, 2300, 2600, 2900];

  var ESPESOR = 4;         /* mm, para el peso */
  var DENSIDAD = 7.85;     /* kg por m² y mm de acero */

  var ENVIO = 300;
  /* provincia: [dos primeras cifras del código postal, envío gratis] */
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

  /* Medidas de serie. La primera y la última marcan el mínimo y el máximo de «Otra medida». */
  var MEDIDAS = { ancho: [100, 150, 200], alto: [100, 150], fondo: [40, 48] };

  /* ===================================================================== */

  function precio(m2) {
    var u = PUNTOS[PUNTOS.length - 1], p = u[1] + (m2 - u[0]) * EXTRA_M2;
    for (var k = 1; k < PUNTOS.length; k++) {
      var a = PUNTOS[k - 1], b = PUNTOS[k];
      if (m2 <= b[0]) { p = a[1] + (m2 - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); break; }
    }
    return TARIFAS.reduce(function (cerca, t) { return Math.abs(t - p) < Math.abs(cerca - p) ? t : cerca; });
  }

  function calcular(c) {
    /* laterales y divisores + baldas, incluidas la de arriba y la de abajo */
    var largo = (c.columnas + 1) * c.alto + (c.filas + 1) * c.ancho, m2 = largo * c.fondo / 10000;
    var e = ESPESOR / 10;
    return {
      precio: precio(largo * 40 / 10000),
      peso: Math.round(m2 * ESPESOR * DENSIDAD),
      huecoAncho: (c.ancho - (c.columnas + 1) * e) / c.columnas,
      huecoAlto: (c.alto - (c.filas + 1) * e) / c.filas
    };
  }

  /* Comprueba un pedido entero y devuelve el importe, o null si algo no es posible. */
  function presupuesto(c) {
    var entero = function (n, a, b) { return typeof n === "number" && n % 1 === 0 && n >= a && n <= b; };
    var bien = Object.keys(MEDIDAS).every(function (id) {
      var m = MEDIDAS[id], n = c[id];
      return typeof n === "number" && n >= m[0] && n <= m[m.length - 1] && Math.abs(n * 10 - Math.round(n * 10)) < 1e-6;
    });
    if (!bien || !entero(c.filas, 2, 5) || !entero(c.columnas, 2, 5)) return null;
    if (["2", "3", "4", "5", "6", "pared"].indexOf(c.apoyo) < 0) return null;
    if (c.ancho > 140 && c.columnas < 3) return null;
    if (c.alto > 100 && c.apoyo === "pared") return null;
    if (!Object.prototype.hasOwnProperty.call(PROVINCIAS, c.provincia)) return null;
    var r = calcular(c), envio = PROVINCIAS[c.provincia][1] ? 0 : ENVIO;
    return { precio: r.precio, envio: envio, total: r.precio + envio, peso: r.peso };
  }

  function euros(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €"; }
  function cm(n) { return String(n).replace(".", ","); }
  function describir(c) {
    return cm(c.ancho) + " × " + cm(c.alto) + " × " + cm(c.fondo) + " cm, " + c.filas + " filas por " + c.columnas + " columnas, " +
      (c.apoyo === "pared" ? "colgada en la pared" : "patas de " + c.apoyo + " cm");
  }

  g.BRASER_TARIFAS = { MEDIDAS: MEDIDAS, PROVINCIAS: PROVINCIAS, ENVIO: ENVIO, calcular: calcular, presupuesto: presupuesto, describir: describir, euros: euros, cm: cm };
})(typeof globalThis !== "undefined" ? globalThis : window);
