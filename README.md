# Sooupify

Mi e‑commerce para pequeños negocios: una plataforma para crear tiendas online que une la **gestión de comercio** (productos, inventario, pedidos, checkout) con un **constructor visual** de arrastrar y soltar.

**▶ Demo en vivo: https://alonsoou.github.io/sooupify/**: pulsa «Entrar con la cuenta demo» (`demo@sooupify.app` / `demo1234`) o crea tu propia cuenta.

> La demo funciona entera en el navegador: GitHub Pages solo sirve archivos estáticos, así que el backend se ejecuta en el propio navegador y los datos se guardan en `localStorage` (cada visitante tiene los suyos). Para la versión multiusuario con servidor real, ver [Despliegue](#despliegue).

## Funcionalidades

**Para los dueños de tiendas (`/app`)**
- Registro e inicio de sesión (JWT, contraseñas con scrypt).
- Varias tiendas por cuenta, creadas a partir de plantillas (**Relojes**, Minimal, Moda, Tech) con productos de ejemplo.
- Panel de inicio: ventas, pedidos, ticket medio, gráfico de 14 días, productos más vendidos y avisos de stock bajo.
- Productos: imágenes (subida de archivos, arrastrar y soltar o URL), precio y precio anterior (ofertas), stock, SKU, categoría y estado (activo o borrador).
- Moneda por tienda; por defecto **pesos mexicanos (MXN)**, con precios de ejemplo, envío ($149, gratis desde $1,499) y planes en MXN.
- **Variantes**: hasta 3 opciones por producto y 100 combinaciones, cada una con su precio, precio anterior, stock, SKU e imagen.
  - Opciones listas para usar: talla de ropa, calzado, numérica o de anillo; tamaño de caja de reloj; color con muestras; correa; material; capacidad; pack; volumen. También se pueden crear opciones personalizadas.
  - Cada opción se muestra como muestras de color (*color swatches*), botones o desplegable. Las opciones llamadas «Color», «Tono» o «Acabado» usan muestras automáticamente; reconoce más de 90 nombres de colores y los de dos tonos («Negro y blanco»).
  - Las combinaciones se generan solas y se pueden editar en bloque (precio y stock), también solo para un valor concreto.
- Pedidos: listado filtrable, detalle del cliente y cambio de estado.
- Páginas: crear, duplicar, publicar, mostrar en el menú y elegir la página de inicio.
- Ajustes: nombre, URL, moneda, logo, envíos (tarifa y envío gratis), redes sociales.

**Editor visual (`/app/:storeId/builder`)**
- 18 widgets: hero, imagen + texto, cuadrícula de productos, producto destacado, ventajas con iconos, testimonios, galería, preguntas frecuentes, CTA, newsletter, logos, cuenta atrás, vídeo, título, texto, imagen, espaciador y separador.
- Arrastrar desde la biblioteca al lienzo, reordenar arrastrando o desde el panel de capas, duplicar y eliminar.
- Inspector con pestañas **Contenido / Estilo / Avanzado** (espaciado, ancho, fondo, color, esquinas, anclas, animaciones de entrada y ocultar en móvil o escritorio).
- Tema global: 8 paletas, colores, 12 tipografías de Google Fonts, radio de esquinas, estilo de botones, cabecera y ancho máximo.
- Vista de escritorio, tablet y móvil reales (gracias a *container queries*), deshacer y rehacer, y atajos: `Ctrl+S`, `Ctrl+Z`, `Ctrl+Shift+Z`, `Ctrl+D`, `Supr`.

**Escaparate público (`/s/:slug`)**
- Páginas creadas con el editor, catálogo con búsqueda y categorías, ficha de producto con galería.
- Selector de variantes: muestras de color y botones de talla. El precio, el stock y la imagen cambian con cada combinación, y las combinaciones agotadas aparecen tachadas.
- Carrito lateral persistente y checkout con validación de precios y stock en el servidor (el pago está simulado).

## Stack

| Parte | Tecnología |
|---|---|
| Backend | Node.js 22, Express, SQLite (`node:sqlite`, sin dependencias nativas), JWT |
| Frontend | React 18, Vite, React Router, lucide-react, CSS propio |

```
server/src/
  index.js          servidor, subidas, imágenes de ejemplo, frontend en producción
  db.js             esquema SQLite
  routes/auth.js    registro, login, sesión
  routes/stores.js  tiendas, productos, páginas, pedidos, estadísticas (privado)
  routes/public.js  API del escaparate y checkout
  templates.js      plantillas de inicio (incluida Relojes)
  variants.js       opciones y variantes (compartido con el frontend)
  placeholder.js    imágenes de ejemplo generadas en SVG
web/src/
  blocks/           registro de widgets (campos y valores por defecto) y renderizado
  builder/          editor visual
  dashboard/        panel de administración
  storefront/       tienda pública, carrito y checkout
```

## Puesta en marcha

Requiere Node.js 22.13 o superior.

```bash
npm install && npm run install:all
npm run seed --prefix server   # cuenta demo: demo@sooupify.app / demo1234 (tiendas /s/tempo y /s/casa-nordica)
npm run dev                    # API en :4000 y web en http://localhost:5173
```

Producción (el servidor sirve también el frontend compilado):

```bash
npm run build
JWT_SECRET=un-secreto-largo PORT=4000 npm start
```

Variables opcionales: `PORT`, `JWT_SECRET` (si no se define, se genera una y se guarda en `server/data/.secret`) y `DATA_DIR` (base de datos y subidas; por defecto `server/data`).

## Despliegue

| Opción | Qué incluye | Cómo |
|---|---|---|
| **GitHub Pages** (demo) | Toda la interfaz; los datos se guardan en el navegador de cada visitante | Automático: `.github/workflows/deploy-pages.yml` publica la rama `gh-pages` en cada push a `main`. En *Settings → Pages*, la fuente es la rama `gh-pages`. Compilación local: `npm run build:demo`. |
| **Render** (completo) | Backend Node + SQLite y frontend, con datos compartidos | [Desplegar en Render](https://render.com/deploy?repo=https://github.com/alonsoou/sooupify) usa `render.yaml`. En el plan gratuito el disco no es persistente: añade un *Persistent Disk* y define `DATA_DIR` para conservar los datos. |

## Siguientes pasos

- Pasarela de pago real (Stripe o Mercado Pago) en `server/src/routes/public.js`.
- Códigos de descuento.
- Dominios propios y emails transaccionales.
- Almacenamiento de imágenes en S3 o R2.
