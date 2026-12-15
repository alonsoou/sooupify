// Product options & variants (Shopify-style). Environment-agnostic: shared by
// the server, the browser demo backend and the admin UI.
//
// options:  [{ name: 'Color', display: 'swatch'|'buttons'|'dropdown', values: ['Negro', 'Plata'], swatches: { Negro: '#111111' } }]
// variants: [{ id, values: ['Negro', '42 mm'], price, compareAtPrice, stock, sku, image }]
//           values[i] belongs to options[i]

export const MAX_OPTIONS = 3;
export const MAX_VALUES = 30;
export const MAX_VARIANTS = 100;

/** Common colour names → swatch hex (Spanish). */
export const SWATCHES = {
  Negro: '#111111', Blanco: '#f4f4f2', Gris: '#9a9a9a', 'Gris espacial': '#5b5f66', Grafito: '#3a3a3c',
  Plata: '#c3c7cc', Oro: '#d4af37', 'Oro rosa': '#d9a18c', Champán: '#e6d3a8', Titanio: '#8a8780', Bronce: '#a8743f',
  'Azul marino': '#1f2a44', Azul: '#2f5bff', Celeste: '#9cc7ea', Verde: '#2f5d3a', 'Verde oliva': '#6b7040', Menta: '#a9dcc5',
  Rojo: '#b3261e', Burdeos: '#6d1f2b', Rosa: '#f2b8c6', Naranja: '#e8742a', Amarillo: '#f2c94c', Morado: '#6c4ab6',
  Beige: '#d9c7a7', Crema: '#efe6d2', Camel: '#b98a55', Marrón: '#6b4a2f', Chocolate: '#4a2f22', Arena: '#cdb892',
};
export const swatchFor = (name) => SWATCHES[name] || SWATCHES[Object.keys(SWATCHES).find((k) => k.toLowerCase() === String(name).toLowerCase())] || null;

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
    const display = ['swatch', 'buttons', 'dropdown'].includes(o.display) ? o.display : 'buttons';
    const swatches = {};
    if (display === 'swatch') {
      for (const v of values) {
        const c = o.swatches?.[v] || swatchFor(v);
        if (c && /^#[0-9a-f]{6}$/i.test(c)) swatches[v] = c;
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
