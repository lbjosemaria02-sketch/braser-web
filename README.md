# Web de BRASER

Web estática (HTML, CSS y un poco de JavaScript). No necesita servidor ni base de datos: se puede alojar gratis en GitHub Pages.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La página principal |
| `aviso-legal.html` y `privacidad.html` | Textos legales (**hay que rellenar tu NIF y la dirección**, están marcados en amarillo) |
| `404.html` | Página de error si alguien entra en un enlace que no existe |
| `css/style.css` | Colores, tamaños y diseño |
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
