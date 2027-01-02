/* Precios, portes, soldado y códigos de descuento de BRASER (todo con IVA).
   Lo usan la web y el servicio que cobra (pagos/worker.js), así que se cobra siempre
   lo mismo que se ve. Para cambiar un precio, se cambia aquí y nada más. */
(function (g) {
  "use strict";
  var PATAS = 219, RUEDAS = 20;
  var PRODUCTOS = {
    mesa: {
      nombre: "Mesa de soldadura",
      s: { medida: "1200 × 600 mm", chapa: 6, kit: 449, peso: 85, total: 112, agujeros: 72, envio: 89, foto: "mesa-soldadura-1200x600" },
      m: { medida: "1200 × 800 mm", chapa: 6, kit: 549, peso: 101, total: 129, agujeros: 96, envio: 99, foto: "mesa-soldadura-1200x800" },
      l: { medida: "1500 × 1000 mm", chapa: 8, kit: 999, peso: 177, total: 204, agujeros: 150, envio: 129, foto: "mesa-soldadura-1500x1000" }
    },
    borr: {
      nombre: "Borriqueta de soldadura",
      s: { medida: "1200 mm", chapa: 6, kit: 649, total: 106, agujeros: 80, envio: 99, foto: "borriqueta-soldadura-1200" },
      m: { medida: "1500 mm", chapa: 6, kit: 699, total: 112, agujeros: 98, envio: 109, foto: "borriqueta-soldadura-1500" },
      l: { medida: "2000 mm", chapa: 8, kit: 949, total: 143, agujeros: 128, envio: 129, foto: "borriqueta-soldadura-2000" }
    },
    /* soldar: lo que se suma si la quieren ya soldada. Sin ese dato, la pieza no se suelda */
    esc: {
      e200: { nombre: "Escuadra 200", medida: "200 × 200 × 50 mm", chapa: 4, kit: 24, soldar: 7, peso: 2.1, desc: "La de diario. Dos caras perforadas a 90 grados y ranura en la vertical." },
      e200s: { nombre: "Escuadra 200 sin esquina", medida: "200 × 200 × 50 mm", chapa: 4, kit: 24, soldar: 7, peso: 1.9, desc: "Con el rincón libre, para soldar la junta sin soltar la pieza." },
      e250: { nombre: "Escuadra 250 ancha", medida: "250 × 250 × 100 mm", chapa: 4, kit: 45, soldar: 12, peso: 3.7, desc: "El doble de apoyo, para tubo grande y piezas pesadas." },
      e500: { nombre: "Escuadra alta 500", medida: "250 × 500 × 50 mm", chapa: 4, kit: 59, soldar: 12, peso: 5.4, desc: "Para montantes y patas. Úsala siempre atornillada a la mesa, porque suelta se cae de lado." },
      e3c: { nombre: "Esquina de tres caras", medida: "250 × 250 × 250 mm", chapa: 4, kit: 75, soldar: 12, peso: 5.7, desc: "Para unir tres tubos en una esquina, como en la base de una estructura." },
      pack4: { nombre: "Juego de 4 escuadras 200", medida: "200 × 200 × 50 mm", chapa: 4, kit: 85, soldar: 28, peso: 8, desc: "Dos normales y dos sin esquina. Lo justo para empezar un marco." },
      gir: { nombre: "Escuadra giratoria", medida: "250 × 183 × 100 mm", chapa: 4, kit: 35, soldar: 7, peso: 2, desc: "Gira hasta 45 grados a cada lado, con los ángulos grabados, y se fija con dos tornillos. A cero es una escuadra de 90 con diez agujeros para atornillarle otras piezas." },
      angulos: { nombre: "Bloque de ángulos", medida: "175 × 165 × 50 mm", chapa: 4, kit: 27, soldar: 7, peso: 1.3, desc: "90, 60, 45 y 30 grados en una sola pieza, según la cara en que la apoyes. Arriba lleva una V para tubo redondo." },
      bloque: { nombre: "Bloque de apoyo", medida: "200 × 100 × 50 mm", chapa: 4, kit: 27, soldar: 7, peso: 1.4, desc: "Levanta la pieza 50, 100 o 200 mm según cómo lo pongas. Por un extremo tiene una V para tubo redondo." },
      planas: { nombre: "Juego de 4 planas", medida: "regla de 400 mm, T, L y plantilla", chapa: 8, kit: 45, peso: 4, desc: "Se atornillan a la mesa como tope y sirven para medir y marcar: la regla, la T y la L llevan los milímetros grabados, y la plantilla da 90, 60, 45 y 30 grados." },
      topes: { nombre: "Juego de 4 topes", medida: "de 50 a 125 mm", chapa: 8, kit: 25, peso: 1, desc: "Recto con ranura, en V, excéntrico y giratorio." },
      galgas: { nombre: "Juego de 12 galgas", medida: "60 × 80 mm", chapa: "de 1 a 6", kit: 19, peso: 1.1, desc: "Dos de cada grosor, para calzar y nivelar sin sacar el tornillo. Las esquinas miden el cordón de soldadura, de 3 a 12 mm." },
      sop: { nombre: "Soporte para tornillo de banco", medida: "250 × 250 × 150 mm", chapa: 6, kit: 79, soldar: 12, peso: 6.9, desc: "Se atornilla al lateral de la mesa, a ras del tablero. El tornillo de banco no va incluido." },
      antorcha: { nombre: "Soporte de antorcha y herramientas", medida: "250 × 115 × 100 mm", chapa: 4, kit: 29, soldar: 7, peso: 1.7, desc: "Se atornilla al lateral de la mesa. Sitio para la antorcha, la piqueta, el cepillo, los alicates, las boquillas y las llaves allen." },
      packall: { nombre: "Juego de taller", medida: "6 piezas y 4 topes", chapa: "4, 6 y 8", kit: 289, soldar: 59, peso: 27, desc: "Las cuatro escuadras, la esquina de tres caras, el soporte para tornillo de banco y los 4 topes." }
    }
  };

  /* Paquetería según los kilos. Con una mesa o una borriqueta, las escuadras viajan en su palé sin pagar más. */
  function portePaquete(kg) { return kg <= 0 ? 0 : kg <= 12 ? 9.9 : 16.9 * Math.ceil(kg / 40); }

  /* Códigos de descuento. No se guarda el código, solo su huella SHA-256, para que no se lea aquí.
     pct es el tanto por ciento sobre los productos, sin tocar el envío; hasta, el último día que vale. */
  var CODIGOS = {
    "d64074e4200223fa1a2565ce7c5922e204b1dbe4663983c5d0e2d84515cb3638": { pct: 10, hasta: "2027-03-31" }
  };

  /* Dirección del servicio que cobra. Vacía: el pedido llega igual y se manda el enlace de pago por email. */
  var PAGOS = "";

  var TOPE = 50;
  var cent = function (n) { return Math.round(n * 100); };
  var tiene = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  /* clave de una línea: esc-e200, esc-e200+s (soldada), mesa-s-kit, mesa-s-pies, borr-l-ruedas */
  function articulo(clave) {
    var m = /^(mesa|borr|esc)-([a-z0-9]+)(?:-(kit|pies|ruedas))?(\+s)?$/.exec(String(clave));
    if (!m || m[2] === "nombre" || !tiene(PRODUCTOS[m[1]], m[2])) return null;
    var t = m[1], p = PRODUCTOS[t][m[2]], ap = m[3], s = !!m[4];
    if (t === "esc") {
      if (ap || (s && !p.soldar)) return null;
      return { clave: clave, nombre: p.nombre, detalle: s ? "Ya soldada" : p.soldar ? "Desmontada, para soldar" : "Lista para usar", precio: p.kit + (s ? p.soldar : 0), peso: p.peso, pale: false, foto: "escuadra-" + m[2] + "-1", pagina: "escuadras-soldadura.html?m=" + m[2] };
    }
    if (s || !ap || (t === "borr" && ap === "kit")) return null;
    return { clave: clave, nombre: PRODUCTOS[t].nombre + " de " + p.medida, detalle: "Kit " + (ap === "kit" ? "sin patas" : (t === "mesa" ? "con patas y " : "con ") + (ap === "ruedas" ? "ruedas con freno" : "pies regulables")), precio: p.kit + (t === "mesa" && ap !== "kit" ? PATAS : 0) + (ap === "ruedas" ? RUEDAS : 0), peso: ap === "kit" ? p.peso : p.total, pale: true, envio: p.envio, foto: p.foto, pagina: (t === "mesa" ? "mesa" : "borriqueta") + "-soldadura.html?m=" + m[2] };
  }

  /* lineas: [{ k: clave, n: unidades }]; pct: descuento ya comprobado. Importes en céntimos. */
  function cuenta(lineas, pct) {
    var r = { lineas: [], unidades: 0, peso: 0, subtotal: 0, descuento: 0, envio: 0, total: 0, pale: false }, suelto = 0;
    (Array.isArray(lineas) ? lineas : []).slice(0, 40).forEach(function (l) {
      var a = articulo(l && l.k), n = Math.min(TOPE, Math.floor(l && l.n));
      if (!a || !(n > 0)) return;
      a.n = n; a.unidad = cent(a.precio); a.importe = a.unidad * n;
      r.lineas.push(a); r.unidades += n; r.subtotal += a.importe; r.peso += a.peso * n;
      if (a.pale) { r.pale = true; r.envio += cent(a.envio) * n; } else suelto += a.peso * n;
    });
    if (!r.pale) r.envio = cent(portePaquete(Math.round(suelto * 10) / 10));
    r.peso = Math.ceil(r.peso);
    r.descuento = Math.round(r.subtotal * (pct || 0) / 100);
    r.total = r.subtotal - r.descuento + r.envio;
    return r;
  }

  /* devuelve una promesa con el tanto por ciento, o 0 si el código no vale */
  function mirarCodigo(texto) {
    var t = String(texto || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 40), c = g.crypto && g.crypto.subtle;
    if (!t || !c) return Promise.resolve(0);
    return c.digest("SHA-256", new TextEncoder().encode("braser:" + t)).then(function (b) {
      var h = Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      var d = tiene(CODIGOS, h) ? CODIGOS[h] : null;
      return d && (!d.hasta || Date.now() < Date.parse(d.hasta + "T23:59:59+01:00")) ? d.pct : 0;
    });
  }

  var PROV = "Álava,Albacete,Alicante,Almería,Ávila,Badajoz,Baleares,Barcelona,Burgos,Cáceres,Cádiz,Castellón,Ciudad Real,Córdoba,A Coruña,Cuenca,Girona,Granada,Guadalajara,Gipuzkoa,Huelva,Huesca,Jaén,León,Lleida,La Rioja,Lugo,Madrid,Málaga,Murcia,Navarra,Ourense,Asturias,Palencia,Las Palmas,Pontevedra,Salamanca,Santa Cruz de Tenerife,Cantabria,Segovia,Sevilla,Soria,Tarragona,Teruel,Toledo,Valencia,Valladolid,Bizkaia,Zamora,Zaragoza,Ceuta,Melilla".split(",");
  function provincia(cp) { return /^\d{5}$/.test(cp) ? PROV[+cp.slice(0, 2) - 1] || "" : ""; }
  var FUERA = ["07", "35", "38", "51", "52"];
  function llega(cp) { return !!provincia(cp) && FUERA.indexOf(cp.slice(0, 2)) < 0; }

  g.BRASER_TIENDA = { PRODUCTOS: PRODUCTOS, PATAS: PATAS, RUEDAS: RUEDAS, PAGOS: PAGOS, TOPE: TOPE, articulo: articulo, cuenta: cuenta, mirarCodigo: mirarCodigo, provincia: provincia, llega: llega, portePaquete: portePaquete };
})(globalThis);
