# Web de BRASER

Web estática (HTML, CSS y un poco de JavaScript). No necesita servidor ni base de datos: se puede alojar gratis en GitHub Pages.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La página principal |
| `aviso-legal.html` y `privacidad.html` | Textos legales (**hay que rellenar tu NIF y la dirección**, están marcados en amarillo) |
| `productos.html` | Equipamiento de soldadura: listado de productos |
| `mesa-soldadura.html` y `borriqueta-soldadura.html` | Fichas de la mesa y de la borriqueta, con opciones, precio y reserva |
| `estanteria-acero.html` | Solo redirige a `productos.html`. Los muebles están guardados en la rama `muebles-decoracion` |
| `pago-recibido.html` | A donde vuelve el cliente después de pagar con un enlace de Square |
| `condiciones-venta.html` | Condiciones de venta de los productos |
| `404.html` | Página de error si alguien entra en un enlace que no existe |
| `css/style.css` | Colores, tamaños y diseño |
| `css/productos.css` | Diseño de los productos |
| `js/tienda.js` | **Precios, portes, soldado y códigos de descuento.** Lo usan la web y el servicio de cobro |
| `js/carrito.js` | Carrito, datos de entrega y paso al pago |
| `js/soldadura.js` | Fichas de producto: opciones y fotos |
| `pagos/` | Servicio que crea el pago en Square con el total del carrito (Cloudflare Workers) |
| `js/main.js` | Menú del móvil, vídeo de portada y comprobación del formulario de presupuesto |
| `img/` | Logo, fotos de portada (`portada.jpg` y `portada-movil.jpg`), dibujos de los servicios, icono e imagen para compartir |
| `video/` | Vídeo de portada: `portada.mp4` (ordenador, horizontal) y `portada-movil.mp4` (móvil, vertical) |
| `fonts/` | Las tipografías Jost y Barlow (licencia libre OFL, incluida) |

## Antes de subirla

1. Abre `aviso-legal.html` y `privacidad.html` con el Bloc de notas y cambia `[TU NIF]` y `[TU DIRECCIÓN DEL TALLER]` por tus datos.
2. El teléfono y el email están en `index.html` (busca `655` y `info@braser.es`) y en `aviso-legal.html` y `privacidad.html`.

## Publicarla gratis en GitHub Pages

1. Crea una cuenta gratis en github.com.
2. Pulsa **New repository**. Ponle de nombre `braser-web`, déjalo en **Public** y pulsa **Create repository**.
3. En el repositorio, pulsa **uploading an existing file** y arrastra **todo lo que hay dentro** de esta carpeta (no la carpeta en sí: tienen que quedar `index.html`, `css`, `js`, `img`, `fonts`… en la raíz). Pulsa **Commit changes**.
4. Ve a **Settings → Pages**. En **Source** elige **Deploy from a branch**, rama **main** y carpeta **/ (root)**. Pulsa **Save**.
5. En un par de minutos la web estará en `https://TU-USUARIO.github.io/braser-web/`.

## Ponerle tu dominio braser.es

Primero en GitHub, luego en OVH (GitHub recomienda este orden).

1. En GitHub, **Settings → Pages → Custom domain**: escribe `braser.es` y pulsa **Save**.
2. En OVH, entra en **Web Cloud → Dominios → braser.es → Zona DNS**:
   - Borra el registro **A** que apunta `braser.es` a la página de aparcamiento de OVH.
   - Añade 4 registros **A** para `braser.es` (subdominio vacío) con estas IP:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - Añade (o cambia) el registro **CNAME** de `www` para que apunte a `TU-USUARIO.github.io.`
   - **No toques los registros MX**: son los del correo info@braser.es.
3. Espera (puede tardar desde unos minutos hasta 24 h). Cuando GitHub diga que el dominio está bien, marca **Enforce HTTPS**.

## Cambiar cosas más adelante

Edita el archivo en GitHub (icono del lápiz) o vuelve a subirlo. La web se actualiza sola en un minuto o dos.

## Poner tus fotos

La portada lleva un vídeo corto en bucle, sin sonido: `video/portada.mp4` en ordenador y `video/portada-movil.mp4` en móvil. Mientras carga se ve la foto `img/portada.jpg` (o `img/portada-movil.jpg` en móvil), que es el primer fotograma del vídeo. Si alguien tiene activado el ahorro de datos o pide menos animaciones en su móvil, solo verá la foto.

