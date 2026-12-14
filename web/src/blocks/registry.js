// Block registry: every widget the builder offers.
// Each block = { id, type, props, style }. `fields` drive the inspector UI.
import {
  Megaphone, LayoutTemplate, Heading, AlignLeft, Image, Columns2, LayoutGrid, Star, Sparkles,
  Quote, Images, HelpCircle, MousePointerClick, Mail, Play, MoveVertical, Minus, BadgeCheck, Timer,
} from 'lucide-react';
import { DEMO } from '../lib/env.js';
import { fixAssets } from '../demo/assets.js';

const BTN = [
  { key: 'buttonText', label: 'Texto del botón', type: 'text' },
  { key: 'buttonLink', label: 'Enlace del botón', type: 'link' },
];

export const ICON_OPTIONS = ['truck', 'refresh', 'shield', 'leaf', 'heart', 'star', 'gift', 'clock', 'sparkles', 'package', 'globe', 'award', 'zap', 'smile', 'lock', 'phone'];

export const BLOCKS = {
  announcement: {
    label: 'Barra de anuncio', icon: Megaphone, category: 'Básicos',
    defaults: { text: 'Envío gratuito en pedidos superiores a 50 €', link: '' },
    defaultStyle: { paddingY: 'none', background: 'primary' },
    fields: [
      { key: 'text', label: 'Texto', type: 'text' },
      { key: 'link', label: 'Enlace (opcional)', type: 'link' },
    ],
  },
  hero: {
    label: 'Hero', icon: LayoutTemplate, category: 'Secciones',
    defaults: {
      eyebrow: 'Nueva colección', heading: 'Un titular que enamore', subheading: 'Describe en una frase qué hace especial a tu marca.',
      buttonText: 'Comprar ahora', buttonLink: '/products', secondaryText: '', secondaryLink: '',
      image: '/api/placeholder?h=210&s=arch&t=hero', layout: 'split', height: 'md', overlay: 40,
    },
    fields: [
      { key: 'layout', label: 'Diseño', type: 'segmented', options: [['split', 'Dividido'], ['center', 'Centrado'], ['overlay', 'Imagen de fondo']] },
      { key: 'eyebrow', label: 'Antetítulo', type: 'text' },
      { key: 'heading', label: 'Titular', type: 'textarea', rows: 2 },
      { key: 'subheading', label: 'Subtítulo', type: 'textarea', rows: 3 },
      ...BTN,
      { key: 'secondaryText', label: 'Botón secundario', type: 'text' },
      { key: 'secondaryLink', label: 'Enlace secundario', type: 'link' },
      { key: 'image', label: 'Imagen', type: 'image' },
      { key: 'height', label: 'Altura', type: 'segmented', options: [['sm', 'S'], ['md', 'M'], ['lg', 'L'], ['full', 'Pantalla']] },
      { key: 'overlay', label: 'Oscurecer imagen (%)', type: 'range', min: 0, max: 80, show: (p) => p.layout === 'overlay' },
    ],
  },
  heading: {
    label: 'Título', icon: Heading, category: 'Básicos',
    defaults: { text: 'Título de sección', subtitle: '', size: 'lg', align: 'center' },
    fields: [
      { key: 'text', label: 'Texto', type: 'textarea', rows: 2 },
      { key: 'subtitle', label: 'Subtítulo', type: 'text' },
      { key: 'size', label: 'Tamaño', type: 'segmented', options: [['sm', 'S'], ['md', 'M'], ['lg', 'L'], ['xl', 'XL']] },
      { key: 'align', label: 'Alineación', type: 'align' },
    ],
  },
  richtext: {
    label: 'Texto', icon: AlignLeft, category: 'Básicos',
    defaults: { text: 'Escribe aquí tu contenido. Usa una línea en blanco para separar párrafos.\n\nTambién puedes usar **negrita** y *cursiva*.', align: 'left', size: 'md' },
    fields: [
      { key: 'text', label: 'Contenido', type: 'textarea', rows: 8, hint: 'Admite **negrita**, *cursiva* y [enlaces](https://…)' },
      { key: 'size', label: 'Tamaño de texto', type: 'segmented', options: [['sm', 'S'], ['md', 'M'], ['lg', 'L']] },
      { key: 'align', label: 'Alineación', type: 'align' },
    ],
  },
  image: {
    label: 'Imagen', icon: Image, category: 'Básicos',
    defaults: { src: '/api/placeholder?h=200&s=blob&t=hero', alt: '', caption: '', aspect: 'wide', link: '' },
    fields: [
      { key: 'src', label: 'Imagen', type: 'image' },
      { key: 'alt', label: 'Texto alternativo', type: 'text' },
      { key: 'caption', label: 'Pie de foto', type: 'text' },
      { key: 'aspect', label: 'Proporción', type: 'select', options: [['auto', 'Original'], ['wide', '16:9'], ['square', '1:1'], ['portrait', '4:5'], ['banner', '3:1']] },
      { key: 'link', label: 'Enlace', type: 'link' },
    ],
  },
  imageText: {
    label: 'Imagen + texto', icon: Columns2, category: 'Secciones',
    defaults: {
      image: '/api/placeholder?h=30&s=blob&t=hero', eyebrow: '', heading: 'Cuenta tu historia',
      text: 'Comparte el origen de tu marca, tus valores o los detalles de un producto estrella.',
      buttonText: 'Saber más', buttonLink: '', imagePosition: 'left',
    },
    fields: [
      { key: 'image', label: 'Imagen', type: 'image' },
      { key: 'imagePosition', label: 'Posición de imagen', type: 'segmented', options: [['left', 'Izquierda'], ['right', 'Derecha']] },
      { key: 'eyebrow', label: 'Antetítulo', type: 'text' },
      { key: 'heading', label: 'Título', type: 'text' },
      { key: 'text', label: 'Texto', type: 'textarea', rows: 5 },
      ...BTN,
    ],
  },
  productGrid: {
    label: 'Cuadrícula de productos', icon: LayoutGrid, category: 'Tienda',
    defaults: { title: 'Productos destacados', subtitle: '', source: 'all', category: '', limit: 8, columns: 4, showButton: true, cardStyle: 'minimal' },
    fields: [
      { key: 'title', label: 'Título', type: 'text' },
      { key: 'subtitle', label: 'Subtítulo', type: 'text' },
      { key: 'source', label: 'Mostrar', type: 'select', options: [['all', 'Todos los productos'], ['sale', 'En oferta'], ['category', 'Una categoría']] },
      { key: 'category', label: 'Categoría', type: 'category', show: (p) => p.source === 'category' },
      { key: 'limit', label: 'Número de productos', type: 'range', min: 1, max: 24 },
      { key: 'columns', label: 'Columnas', type: 'segmented', options: [[2, '2'], [3, '3'], [4, '4'], [5, '5']] },
      { key: 'cardStyle', label: 'Estilo de tarjeta', type: 'segmented', options: [['minimal', 'Minimal'], ['card', 'Tarjeta']] },
      { key: 'showButton', label: 'Botón «Ver todo»', type: 'toggle' },
    ],
  },
  featuredProduct: {
    label: 'Producto destacado', icon: Star, category: 'Tienda',
    defaults: { productId: '', eyebrow: 'Destacado', imagePosition: 'left' },
    fields: [
      { key: 'productId', label: 'Producto', type: 'product' },
      { key: 'eyebrow', label: 'Antetítulo', type: 'text' },
      { key: 'imagePosition', label: 'Posición de imagen', type: 'segmented', options: [['left', 'Izquierda'], ['right', 'Derecha']] },
    ],
  },
  features: {
    label: 'Ventajas / iconos', icon: Sparkles, category: 'Secciones',
    defaults: {
      title: '', columns: 3, layout: 'center',
      items: [
        { icon: 'truck', title: 'Envío rápido', text: 'Recíbelo en 24/48 horas.' },
        { icon: 'refresh', title: 'Devoluciones', text: '30 días para devolverlo.' },
        { icon: 'shield', title: 'Pago seguro', text: 'Protegemos tus datos.' },
      ],
    },
    fields: [
      { key: 'title', label: 'Título', type: 'text' },
      { key: 'columns', label: 'Columnas', type: 'segmented', options: [[2, '2'], [3, '3'], [4, '4']] },
      { key: 'layout', label: 'Alineación', type: 'segmented', options: [['center', 'Centrado'], ['left', 'Izquierda']] },
      {
        key: 'items', label: 'Elementos', type: 'list', itemLabel: (it) => it.title || 'Elemento',
        newItem: { icon: 'star', title: 'Nueva ventaja', text: 'Descripción breve.' },
        fields: [
          { key: 'icon', label: 'Icono', type: 'icon' },
          { key: 'title', label: 'Título', type: 'text' },
          { key: 'text', label: 'Texto', type: 'textarea', rows: 2 },
        ],
      },
    ],
  },
  testimonials: {
    label: 'Testimonios', icon: Quote, category: 'Secciones',
    defaults: {
      title: 'Opiniones de clientes',
      items: [
        { quote: 'Un producto excelente, superó mis expectativas.', author: 'Laura G.', role: 'Clienta verificada', rating: 5 },
        { quote: 'Envío rapidísimo y atención impecable.', author: 'Carlos M.', role: 'Cliente verificado', rating: 5 },
        { quote: 'Calidad y diseño a partes iguales.', author: 'Sofía R.', role: 'Clienta verificada', rating: 5 },
      ],
    },
    fields: [
      { key: 'title', label: 'Título', type: 'text' },
      {
        key: 'items', label: 'Testimonios', type: 'list', itemLabel: (it) => it.author || 'Testimonio',
        newItem: { quote: 'Escribe aquí la opinión.', author: 'Nombre', role: '', rating: 5 },
        fields: [
          { key: 'quote', label: 'Cita', type: 'textarea', rows: 3 },
          { key: 'author', label: 'Autor', type: 'text' },
          { key: 'role', label: 'Detalle', type: 'text' },
          { key: 'rating', label: 'Valoración', type: 'range', min: 0, max: 5 },
        ],
      },
    ],
  },
  gallery: {
    label: 'Galería', icon: Images, category: 'Básicos',
    defaults: {
      columns: 3, aspect: 'square',
      items: [{ src: '/api/placeholder?h=20&s=circle' }, { src: '/api/placeholder?h=200&s=arch' }, { src: '/api/placeholder?h=120&s=blob' }],
    },
    fields: [
      { key: 'columns', label: 'Columnas', type: 'segmented', options: [[2, '2'], [3, '3'], [4, '4']] },
      { key: 'aspect', label: 'Proporción', type: 'select', options: [['square', '1:1'], ['portrait', '4:5'], ['wide', '16:9']] },
      {
        key: 'items', label: 'Imágenes', type: 'list', itemLabel: (_it, i) => `Imagen ${i + 1}`,
        newItem: { src: '/api/placeholder?h=60&s=square', link: '' },
        fields: [{ key: 'src', label: 'Imagen', type: 'image' }, { key: 'link', label: 'Enlace', type: 'link' }],
      },
    ],
  },
  faq: {
    label: 'Preguntas frecuentes', icon: HelpCircle, category: 'Secciones',
    defaults: {
      title: 'Preguntas frecuentes',
      items: [
        { q: '¿Cuánto tarda el envío?', a: 'Entre 24 y 72 horas laborables.' },
        { q: '¿Puedo devolver un pedido?', a: 'Sí, tienes 30 días para hacerlo.' },
      ],
    },
    fields: [
      { key: 'title', label: 'Título', type: 'text' },
      {
        key: 'items', label: 'Preguntas', type: 'list', itemLabel: (it) => it.q || 'Pregunta',
        newItem: { q: 'Nueva pregunta', a: 'Respuesta.' },
        fields: [{ key: 'q', label: 'Pregunta', type: 'text' }, { key: 'a', label: 'Respuesta', type: 'textarea', rows: 3 }],
      },
    ],
  },
  cta: {
    label: 'Llamada a la acción', icon: MousePointerClick, category: 'Secciones',
    defaults: { heading: '¿Listo para empezar?', text: 'Descubre nuestra colección completa.', buttonText: 'Ver tienda', buttonLink: '/products', align: 'center' },
    defaultStyle: { background: 'primary', paddingY: 'lg' },
    fields: [
      { key: 'heading', label: 'Título', type: 'text' },
      { key: 'text', label: 'Texto', type: 'textarea', rows: 2 },
      ...BTN,
      { key: 'align', label: 'Alineación', type: 'align' },
    ],
  },
  newsletter: {
    label: 'Newsletter', icon: Mail, category: 'Secciones',
    defaults: { heading: 'Suscríbete', text: 'Recibe novedades y ofertas exclusivas.', placeholder: 'Tu email', buttonText: 'Suscribirme', success: '¡Gracias por suscribirte!' },
    fields: [
      { key: 'heading', label: 'Título', type: 'text' },
      { key: 'text', label: 'Texto', type: 'textarea', rows: 2 },
      { key: 'placeholder', label: 'Placeholder', type: 'text' },
      { key: 'buttonText', label: 'Texto del botón', type: 'text' },
      { key: 'success', label: 'Mensaje de éxito', type: 'text' },
    ],
  },
  logos: {
    label: 'Logos / prensa', icon: BadgeCheck, category: 'Secciones',
    defaults: { title: 'Como se ha visto en', items: [{ text: 'VOGUE' }, { text: 'ELLE' }, { text: 'Wallpaper*' }, { text: 'Kinfolk' }, { text: 'AD' }] },
    fields: [
      { key: 'title', label: 'Título', type: 'text' },
      {
        key: 'items', label: 'Logos', type: 'list', itemLabel: (it) => it.text || 'Logo', newItem: { text: 'Marca', image: '' },
        fields: [{ key: 'text', label: 'Texto', type: 'text' }, { key: 'image', label: 'Imagen (opcional)', type: 'image' }],
      },
    ],
  },
  countdown: {
    label: 'Cuenta atrás', icon: Timer, category: 'Tienda',
    defaults: { heading: 'Rebajas de invierno', text: 'Hasta un 40% en una selección de productos.', endsAt: '', buttonText: 'Ver ofertas', buttonLink: '/products' },
    defaultStyle: { background: 'surface' },
    fields: [
      { key: 'heading', label: 'Título', type: 'text' },
      { key: 'text', label: 'Texto', type: 'text' },
      { key: 'endsAt', label: 'Termina el', type: 'datetime' },
      ...BTN,
    ],
  },
  video: {
    label: 'Vídeo', icon: Play, category: 'Básicos',
    defaults: { url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', title: '' },
    fields: [
      { key: 'url', label: 'URL de YouTube o Vimeo', type: 'text' },
      { key: 'title', label: 'Título', type: 'text' },
    ],
  },
  spacer: {
    label: 'Espaciador', icon: MoveVertical, category: 'Estructura',
    defaults: { height: 48 }, defaultStyle: { paddingY: 'none' },
    fields: [{ key: 'height', label: 'Altura (px)', type: 'range', min: 8, max: 240, step: 8 }],
  },
  divider: {
    label: 'Separador', icon: Minus, category: 'Estructura',
    defaults: { thickness: 1, width: 100 }, defaultStyle: { paddingY: 'sm' },
    fields: [
      { key: 'thickness', label: 'Grosor (px)', type: 'range', min: 1, max: 8 },
      { key: 'width', label: 'Ancho (%)', type: 'range', min: 10, max: 100, step: 5 },
    ],
  },
};

// In demo mode there is no /api/placeholder endpoint: inline the sample art.
if (DEMO) {
  for (const def of Object.values(BLOCKS)) {
    def.defaults = fixAssets(def.defaults);
    for (const f of def.fields) if (f.newItem) f.newItem = fixAssets(f.newItem);
  }
}

export const CATEGORIES = ['Secciones', 'Tienda', 'Básicos', 'Estructura'];

// Style ("Estilo") and advanced ("Avanzado") fields shared by every block.
export const STYLE_FIELDS = [
  { key: 'paddingY', label: 'Espaciado vertical', type: 'segmented', options: [['none', '0'], ['sm', 'S'], ['md', 'M'], ['lg', 'L'], ['xl', 'XL']] },
  { key: 'width', label: 'Ancho del contenido', type: 'segmented', options: [['narrow', 'Estrecho'], ['contained', 'Normal'], ['full', 'Completo']] },
  { key: 'background', label: 'Fondo', type: 'select', options: [['none', 'Ninguno'], ['surface', 'Superficie del tema'], ['primary', 'Color principal'], ['custom', 'Personalizado'], ['image', 'Imagen']] },
  { key: 'bgColor', label: 'Color de fondo', type: 'color', show: (s) => s.background === 'custom' },
  { key: 'bgImage', label: 'Imagen de fondo', type: 'image', show: (s) => s.background === 'image' },
  { key: 'textColor', label: 'Color del texto', type: 'color', allowEmpty: true },
  { key: 'radius', label: 'Esquinas redondeadas (px)', type: 'range', min: 0, max: 40 },
];
export const ADVANCED_FIELDS = [
  { key: 'anchor', label: 'ID de ancla (#)', type: 'text', hint: 'Para enlazar a esta sección: /#mi-ancla' },
  { key: 'animation', label: 'Animación de entrada', type: 'select', options: [['none', 'Ninguna'], ['fade', 'Aparecer'], ['up', 'Deslizar hacia arriba']] },
  { key: 'hideMobile', label: 'Ocultar en móvil', type: 'toggle' },
  { key: 'hideDesktop', label: 'Ocultar en escritorio', type: 'toggle' },
];
export const DEFAULT_STYLE = { paddingY: 'lg', width: 'contained', background: 'none', bgColor: '#f5f5f4', bgImage: '', textColor: '', radius: 0, anchor: '', animation: 'none', hideMobile: false, hideDesktop: false };

export const newId = () => Math.random().toString(36).slice(2, 10);

export function createBlock(type) {
  const def = BLOCKS[type];
  return { id: newId(), type, props: structuredClone(def.defaults), style: { ...(def.defaultStyle || {}) } };
}

/** Merge stored props with defaults so older content keeps rendering. */
export function resolveBlock(block) {
  const def = BLOCKS[block.type];
  if (!def) return null;
  return {
    ...block,
    props: { ...def.defaults, ...(block.props || {}) },
    style: { ...DEFAULT_STYLE, ...(def.defaultStyle || {}), ...(block.style || {}) },
  };
}
