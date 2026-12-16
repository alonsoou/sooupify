// Starter templates applied when a store is created.
// Blocks only carry the props that differ from the frontend defaults.
// Environment-agnostic (Node and browser): also used by the web demo mode.
const uid = () => globalThis.crypto.randomUUID();
import { swatchFor } from './variants.js';

const ph = (hue, shape = 'circle', tone = 'soft') => `/api/placeholder?h=${hue}&s=${shape}&t=${tone}`;
const b = (type, props = {}, style = {}) => ({ id: uid().slice(0, 8), type, props, style });

export const THEMES = {
  minimal: {
    colors: { primary: '#111111', background: '#ffffff', surface: '#f5f5f4', text: '#111111', muted: '#6b6b6b', accent: '#d4d4d4' },
    fontHeading: 'Inter', fontBody: 'Inter', radius: 6, buttonStyle: 'solid', headerLayout: 'left', containerWidth: 1200,
  },
  moda: {
    colors: { primary: '#1c1917', background: '#faf7f2', surface: '#f0ebe3', text: '#1c1917', muted: '#78716c', accent: '#c2a383' },
    fontHeading: 'Playfair Display', fontBody: 'Inter', radius: 0, buttonStyle: 'solid', headerLayout: 'center', containerWidth: 1280,
  },
  relojes: {
    colors: { primary: '#111111', background: '#f8f7f4', surface: '#eeece6', text: '#121212', muted: '#6e6b64', accent: '#b8975a' },
    fontHeading: 'Cormorant Garamond', fontBody: 'Manrope', radius: 2, buttonStyle: 'solid', headerLayout: 'center', containerWidth: 1240,
  },
  tech: {
    colors: { primary: '#2f5bff', background: '#ffffff', surface: '#f3f5fa', text: '#0b1220', muted: '#5b6478', accent: '#e4e9f7' },
    fontHeading: 'Space Grotesk', fontBody: 'Inter', radius: 14, buttonStyle: 'pill', headerLayout: 'left', containerWidth: 1200,
  },
};

/* Money is stored in cents of the store currency; sample data is in MXN. */
export const DEFAULT_CURRENCY = 'MXN';
export const DEFAULT_SETTINGS = {
  shippingRate: 14900, freeShippingOver: 149900, contactEmail: '', footerText: '',
  social: { instagram: '', tiktok: '', x: '' },
};

/* Sample customers for seeded orders. */
export const SAMPLE_CUSTOMERS = [
  ['Lucía Martínez', 'Av. Álvaro Obregón 120, Roma Nte.', 'Ciudad de México', '06700'],
  ['Javier Ruiz', 'Av. Chapultepec 480, Americana', 'Guadalajara', '44160'],
  ['Ana Pérez', 'Calz. del Valle 400, Del Valle', 'San Pedro Garza García', '66220'],
  ['Mariana Gil', 'Calle 60 No. 455, Centro', 'Mérida', '97000'],
  ['Pablo Soto', 'Blvd. Atlixcáyotl 5320', 'Puebla', '72197'],
  ['Elena Vidal', 'Av. Revolución 1267, Zona Centro', 'Tijuana', '22000'],
  ['Diego Lara', 'Av. Tulum 230, SM 4', 'Cancún', '77500'],
];

const PRODUCTS = {
  minimal: [
    ['Taza de cerámica', 'Taza hecha a mano en gres, acabado mate. 350 ml.', 34900, null, 30, 'Hogar'],
    ['Vela aromática', 'Cera de soja natural con notas de cedro y bergamota. 40 h de combustión.', 42900, 49900, 40, 'Hogar'],
    ['Cuaderno de lino', 'Tapa de lino, 160 páginas de papel ahuesado de 100 g.', 29900, null, 55, 'Papelería'],
    ['Jarrón minimal', 'Jarrón de cerámica blanca con líneas suaves. 22 cm.', 89900, null, 12, 'Hogar'],
    ['Bolsa de algodón', 'Algodón orgánico 100%, asas reforzadas.', 24900, null, 80, 'Accesorios'],
    ['Set de posavasos', 'Cuatro posavasos de corcho y piedra.', 39900, 49900, 25, 'Hogar'],
  ],
  moda: [
    ['Abrigo de lana', 'Lana merino y cachemira. Corte recto, forro de viscosa.', 389900, 459900, 10, 'Abrigos'],
    ['Camisa de lino', 'Lino europeo lavado a la piedra. Ajuste relajado.', 129900, null, 25, 'Camisas'],
    ['Pantalón sastre', 'Pinzas delanteras y bajo con vuelta. Lana fría.', 169900, null, 18, 'Pantalones'],
    ['Jersey de punto', 'Punto grueso de algodón y alpaca.', 149900, 179900, 20, 'Punto'],
    ['Bolso de piel', 'Piel curtida vegetal, hecho a mano en León, Guanajuato.', 289900, null, 8, 'Accesorios'],
    ['Pañuelo de seda', 'Seda 100% estampada a mano. 90 × 90 cm.', 89900, null, 30, 'Accesorios'],
  ],
  tech: [
    ['Auriculares Pulse', 'Cancelación activa de ruido, 40 h de batería, carga USB‑C.', 349900, 399900, 40, 'Audio'],
    ['Altavoz Orbit', 'Sonido 360°, resistente al agua IP67.', 179900, null, 35, 'Audio'],
    ['Teclado Flow', 'Mecánico de perfil bajo, retroiluminado, inalámbrico.', 229900, null, 22, 'Periféricos'],
    ['Ratón Glide', 'Sensor de 8K DPI, 70 g, ergonómico.', 99900, 129900, 50, 'Periféricos'],
    ['Cargador Nova 65W', 'GaN, tres puertos, carga rápida.', 79900, null, 60, 'Accesorios'],
    ['Soporte Arc', 'Aluminio, altura regulable para portátil.', 69900, null, 45, 'Accesorios'],
  ],
};

