// Product options & variants (Shopify-style). Environment-agnostic: shared by
// the server, the browser demo backend and the admin UI.
//
// options:  [{ name: 'Color', display: 'swatch'|'buttons'|'dropdown', values: ['Negro', 'Plata'], swatches: { Negro: '#111111' } }]
// variants: [{ id, values: ['Negro', '42 mm'], price, compareAtPrice, stock, sku, image }]
//           values[i] belongs to options[i]

export const MAX_OPTIONS = 3;
export const MAX_VALUES = 30;
export const MAX_VARIANTS = 100;

/** Common colour names → swatch hex (Spanish, including names used in Mexico). */
export const SWATCHES = {
  // neutros
  Negro: '#111111', Blanco: '#f4f4f2', Hueso: '#ede6d6', Marfil: '#f3eddc', Crema: '#efe6d2', Beige: '#d9c7a7', Nude: '#e3c0a5',
  Arena: '#cdb892', Caqui: '#a39a72', Gris: '#9a9a9a', 'Gris claro': '#c9c9c9', 'Gris oxford': '#4a4d52', 'Gris jaspe': '#b4b4b0',
  'Gris espacial': '#5b5f66', Grafito: '#3a3a3c', Carbón: '#2b2b2b',
  // metales
  Plata: '#c3c7cc', Plateado: '#c3c7cc', Oro: '#d4af37', Dorado: '#d4af37', 'Oro rosa': '#d9a18c', Champán: '#e6d3a8',
  Titanio: '#8a8780', Bronce: '#a8743f', Cobre: '#b8734a', 'Acero': '#a7adb4',
  // cafés
  Camel: '#b98a55', Café: '#6b4a2f', Marrón: '#6b4a2f', Chocolate: '#4a2f22', Coñac: '#9a5a2e', Tabaco: '#7a5232', Miel: '#c48a3a',
  Terracota: '#c0623f', Ocre: '#c8932f', Mostaza: '#d4a72c',
  // azules
  'Azul marino': '#1f2a44', Marino: '#1f2a44', Azul: '#2f5bff', 'Azul rey': '#2443b5', 'Azul cielo': '#9cc7ea', Celeste: '#9cc7ea',
  'Azul petróleo': '#1f5a66', Turquesa: '#2bb3b1', Aqua: '#7fd6d3', Mezclilla: '#4a6a8f', Denim: '#4a6a8f', Índigo: '#33366b',
  // verdes
  Verde: '#2f5d3a', 'Verde oliva': '#6b7040', Oliva: '#6b7040', 'Verde militar': '#4b5320', 'Verde esmeralda': '#1f7a55',
  'Verde bosque': '#24402c', Menta: '#a9dcc5', Salvia: '#9caf88', 'Verde agua': '#8fd3c1',
  // rojos y rosas
  Rojo: '#b3261e', Vino: '#6d1f2b', Burdeos: '#6d1f2b', Guinda: '#6a1b2a', Cereza: '#a3112e', Coral: '#ee7a63', Salmón: '#f19a7f',
  Durazno: '#f6bf9b', Rosa: '#f2b8c6', 'Rosa palo': '#e8c4c4', 'Palo de rosa': '#d8a3a3', Fucsia: '#d6247a', Magenta: '#c2185b',
  // amarillos, naranjas, morados
  Amarillo: '#f2c94c', Limón: '#e8e15a', Naranja: '#e8742a', Mandarina: '#f08a3c',
  Morado: '#6c4ab6', Lila: '#c3a6d8', Lavanda: '#b8a9d9', Berenjena: '#4b2a45', Uva: '#5b2a6e',
};

const KEYS = Object.fromEntries(Object.keys(SWATCHES).map((k) => [k.toLowerCase(), k]));
const one = (name) => SWATCHES[KEYS[String(name).trim().toLowerCase()]] || null;

/**
 * Swatch for a value name. Two-tone names ("Negro / Blanco", "Negro y blanco",
 * "Azul con blanco") give two colours: "#111111,#f4f4f2".
 */
export function swatchFor(name) {
  const direct = one(name);
  if (direct) return direct;
  const parts = String(name).split(/\s*(?:\/|\+|&|,|\sy\s|\scon\s)\s*/i).filter(Boolean);
  if (parts.length === 2) {
    const [a, b] = parts.map(one);
    if (a && b) return `${a},${b}`;
  }
  return null;
}

/** A swatch is one hex colour or two separated by a comma (two-tone). */
export const isSwatch = (v) => /^#[0-9a-f]{6}(,#[0-9a-f]{6})?$/i.test(String(v || ''));

/** CSS background for a swatch value. */
export function swatchBackground(v) {
  if (!isSwatch(v)) return '#d4d4d4';
  const [a, b] = v.split(',');
  return b ? `linear-gradient(135deg, ${a} 50%, ${b} 50%)` : a;
}

/** Options that should show colour swatches by default. */
export const isColorOption = (name) => /^(colou?r(es)?|tonos?|acabados?|tintes?)(\s|$)/i.test(String(name || '').trim());

