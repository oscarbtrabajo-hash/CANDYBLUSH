# CandyBlush / Romas Beauty — E-Commerce Venezuela

Aplicación web de e-commerce funcional para **CandyBlush / Romas Beauty**, especializada en skincare coreano adaptado a piel latina, maquillaje, perfumes, kits de rutina y cursos profesionales en Maturín con envíos nacionales por MRW y Zoom.

## Arranque rápido

```bash
npm install
npm run dev
```

- Frontend (Vite + React + Tailwind CSS): `http://localhost:5173`
- API Backend (Express + persistencia local en `server/data/db.json`): `http://127.0.0.1:3001`

## Credenciales de demostración (`/admin`)

- **Correo:** `admin@candyblushromas.com`
- **Contraseña:** `RomasAdmin2026!`

*(Configurables mediante variables de entorno `ADMIN_EMAIL`, `ADMIN_PASSWORD` o `ADMIN_PASSWORD_HASH` y `SESSION_SECRET`; ver `.env.example`.)*

## Rutas principales

- `/` — Home (propuesta de valor, categorías, productos destacados, casos de éxito B2B, FAQ y bloque de captación Inbound con cupón `GLOW10`).
- `/tienda` — Catálogo filtrable por categoría y tipo de piel, buscador por producto/ingrediente/SKU y ordenamiento.
- `/producto/:slug` — Ficha de producto con galería, precio en USD y referencia en Bs. a tasa BCV, stock, activos, selector de envío y carrito.
- `/carrito` y Drawer lateral — Ajuste de cantidades, cupones (`GLOW10`, `ROMAS5`), subtotal en USD y Bs.
- `/checkout` — Flujo de compra nacional en 3 pasos con cálculo autoritativo en backend, congelamiento de tasa BCV y validación de reglas de envío/pago.
- `/orden/:orderCode` — Confirmación protegida de pedido (`CB-1048+`) con botón de WhatsApp prellenado.
- `/guias` (y `/blog`) — Guías educativas SEO y preguntas frecuentes.
- `/admin` — Panel protegido para editar `bcv_rate`, `store_settings`, productos, estados de pedidos y analizar atribución Inbound (`source_page`).

## Reglas de negocio y ciberseguridad implementadas

1. **Cálculo en backend**: `subtotal_usd`, `discount_usd`, `shipping_cost_usd`, `total_usd`, `bcv_rate_applied` y `total_bs` se calculan exclusivamente en `server/business.ts` con precios e inventario reales del servidor.
2. **Tasa BCV congelada**: Al crear una orden, se guarda `bcv_rate_applied` y `total_bs` en el registro; cambios posteriores de tasa en `/admin` no modifican pedidos históricos.
3. **Entrega y pagos**: Si `delivery_method` es `national_shipping` (MRW/Zoom), `efectivo_tienda` se deshabilita en UI y se bloquea en el servidor. `pago_movil` / `transferencia` exigen referencia bancaria; `zelle` exige titular emisor.
4. **Protección de PII en `orders`**: `GET /api/orders/:orderCode` exige sesión de administrador o token HMAC-SHA256 de comprobante de la compra actual (`HttpOnly` cookie / `X-Order-Token`). Los listados completos solo son accesibles vía `/api/admin/dashboard` autenticado.
5. **Sin datos sensibles bancarios**: La aplicación nunca solicita ni almacena números de tarjeta, CVV, claves bancarias ni PINes.
6. **Validación y saneamiento**: Todas las entradas pasan por saneamiento (`server/security.ts`), rate-limiting y encabezados de seguridad con `helmet`.