const HUES = { minimal: [30, 40, 200, 20, 90, 15], moda: [25, 35, 220, 15, 10, 340], tech: [225, 200, 250, 190, 160, 210] };
const SHAPES = ['circle', 'arch', 'square', 'blob', 'circle', 'arch'];

/* ---------- variants for the sample catalogues ---------- */
const hexq = (c) => (c || '').replace('#', '');
const watchImg = ({ c, d, k, a }, hue = 40, tone = 'soft') => `/api/placeholder?s=watch&h=${hue}&t=${tone}&c=${hexq(c)}&d=${hexq(d)}&k=${hexq(k)}${a ? `&a=${hexq(a)}` : ''}`;
const tint = (hue, shape, color) => `/api/placeholder?h=${hue}&s=${shape}&f=${hexq(SWATCH[color] || (swatchFor(color) || color).split(',')[0])}`;
const SWATCH = {
  Negro: '#1f1f1f', Blanco: '#f4f4f2', Gris: '#9a9a9a', Grafito: '#3a3a3c', Plata: '#c3c7cc', Oro: '#d4af37', 'Oro rosa': '#d9a18c',
  Champán: '#e6d3a8', Titanio: '#8a8780', 'Azul marino': '#1f2a44', Azul: '#2f5bff', Celeste: '#9cc7ea', Verde: '#2f5d3a',
  'Verde oliva': '#6b7040', Burdeos: '#6d1f2b', Crema: '#efe6d2', Camel: '#b98a55', Marrón: '#6b4a2f', Arena: '#cdb892',
};
const opt = (name, values, display = 'buttons') => ({ name, display, values });
const color = (values) => opt('Color', values, 'swatch');

// Deterministic sample stock: mostly in stock, a few low or sold out.
const stockFor = (i, j) => ((i * 5 + j * 3) % 11 === 0 ? 0 : (i * 7 + j * 13) % 9 === 0 ? 2 : 4 + ((i * 11 + j * 7) % 14));

/**
 * Builds options + variants. `mods` adds cents per value; `image(values)`
 * picks a variant image. Product images = one per distinct variant image.
 */
function withVariants(i, base, options, { mods = {}, image } = {}) {
  const combos = options.reduce((acc, o) => acc.flatMap((c) => o.values.map((v) => [...c, v])), [[]]);
  const variants = combos.map((values, j) => {
    const extra = values.reduce((a, v) => a + (mods[v] || 0), 0);
    return {
      id: uid().slice(0, 8), values,
      price: base.price + extra,
      compareAtPrice: base.compareAtPrice ? base.compareAtPrice + extra : null,
      stock: stockFor(i, j), sku: '', image: image ? image(values) : '',
    };
  });
  const images = [...new Set(variants.map((v) => v.image).filter(Boolean))];
  return {
    ...base,
    options: options.map((o) => ({ ...o, swatches: o.display === 'swatch' ? Object.fromEntries(o.values.map((v) => [v, SWATCH[v] || swatchFor(v) || '#cccccc'])) : {} })),
    variants,
    images: images.length ? images : base.images,
    stock: variants.reduce((a, v) => a + v.stock, 0),
  };
}

const colorAt = (options, values) => values[options.findIndex((o) => o.name === 'Color')];

