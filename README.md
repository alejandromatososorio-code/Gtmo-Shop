# Gtmo Shop

Tienda online de ventas en Guantánamo: catálogo, carrito y pedido por WhatsApp.

## Cómo funciona
- **Cliente:** crea cuenta (nombre completo + Gmail) → completa perfil (teléfono, municipio) → datos de envío (zona, dirección, referencia) → agrega al carrito → indica hora aproximada y envía el pedido por WhatsApp.
- **Tú:** panel en `/admin/` (pedidos, productos, clientes, proveedores, ajustes).

## Archivos
- `js/util.js` helpers · `js/cuenta.js` cuenta, perfil, envío y **tarifas** · `js/pedido.js` carrito y mensaje de WhatsApp · `js/app.js` catálogo y rutas.
- Tarifas y zonas de domicilio: bloque `ENVIO` al inicio de `js/cuenta.js`.
- `functions/api/[[ruta]].js` API (Cloudflare Pages Functions + D1). `db/` esquemas SQL.

## Publicar una actualización (Cloudflare Pages + D1)
1. En la consola de D1 ejecuta `db/fase4.sql` **una sola vez** (antes de subir el código).
2. Sube los archivos al repositorio. Cloudflare publica solo.
3. Verifica en Ajustes del panel que el nombre sea «Gtmo Shop».

## Importante
- Cuentas y captación de clientes **solo se guardan en el servidor** con Cloudflare + D1. En GitHub Pages la cuenta queda guardada únicamente en el dispositivo del cliente.
- Secretos (`ADMIN_PASSWORD`, `SESSION_SECRET`) solo en el panel de Cloudflare, nunca en el repositorio.