## Formulario de presupuesto

El formulario manda cada solicitud a **info@braser.es** a través de FormSubmit (formsubmit.co), un servicio gratuito que no necesita registro. Llega como un correo con los datos en una tabla y el plano o la foto adjuntos (hasta 10 MB). Al cliente le llega además una respuesta automática diciendo que la hemos recibido.

**La primera vez hay que activarlo:**
1. Con la web ya publicada en braser.es, rellena tú el formulario y envíalo.
2. A info@braser.es llegará un correo de FormSubmit pidiendo confirmar. Pulsa el botón de activar.
3. A partir de ahí, todas las solicitudes llegan solas. Las que se manden antes de activarlo se pierden.

Si FormSubmit te da en ese correo una dirección con letras y números en lugar de tu email, puedes ponerla en `index.html` (en `action="https://formsubmit.co/..."`) para que tu correo no aparezca en el código de la web.

## Mesa y borriqueta: precios y envío

Al principio de `js/soldadura.js` están los precios con IVA (la web calcula el precio sin IVA), lo que suman las patas y las ruedas, y el envío por provincia. Si cambias el precio más bajo, cambia también el «Desde» de `index.html` y `productos.html`.

El botón «Reservar» manda el pedido a info@braser.es y no cobra nada.

## Estantería a medida: precios y envío (rama `muebles-decoracion`)

Todo está al principio de `js/tarifas.js`:

- **`PUNTOS`**: precios con IVA de cuatro estanterías de referencia, según los m² de chapa. El resto se calcula en proporción.
- **`EXTRA_M2`**: lo que cuesta cada m² de más en las grandes.
- **`TARIFAS`**: los precios que se usan. El cálculo se lleva al más cercano.
- **`MEDIDAS`**: las medidas de los desplegables. La primera y la última marcan el mínimo y el máximo de «Otra medida».
- **`ENVIO`** y **`PROVINCIAS`**: el precio del envío y las provincias donde es gratis (las que llevan `true`).

Después de cambiar algo ahí, hay que volver a publicar también el servicio de pagos (`pagos/`), porque calcula el importe con el mismo archivo. Si no coinciden, no cobra y pide recargar la página.

## Pagos (rama `muebles-decoracion`, ahora sin usar)

El cliente elige **tarjeta** o **transferencia**. Cada pedido llega a info@braser.es con las medidas, el total, los datos de entrega y una línea **pago** que dice qué hay que hacer:

- *Transferencia: mándale el número de cuenta.*
- *Tarjeta: mándale el enlace de pago de Square.* (mientras el pago dentro de la web no esté conectado)
- *PAGADO con tarjeta en Square.*
- *DUDOSO: se cortó la conexión.* Hay que mirar en Square si está cobrado.

No empieces a fabricar hasta ver el dinero en la cuenta o el pago en Square.

### Conectar el pago con tarjeta dentro de la web

- `js/pago.js` enseña el recuadro de la tarjeta, que es de Square. Se activa al rellenar `CLAVES` (tres datos públicos).
- `pagos/worker.js` es el servicio que cobra. Se aloja gratis en Cloudflare Workers con la configuración de `pagos/wrangler.toml`.
- La clave secreta de Square (**access token**) se pone en el panel de Cloudflare como secreto `SQUARE_TOKEN`. **Nunca en este repositorio**, que es público.
- Para probar con dinero de mentira: se rellena `PRUEBAS` con los datos del Sandbox de Square y se entra en `estanteria-acero.html?pruebas`.
- Al activarlo, hay que añadir en `privacidad.html` que se carga el formulario de Square, y ajustar «Pedido y pago» en `condiciones-venta.html`.

## Búsquedas a las que apunta cada página

- `productos.html`: equipamiento de soldadura, mesas y borriquetas de soldadura en kit.
- `mesa-soldadura.html`: mesa de soldadura perforada, mesa de soldadura en kit.
- `borriqueta-soldadura.html`: borriqueta o caballete de soldadura perforado.

Si cambias el título o el `<h1>` de una de estas páginas, deja esas palabras. Después, en Search Console, inspecciona la URL y pulsa «Solicitar indexación».