/* ---------- watches (default template) ---------- */
const WATCHES = [
  {
    title: 'Reloj Classic Automático', category: 'Automáticos', price: 549900, compareAtPrice: null,
    description: 'Movimiento automático con 42 h de reserva de marcha, cristal de zafiro y fondo transparente.\n\nResistente al agua 50 m. Correa de piel italiana intercambiable.',
    options: [opt('Tamaño', ['38 mm', '40 mm', '42 mm']), color(['Plata', 'Oro', 'Negro'])],
    mods: { '40 mm': 30000, '42 mm': 60000, Oro: 90000 },
    looks: { Plata: { c: '#c3c7cc', d: '#f7f5f0', k: '#6b4a2f' }, Oro: { c: '#d4af37', d: '#f3ead6', k: '#3b2a1e' }, Negro: { c: '#262626', d: '#141414', k: '#111111', a: '#d4af37' } },
  },
  {
    title: 'Reloj Chrono Sport', category: 'Deportivos', price: 699900, compareAtPrice: 799900,
    description: 'Cronógrafo de cuarzo con taquímetro, luminiscencia Super‑LumiNova y caja de acero 316L.\n\nElige tamaño, color y correa: silicona para el día a día o acero para la oficina.',
    options: [opt('Tamaño', ['42 mm', '44 mm', '46 mm']), color(['Negro', 'Azul marino', 'Titanio']), opt('Correa', ['Silicona', 'Acero'])],
    mods: { '46 mm': 40000, Acero: 70000 },
    looks: { Negro: { c: '#2a2a2a', d: '#151515', k: '#1b1b1b', a: '#e8742a' }, 'Azul marino': { c: '#c3c7cc', d: '#1f2a44', k: '#1f2a44' }, Titanio: { c: '#8a8780', d: '#2b2b2b', k: '#5b5f66', a: '#f2c94c' } },
  },
  {
    title: 'Reloj Minimal Slim', category: 'Clásicos', price: 389900, compareAtPrice: null,
    description: 'Caja ultrafina de 6,5 mm y esfera limpia sin números. Pensado para llevar con todo.',
    options: [opt('Tamaño', ['36 mm', '40 mm']), color(['Oro rosa', 'Plata', 'Negro']), opt('Correa', ['Cuero', 'Malla milanesa'])],
    mods: { 'Malla milanesa': 40000 },
    looks: { 'Oro rosa': { c: '#d9a18c', d: '#fbf6f1', k: '#d9c7a7' }, Plata: { c: '#c3c7cc', d: '#ffffff', k: '#2b2b2b' }, Negro: { c: '#222222', d: '#111111', k: '#111111', a: '#c3c7cc' } },
  },
  {
    title: 'Smartwatch Pulse', category: 'Smartwatch', price: 579900, compareAtPrice: 629900,
    description: 'Pantalla AMOLED siempre activa, GPS, pulsómetro y hasta 7 días de batería.\n\nCompatible con iPhone y Android.',
    options: [opt('Tamaño', ['41 mm', '45 mm']), color(['Grafito', 'Plata', 'Champán'])],
    mods: { '45 mm': 70000 },
    looks: { Grafito: { c: '#3a3a3c', d: '#0d0d0d', k: '#2b2b2b', a: '#2f5bff' }, Plata: { c: '#d5d8dc', d: '#0d0d0d', k: '#e8e8e8', a: '#2f5bff' }, Champán: { c: '#e6d3a8', d: '#0d0d0d', k: '#e6d3a8', a: '#e8742a' } },
  },
  {
    title: 'Reloj Diver 200 m', category: 'Deportivos', price: 899900, compareAtPrice: null,
    description: 'Automático de buceo con bisel giratorio unidireccional, corona roscada y hermeticidad de 200 m.',
    options: [opt('Tamaño', ['40 mm', '42 mm', '44 mm']), color(['Negro', 'Verde', 'Azul'])],
    mods: { '44 mm': 2000 },
    looks: { Negro: { c: '#c3c7cc', d: '#111111', k: '#9aa0a6' }, Verde: { c: '#c3c7cc', d: '#2f5d3a', k: '#9aa0a6', a: '#f2c94c' }, Azul: { c: '#c3c7cc', d: '#1f3a8a', k: '#9aa0a6' } },
  },
  {
    title: 'Correa de piel', category: 'Correas', price: 89900, compareAtPrice: null,
    description: 'Piel de curtido vegetal con pasadores de cambio rápido. Compatible con la mayoría de relojes.',
    options: [opt('Ancho', ['18 mm', '20 mm', '22 mm']), color(['Marrón', 'Negro', 'Camel'])],
    mods: { '22 mm': 10000 },
    looks: { Marrón: { c: '#c3c7cc', d: '#f7f5f0', k: '#6b4a2f' }, Negro: { c: '#c3c7cc', d: '#f7f5f0', k: '#111111' }, Camel: { c: '#c3c7cc', d: '#f7f5f0', k: '#b98a55' } },
  },
];

