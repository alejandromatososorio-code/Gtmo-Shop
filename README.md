# Gtmo Shop

Tienda online de ventas en Guantánamo: catálogo, carrito y pedido por WhatsApp.

## Cómo funciona
- **Cliente:** entra con Google o crea cuenta con su correo → completa perfil (teléfono, municipio) → datos de envío → agrega al carrito → indica hora aproximada y envía el pedido por WhatsApp.
- **Pantallas:** Inicio (banner de promociones), Categorías, Carrito y Perfil en la barra inferior; campana de avisos; menú lateral (☰).
- **Tú:** panel en `/admin/` (pedidos, productos, clientes, proveedores, ajustes y banners).

## Archivos
- `js/config.js` datos públicos de Supabase · `js/auth.js` Google y correo+contraseña · `js/cuenta.js` perfil, envío y **tarifas** (bloque `ENVIO`) · `js/pedido.js` carrito y WhatsApp · `js/shell.js` menú, avisos y banner · `js/app.js` catálogo y rutas.
- `js/vendor/supabase.js` librería oficial `@supabase/supabase-js` 2.119.2 (MIT), se carga solo al iniciar sesión.
- `functions/api/[[ruta]].js` API (Cloudflare Pages Functions + D1). `db/` esquemas SQL.

## IMPORTANTE: dónde se publica
La API, el panel y la captación de clientes **solo funcionan en Cloudflare Pages** (con D1). En GitHub Pages (`*.github.io`) la tienda se ve, pero no hay `/api`: ni panel ni leads. Usa la dirección `.pages.dev` o tu dominio.

## Publicar esta versión (Cloudflare Pages + D1)
1. D1 › tu base › Console: ejecuta `db/fase4.sql` (si no lo hiciste) y **`db/fase5.sql`**, una sola vez cada uno, ANTES de subir el código.
2. Sube los archivos al repositorio. Cloudflare publica solo.
3. Cloudflare › Settings › Bindings: D1 con variable `DB`. Variables y secretos: `ADMIN_PASSWORD`, `SESSION_SECRET` (16+ caracteres).

## Activar el inicio de sesión (Supabase + Google)
1. Supabase: crea un proyecto. Authentication › URL Configuration: **Site URL** = tu dirección de Cloudflare; **Redirect URLs**: añade esa misma dirección (y la de github.io si la usas).
2. Google Cloud Console › APIs y servicios › Pantalla de consentimiento (Externo) › Credenciales › ID de cliente OAuth (Aplicación web). En «URI de redireccionamiento autorizados» pon `https://TU-PROYECTO.supabase.co/auth/v1/callback`.
3. Supabase › Authentication › Sign In / Providers › Google: activa y pega el Client ID y el Client Secret.
4. Supabase › Project Settings › API: copia la URL y la clave *publishable* en `js/config.js` (son públicas, no secretas).
5. Cloudflare › Variables: `SUPABASE_URL` (la misma URL) y `SUPABASE_KEY` (la misma clave publishable). El servidor las usa para comprobar que el correo del cliente es real.
6. Opcional: Authentication › Sign In / Providers › Email: activa «Confirm email» para que solo entren correos reales (recomendado para email marketing).
Mientras `js/config.js` esté vacío, la tienda usa el registro local de antes (nombre + Gmail).

## Clientes y email marketing
Panel › Clientes: lista, CSV y copiar correos. **Solo escribe a quienes tienen «Acepta correos»**. Cada cliente puede cambiar ese permiso en su perfil.

## Banners y avisos
Panel › Ajustes: una línea por banner `Título|Subtítulo|Botón|enlace|color|imagen`. Imágenes opcionales en `img/banners/`.

## Panel: productos, fotos y existencias (nuevo)
- **Fotos:** en Productos › Editar/Nuevo toca «Subir foto desde la galería». La foto se reduce sola en tu teléfono y se guarda en la base D1 (gratis, sin tarjeta). No hay que tocar la carpeta `img/`. Las fotos antiguas de `img/productos/` siguen funcionando.
- **Agotado / quitar:** en la lista de productos, «Marcar agotado» (sigue visible con la etiqueta), «Quitar de la tienda» (se oculta, se puede volver a mostrar) y, dentro de Editar, «Eliminar» (definitivo).
- **Categorías y métodos de pago:** Ajustes › añade o quita con los botones (ya no hay que escribir `clave=Nombre`). Si la base aún no los tenía, el panel usa los de ejemplo y se guardan con el primer producto.
- No hace falta ejecutar ningún SQL nuevo: la tabla `imagenes` se crea sola al subir la primera foto.

## Precios en varias monedas (nuevo)
- **Ajustes › Cambio de moneda:** pon cuántos CUP vale 1 USD (ej. 970). Al cambiarlo, los precios calculados de toda la tienda se actualizan solos.
- **Ajustes › Métodos de pago:** cada método tiene su moneda (CUP o USD) y un recargo en % (ej. Zelle +4).
- **Producto:** escribes UN precio y eliges en qué método está puesto (el principal, p. ej. Efectivo USD). Debajo ves el precio de cada método calculado solo; puedes corregir cualquiera a mano («↺ Auto» lo devuelve al cálculo).
- **Tienda:** el catálogo muestra el precio principal y, debajo, el de los otros métodos. El cliente elige cómo pagar en el producto o en el carrito; el pedido de WhatsApp lleva el método elegido y el total en esa moneda (el domicilio se convierte con la misma tasa).
- Productos antiguos (sin método principal) se siguen tratando como precio en CUP.
- No hace falta ejecutar SQL: las columnas nuevas se crean solas.

## Importante
- Secretos (`ADMIN_PASSWORD`, `SESSION_SECRET`) solo en Cloudflare, nunca en el repositorio.
- Antes de vender de verdad, reemplaza los productos de muestra desde el panel.
