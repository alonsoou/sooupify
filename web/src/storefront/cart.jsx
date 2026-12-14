import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartCtx = createContext(null);
const key = (slug) => `sooupify_cart_${slug}`;

export function CartProvider({ slug, children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key(slug))) || []; } catch { return []; }
  });
  const [open, setOpen] = useState(false);
  useEffect(() => { localStorage.setItem(key(slug), JSON.stringify(items)); }, [slug, items]);

  const add = useCallback((p, quantity = 1) => {
    setItems((list) => {
      const max = p.trackStock ? p.stock : 99;
      const ex = list.find((i) => i.productId === p.id);
      if (ex) return list.map((i) => (i.productId === p.id ? { ...i, quantity: Math.min(max, i.quantity + quantity) } : i));
      return [...list, { productId: p.id, slug: p.slug, title: p.title, price: p.price, image: p.images?.[0] || '', quantity: Math.min(max, quantity), max }];
    });
    setOpen(true);
  }, []);
  const update = useCallback((id, quantity) => setItems((l) => l.map((i) => (i.productId === id ? { ...i, quantity: Math.max(1, Math.min(i.max ?? 99, quantity)) } : i))), []);
  const remove = useCallback((id) => setItems((l) => l.filter((i) => i.productId !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({
    items, open, setOpen, add, update, remove, clear,
    count: items.reduce((a, i) => a + i.quantity, 0),
    subtotal: items.reduce((a, i) => a + i.price * i.quantity, 0),
  }), [items, open, add, update, remove, clear]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
export const useCart = () => useContext(CartCtx);