function watchProducts() {
  return WATCHES.map((w, i) => withVariants(
    i,
    { title: w.title, description: w.description, price: w.price, compareAtPrice: w.compareAtPrice, category: w.category, images: [] },
    w.options,
    { mods: w.mods, image: (values) => watchImg(w.looks[colorAt(w.options, values)], 40) },
  ));
}

/* ---------- variants for the other templates (by product index) ---------- */
const TALLAS = ['XS', 'S', 'M', 'L', 'XL'];
const EXTRA = {
  minimal: {
    0: { options: [color(['Blanco', 'Negro', 'Arena'])], image: (h, v) => tint(h, 'circle', v[0]) },
    1: { options: [opt('Tamaño', ['Pequeño', 'Mediano', 'Grande'])], mods: { Mediano: 15000, Grande: 30000 } },
    4: { options: [color(['Crema', 'Negro'])], image: (h, v) => tint(h, 'circle', v[0]) },
  },
  moda: {
    0: { options: [opt('Talla', TALLAS), color(['Camel', 'Negro', 'Gris'])], image: (h, v) => tint(h, 'circle', v[1]) },
    1: { options: [opt('Talla', ['S', 'M', 'L', 'XL']), color(['Blanco', 'Celeste', 'Arena'])], image: (h, v) => tint(h, 'arch', v[1]) },
    2: { options: [opt('Talla', ['38', '40', '42', '44', '46'])] },
    3: { options: [opt('Talla', ['S', 'M', 'L']), color(['Crema', 'Verde oliva', 'Burdeos'])], image: (h, v) => tint(h, 'blob', v[1]) },
    4: { options: [color(['Marrón', 'Negro', 'Camel', 'Vino'])], image: (h, v) => tint(h, 'square', v[0]) },
    5: { options: [color(['Azul y blanco', 'Terracota', 'Mostaza', 'Palo de rosa'])], image: (h, v) => tint(h, 'arch', v[0]) },
  },
  tech: {
    0: { options: [color(['Negro', 'Blanco', 'Azul marino'])], image: (h, v) => tint(h, 'circle', v[0]) },
    2: { options: [opt('Distribución', ['Español', 'Inglés (US)'], 'dropdown'), color(['Grafito', 'Blanco'])], image: (h, v) => tint(h, 'square', v[1]) },
    3: { options: [color(['Negro', 'Blanco', 'Lila'])], image: (h, v) => tint(h, 'blob', v[0]) },
    4: { options: [opt('Potencia', ['45 W', '65 W', '100 W'])], mods: { '65 W': 20000, '100 W': 50000 } },
  },
};

export function templateProducts(key) {
  if (key === 'relojes') return watchProducts();
  const list = PRODUCTS[key] || PRODUCTS.minimal;
  return list.map(([title, description, price, compare, stock, category], i) => {
    const hue = HUES[key]?.[i] ?? 200;
    const base = { title, description, price, compareAtPrice: compare, stock, category, images: [ph(hue, SHAPES[i % SHAPES.length])] };
    const extra = EXTRA[key]?.[i];
    if (!extra) return { ...base, options: [], variants: [] };
    return withVariants(i, base, extra.options, { mods: extra.mods, image: extra.image ? (v) => extra.image(hue, v) : null });
  });
}