/** Ready-made options for the admin "add option" menu. */
export const OPTION_PRESETS = [
  { key: 'size-clothing', label: 'Talla (ropa)', name: 'Talla', display: 'buttons', values: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
  { key: 'size-shoes', label: 'Talla (calzado)', name: 'Talla', display: 'buttons', values: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'] },
  { key: 'size-numeric', label: 'Talla (numérica)', name: 'Talla', display: 'buttons', values: ['34', '36', '38', '40', '42', '44'] },
  { key: 'size-watch', label: 'Tamaño de caja (reloj)', name: 'Tamaño', display: 'buttons', values: ['36 mm', '38 mm', '40 mm', '42 mm', '44 mm', '46 mm'] },
  { key: 'size-ring', label: 'Talla de anillo', name: 'Talla', display: 'dropdown', values: ['10', '12', '14', '16', '18', '20', '22'] },
  { key: 'size-generic', label: 'Tamaño (S/M/L)', name: 'Tamaño', display: 'buttons', values: ['Pequeño', 'Mediano', 'Grande'] },
  { key: 'color', label: 'Color', name: 'Color', display: 'swatch', values: ['Negro', 'Blanco', 'Plata', 'Oro'] },
  { key: 'strap', label: 'Correa', name: 'Correa', display: 'buttons', values: ['Cuero', 'Acero', 'Silicona', 'Nylon', 'Malla milanesa'] },
  { key: 'material', label: 'Material', name: 'Material', display: 'buttons', values: ['Algodón', 'Lino', 'Lana', 'Cuero', 'Acero'] },
  { key: 'capacity', label: 'Capacidad', name: 'Capacidad', display: 'buttons', values: ['64 GB', '128 GB', '256 GB', '512 GB'] },
  { key: 'pack', label: 'Pack / cantidad', name: 'Pack', display: 'buttons', values: ['1 unidad', 'Pack de 2', 'Pack de 3'] },
  { key: 'volume', label: 'Volumen', name: 'Volumen', display: 'buttons', values: ['50 ml', '100 ml', '200 ml'] },
  { key: 'custom', label: 'Opción personalizada', name: '', display: 'buttons', values: [] },
];

const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const intOr = (v, def, min = 0, max = 1e9) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};

export class VariantError extends Error {}

export function normalizeOptions(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const o of raw.slice(0, MAX_OPTIONS)) {
    const name = clean(o?.name, 40);
    if (!name) throw new VariantError('Cada opción necesita un nombre');
    if (out.some((x) => x.name.toLowerCase() === name.toLowerCase())) throw new VariantError(`La opción «${name}» está repetida`);
    const values = [...new Set((Array.isArray(o.values) ? o.values : []).map((v) => clean(v, 40)).filter(Boolean))].slice(0, MAX_VALUES);
    if (!values.length) throw new VariantError(`Añade al menos un valor a «${name}»`);
    const display = ['swatch', 'buttons', 'dropdown'].includes(o.display) ? o.display : isColorOption(name) ? 'swatch' : 'buttons';
    const swatches = {};
    if (display === 'swatch') {
      for (const v of values) {
        const c = o.swatches?.[v] || swatchFor(v);
        if (isSwatch(c)) swatches[v] = c.toLowerCase();
      }
    }
    out.push({ name, display, values, swatches });
  }
  return out;
}

/** Every combination of option values, in option order. */
export function combinations(options) {
  return options.reduce((acc, o) => acc.flatMap((combo) => o.values.map((v) => [...combo, v])), [[]]).filter((c) => c.length);
}

export const variantKey = (values) => values.join(' / ');
export const variantTitle = variantKey;

/**
 * Validates variants against options. Unknown combinations are dropped,
 * missing ones are created from `base` (price/stock defaults).
 */
export function normalizeVariants(raw, options, base = {}, newId = () => Math.random().toString(36).slice(2, 10)) {
  if (!options.length) return [];
  const combos = combinations(options);
  if (combos.length > MAX_VARIANTS) throw new VariantError(`Demasiadas combinaciones (${combos.length}); el máximo es ${MAX_VARIANTS}`);
  const byKey = new Map((Array.isArray(raw) ? raw : []).filter((v) => Array.isArray(v?.values)).map((v) => [variantKey(v.values.map((x) => clean(x, 40))), v]));
  return combos.map((values) => {
    const v = byKey.get(variantKey(values)) || {};
    const compare = v.compareAtPrice === '' || v.compareAtPrice == null ? (v.id ? null : base.compareAtPrice ?? null) : intOr(v.compareAtPrice, null);
    return {
      id: typeof v.id === 'string' && v.id ? v.id.slice(0, 40) : newId(),
      values,
      price: intOr(v.price, base.price ?? 0),
      compareAtPrice: compare,
      stock: intOr(v.stock, base.stock ?? 0, 0, 1e7),
      sku: clean(v.sku, 64),
      image: clean(v.image, 3_000_000),
    };
  });
}

/** Product-level price (lowest), its compare price, and total stock. */
export function summarize(variants) {
  if (!variants.length) return null;
  const cheapest = variants.reduce((a, b) => (b.price < a.price ? b : a));
  return {
    price: cheapest.price,
    compareAtPrice: cheapest.compareAtPrice ?? null,
    stock: variants.reduce((a, v) => a + v.stock, 0),
    priceVaries: variants.some((v) => v.price !== cheapest.price),
  };
}
