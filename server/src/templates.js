// Starter templates applied when a store is created.
// Blocks only carry the props that differ from the frontend defaults.
// Environment-agnostic (Node and browser): also used by the web demo mode.
const uid = () => globalThis.crypto.randomUUID();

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
  tech: {
    colors: { primary: '#2f5bff', background: '#ffffff', surface: '#f3f5fa', text: '#0b1220', muted: '#5b6478', accent: '#e4e9f7' },
    fontHeading: 'Space Grotesk', fontBody: 'Inter', radius: 14, buttonStyle: 'pill', headerLayout: 'left', containerWidth: 1200,
  },
};

const PRODUCTS = {
  minimal: [
    ['Taza de cerámica', 'Taza hecha a mano en gres, acabado mate. 350 ml.', 2400, null, 30, 'Hogar'],
    ['Vela aromática', 'Cera de soja natural con notas de cedro y bergamota. 40 h de combustión.', 1900, 2400, 40, 'Hogar'],
    ['Cuaderno de lino', 'Tapa de lino, 160 páginas de papel ahuesado de 100 g.', 1600, null, 55, 'Papelería'],
    ['Jarrón minimal', 'Jarrón de cerámica blanca con líneas suaves. 22 cm.', 4200, null, 12, 'Hogar'],
    ['Bolsa de algodón', 'Algodón orgánico 100%, asas reforzadas.', 1500, null, 80, 'Accesorios'],
    ['Set de posavasos', 'Cuatro posavasos de corcho y piedra.', 2200, 2800, 25, 'Hogar'],
  ],
  moda: [
    ['Abrigo de lana', 'Lana merino y cachemira. Corte recto, forro de viscosa.', 18900, 22900, 10, 'Abrigos'],
    ['Camisa de lino', 'Lino europeo lavado a la piedra. Ajuste relajado.', 6900, null, 25, 'Camisas'],
    ['Pantalón sastre', 'Pinzas delanteras y bajo con vuelta. Lana fría.', 8900, null, 18, 'Pantalones'],
    ['Jersey de punto', 'Punto grueso de algodón y alpaca.', 7900, 9500, 20, 'Punto'],
    ['Bolso de piel', 'Piel curtida vegetal, hecho en España.', 14900, null, 8, 'Accesorios'],
    ['Pañuelo de seda', 'Seda 100% estampada a mano. 90 × 90 cm.', 4900, null, 30, 'Accesorios'],
  ],
  tech: [
    ['Auriculares Pulse', 'Cancelación activa de ruido, 40 h de batería, carga USB‑C.', 17900, 19900, 40, 'Audio'],
    ['Altavoz Orbit', 'Sonido 360°, resistente al agua IP67.', 9900, null, 35, 'Audio'],
    ['Teclado Flow', 'Mecánico de perfil bajo, retroiluminado, inalámbrico.', 12900, null, 22, 'Periféricos'],
    ['Ratón Glide', 'Sensor de 8K DPI, 70 g, ergonómico.', 5900, 6900, 50, 'Periféricos'],
    ['Cargador Nova 65W', 'GaN, tres puertos, carga rápida.', 4900, null, 60, 'Accesorios'],
    ['Soporte Arc', 'Aluminio, altura regulable para portátil.', 3900, null, 45, 'Accesorios'],
  ],
};

const HUES = { minimal: [30, 40, 200, 20, 90, 15], moda: [25, 35, 220, 15, 10, 340], tech: [225, 200, 250, 190, 160, 210] };
const SHAPES = ['circle', 'arch', 'square', 'blob', 'circle', 'arch'];

export function templateProducts(key) {
  const list = PRODUCTS[key] || PRODUCTS.minimal;
  return list.map(([title, description, price, compare, stock, category], i) => ({
    title, description, price, compareAtPrice: compare, stock, category,
    images: [ph(HUES[key]?.[i] ?? 200, SHAPES[i % SHAPES.length])],
  }));
}

export function templatePages(key, storeName) {
  const copy = {
    minimal: {
      announce: 'Envío gratuito en pedidos superiores a 50 €',
      eyebrow: 'Nueva colección', heading: 'Objetos sencillos para el día a día',
      sub: 'Diseño honesto, materiales nobles y piezas hechas para durar.', layout: 'split', hue: 30,
    },
    moda: {
      announce: 'Devoluciones gratuitas durante 30 días',
      eyebrow: 'Otoño / Invierno', heading: 'La elegancia está en lo esencial',
      sub: 'Prendas atemporales confeccionadas con fibras naturales.', layout: 'overlay', hue: 25,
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
      image: ph(copy.hue, 'arch', 'hero'), layout: copy.layout,
    }),
    b('features', {
      items: [
        { icon: 'truck', title: 'Envío rápido', text: 'Entrega en 24/48 h en península.' },
        { icon: 'refresh', title: 'Devoluciones fáciles', text: '30 días para cambiar de opinión.' },
        { icon: 'shield', title: 'Pago seguro', text: 'Transacciones cifradas de extremo a extremo.' },
      ],
    }, { paddingY: 'md' }),
    b('productGrid', { title: 'Lo más vendido', subtitle: 'Seleccionados por nuestra comunidad', limit: 6, columns: 3 }),
    b('imageText', {
      image: ph((copy.hue + 30) % 360, 'blob', 'hero'), heading: 'Hecho con intención',
      text: 'Trabajamos con pequeños talleres y materiales responsables. Cada pieza se diseña pensando en su uso diario y en su durabilidad.',
      buttonText: 'Conócenos', buttonLink: '/p/sobre-nosotros', imagePosition: 'left',
    }, { background: 'surface' }),
    b('testimonials', {
      title: 'Lo que dicen nuestros clientes',
      items: [
        { quote: 'La calidad es increíble y el envío llegó en un día.', author: 'Lucía M.', role: 'Madrid' },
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