export function templatePages(key, storeName) {
  const copy = {
    minimal: {
      announce: 'Envío gratis en compras mayores a $1,499',
      eyebrow: 'Nueva colección', heading: 'Objetos sencillos para el día a día',
      sub: 'Diseño honesto, materiales nobles y piezas hechas para durar.', layout: 'split', hue: 30,
    },
    moda: {
      announce: 'Devoluciones gratuitas durante 30 días',
      eyebrow: 'Otoño / Invierno', heading: 'La elegancia está en lo esencial',
      sub: 'Prendas atemporales confeccionadas con fibras naturales.', layout: 'overlay', hue: 25,
    },
    relojes: {
      announce: 'Envío asegurado gratis · 2 años de garantía',
      eyebrow: 'Colección de relojes', heading: 'El tiempo, a tu medida',
      sub: 'Elige tamaño de caja, color y correa. Relojes pensados para durar toda una vida.', layout: 'split', hue: 40,
      heroImage: watchImg({ c: '#d4af37', d: '#f3ead6', k: '#3b2a1e' }, 40, 'hero'),
      sideImage: watchImg({ c: '#c3c7cc', d: '#1f2a44', k: '#1f2a44' }, 215, 'hero'),
      features: [
        { icon: 'award', title: '2 años de garantía', text: 'En todos nuestros relojes y correas.' },
        { icon: 'truck', title: 'Envío asegurado', text: 'Gratis y con seguimiento en 24/48 h.' },
        { icon: 'refresh', title: 'Cambio de talla', text: '¿El tamaño no es el tuyo? Lo cambiamos gratis.' },
      ],
      sideHeading: 'Hecho para cada muñeca',
      sideText: 'Cada modelo está disponible en varios tamaños de caja, colores y correas. Elige la combinación perfecta y la verás al instante.',
    },
    tech: {
      announce: 'Garantía de 3 años en todos los productos',
      eyebrow: 'Lanzamiento', heading: 'Tecnología que desaparece en tu día',
      sub: 'Dispositivos diseñados para funcionar sin distracciones.', layout: 'center', hue: 225,
    },
  }[key] || {};

  const home = [
    b('announcement', { text: copy.announce }),
    b('hero', {
      eyebrow: copy.eyebrow, heading: copy.heading, subheading: copy.sub,
      buttonText: 'Ver productos', buttonLink: '/products', secondaryText: 'Nuestra historia', secondaryLink: '/p/sobre-nosotros',
      image: copy.heroImage || ph(copy.hue, 'arch', 'hero'), layout: copy.layout,
    }),
    b('features', {
      items: copy.features || [
        { icon: 'truck', title: 'Envío rápido', text: 'Entrega en 24/48 h en península.' },
        { icon: 'refresh', title: 'Devoluciones fáciles', text: '30 días para cambiar de opinión.' },
        { icon: 'shield', title: 'Pago seguro', text: 'Transacciones cifradas de extremo a extremo.' },
      ],
    }, { paddingY: 'md' }),
    b('productGrid', { title: 'Lo más vendido', subtitle: 'Seleccionados por nuestra comunidad', limit: 6, columns: 3 }),
    b('imageText', {
      image: copy.sideImage || ph((copy.hue + 30) % 360, 'blob', 'hero'), heading: copy.sideHeading || 'Hecho con intención',
      text: copy.sideText || 'Trabajamos con pequeños talleres y materiales responsables. Cada pieza se diseña pensando en su uso diario y en su durabilidad.',
      buttonText: 'Conócenos', buttonLink: '/p/sobre-nosotros', imagePosition: 'left',
    }, { background: 'surface' }),
    b('testimonials', {
      title: 'Lo que dicen nuestros clientes',
      items: [
        { quote: 'La calidad es increíble y el envío llegó en un día.', author: 'Lucía M.', role: 'CDMX' },
        { quote: 'Diseño precioso, se nota el cuidado en cada detalle.', author: 'Javier R.', role: 'Valencia' },
        { quote: 'Ya es mi tienda favorita. Repetiré seguro.', author: 'Ana P.', role: 'Sevilla' },
      ],
    }),
    b('newsletter', { heading: 'Únete a la lista', text: 'Novedades, lanzamientos y un 10% de descuento en tu primer pedido.' }, { background: 'surface' }),
  ];

  const about = [
    b('heading', { text: 'Sobre nosotros', subtitle: storeName, size: 'xl', align: 'center' }, { paddingY: 'lg' }),
    b('richtext', {
      text: `${storeName} nace de una idea sencilla: hacer menos cosas, pero hacerlas mejor.\n\nDiseñamos cada producto con atención al detalle, trabajando con artesanos y proveedores locales que comparten nuestra forma de entender el oficio.`,
      align: 'center',
    }),
    b('image', { src: ph((copy.hue + 60) % 360, 'arch', 'hero'), aspect: 'wide' }),
    b('faq', {
      title: 'Preguntas frecuentes',
      items: [
        { q: '¿Cuánto tarda el envío?', a: 'Los pedidos se envían en 24 h laborables y llegan en 1–3 días.' },
        { q: '¿Puedo devolver un producto?', a: 'Sí, dispones de 30 días desde la recepción para devolverlo.' },
        { q: '¿Qué métodos de pago aceptáis?', a: 'Tarjeta de crédito y débito, Apple Pay y Google Pay.' },
      ],
    }),
  ];

  return [
    { title: 'Inicio', slug: 'inicio', blocks: home, isHome: true, inNav: false, position: 0 },
    { title: 'Sobre nosotros', slug: 'sobre-nosotros', blocks: about, isHome: false, inNav: true, position: 1 },
  ];
}
