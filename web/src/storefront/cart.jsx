import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartCtx = createContext(null);
const storageKey = (slug) => `sooupify_cart_${slug}`;

/** Colour swatch of the variant's swatch option, shown as a dot on the cart line. */
function variantSwatch(p, variant) {
  if (!variant) return '';
  const oi = (p.options || []).findIndex((o) => o.display === 'swatch');
  return oi >= 0 ? p.options[oi].swatches?.[variant.values[oi]] || '' : '';
}

export function CartProvider({ slug, children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey(slug))) || []; } catch { return []; }
  });
  const [open, setOpen] = useState(false);
  useEffect(() => { localStorage.setItem(storageKey(slug), JSON.stringify(items)); }, [slug, items]);

  // One line per product + variant. `key` identifies the line.
  const add = useCallback((p, quantity = 1, variant = null) => {
    const key = `${p.id}:${variant?.id || ''}`;
    setItems((list) => {
      const max = p.trackStock ? (variant ? variant.stock : p.stock) : 99;
      const ex = list.find((i) => (i.key ?? i.productId) === key);
      if (ex) return list.map((i) => ((i.key ?? i.productId) === key ? { ...i, quantity: Math.min(max, i.quantity + quantity) } : i));
      return [...list, {
        key, productId: p.id, variantId: variant?.id || null, variantTitle: variant ? variant.values.join(' / ') : '',
        swatch: variantSwatch(p, variant),
        slug: p.slug, title: p.title, price: variant ? variant.price : p.price,
        image: variant?.image || p.images?.[0] || '', quantity: Math.min(max, quantity), max,
      }];
    });
    setOpen(true);
  }, []);
  const update = useCallback((key, quantity) => setItems((l) => l.map((i) => ((i.key ?? i.productId) === key ? { ...i, quantity: Math.max(1, Math.min(i.max ?? 99, quantity)) } : i))), []);
  const remove = useCallback((key) => setItems((l) => l.filter((i) => (i.key ?? i.productId) !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({
    items, open, setOpen, add, update, remove, clear,
    count: items.reduce((a, i) => a + i.quantity, 0),
    subtotal: items.reduce((a, i) => a + i.price * i.quantity, 0),
  }), [items, open, add, update, remove, clear]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
export const useCart = () => useContext(CartCtx);
