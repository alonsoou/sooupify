import { Router } from 'express';
import { db, orderOut, pageOut, productOut, storeOut, tx } from '../db.js';
import { bad, int, isEmail, notFound, str, uid, wrap } from '../util.js';
import { summarize, variantTitle } from '../variants.js';

const r = Router();

function loadStore(req, _res, next) {
  const s = db.prepare('SELECT * FROM stores WHERE slug = ?').get(req.params.slug);
  if (!s) return next(notFound('Tienda no encontrada'));
  req.store = s;
  next();
}

r.get('/stores/:slug', loadStore, (req, res) => {
  const pages = db.prepare('SELECT * FROM pages WHERE store_id = ? AND published = 1 ORDER BY position, title').all(req.store.id);
  const categories = db.prepare("SELECT DISTINCT category FROM products WHERE store_id = ? AND status = 'active' AND category != '' ORDER BY category")
    .all(req.store.id).map((x) => x.category);
  res.json({ store: storeOut(req.store), pages: pages.map((p) => pageOut(p, false)), categories });
});

r.get('/stores/:slug/pages/:pageSlug', loadStore, wrap((req, res) => {
  const p = req.params.pageSlug === '__home'
    ? db.prepare('SELECT * FROM pages WHERE store_id = ? AND is_home = 1').get(req.store.id)
    : db.prepare('SELECT * FROM pages WHERE store_id = ? AND slug = ? AND published = 1').get(req.store.id, req.params.pageSlug);
  if (!p) throw notFound('Página no encontrada');
  res.json({ page: pageOut(p) });
}));

r.get('/stores/:slug/products', loadStore, (req, res) => {
  const cat = str(req.query.category, 64);
  const q = `%${str(req.query.q, 100)}%`;
  const rows = cat
    ? db.prepare("SELECT * FROM products WHERE store_id = ? AND status = 'active' AND category = ? AND title LIKE ? ORDER BY created_at DESC, rowid").all(req.store.id, cat, q)
    : db.prepare("SELECT * FROM products WHERE store_id = ? AND status = 'active' AND title LIKE ? ORDER BY created_at DESC, rowid").all(req.store.id, q);
  res.json({ products: rows.map(productOut).map(({ sku, ...p }) => p) });
});

r.get('/stores/:slug/products/:productSlug', loadStore, wrap((req, res) => {
  const p = db.prepare("SELECT * FROM products WHERE store_id = ? AND slug = ? AND status = 'active'").get(req.store.id, req.params.productSlug);
  if (!p) throw notFound('Producto no encontrado');
  const { sku, ...product } = productOut(p);
  res.json({ product });
}));

// Checkout: validates prices and stock server-side, then records the order.
// Payment is simulated; plug a real gateway (Stripe, Mercado Pago…) here.
r.post('/stores/:slug/checkout', loadStore, wrap((req, res) => {
  const c = req.body.customer || {};
  const customer = {
    email: str(c.email, 200).toLowerCase(), name: str(c.name, 120), address: str(c.address, 200),
    city: str(c.city, 100), zip: str(c.zip, 20), country: str(c.country, 80), phone: str(c.phone, 40),
  };
  if (!isEmail(customer.email)) throw bad('Email no válido');
  for (const k of ['name', 'address', 'city', 'zip', 'country']) if (!customer[k]) throw bad('Completa los datos de envío');

  const lines = Array.isArray(req.body.items) ? req.body.items.slice(0, 50) : [];
  if (!lines.length) throw bad('El carrito está vacío');

  const settings = JSON.parse(req.store.settings || '{}');
  const getP = db.prepare("SELECT * FROM products WHERE id = ? AND store_id = ? AND status = 'active'");

  const order = tx(() => {
    const items = [];
    let subtotal = 0;
    const save = db.prepare('UPDATE products SET stock = ?, variants = ? WHERE id = ?');
    for (const l of lines) {
      const p = getP.get(String(l.productId), req.store.id);
      if (!p) throw bad('Un producto del carrito ya no está disponible');
      const quantity = int(l.quantity, { min: 1, max: 99, def: 1 });
      const variants = JSON.parse(p.variants || '[]');
      let price = p.price; let image = JSON.parse(p.images)[0] || ''; let variant = null;
      if (variants.length) {
        variant = variants.find((v) => v.id === String(l.variantId || ''));
        if (!variant) throw bad(`Elige una opción válida de «${p.title}»`);
        if (p.track_stock && variant.stock < quantity) throw bad(`Stock insuficiente de «${p.title} · ${variantTitle(variant.values)}»`);
        if (p.track_stock) variant.stock -= quantity;
        price = variant.price; image = variant.image || image;
        // saved per line, so a later line of the same product reads the updated stock
        save.run(p.track_stock ? summarize(variants).stock : p.stock, JSON.stringify(variants), p.id);
      } else {
        if (p.track_stock && p.stock < quantity) throw bad(`Stock insuficiente de «${p.title}»`);
        if (p.track_stock) db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(quantity, p.id);
      }
      items.push({
        productId: p.id, title: p.title, price, quantity, image,
        ...(variant ? { variantId: variant.id, variantTitle: variantTitle(variant.values) } : {}),
      });
      subtotal += price * quantity;
    }
    const free = settings.freeShippingOver > 0 && subtotal >= settings.freeShippingOver;
    const shipping = free ? 0 : int(settings.shippingRate, { min: 0, def: 0 });
    const number = db.prepare('UPDATE stores SET order_seq = order_seq + 1 WHERE id = ? RETURNING order_seq').get(req.store.id).order_seq;
    const id = uid();
    db.prepare('INSERT INTO orders (id, store_id, number, customer, items, subtotal, shipping, total, status) VALUES (?,?,?,?,?,?,?,?,?)')
      .run(id, req.store.id, number, JSON.stringify(customer), JSON.stringify(items), subtotal, shipping, subtotal + shipping, 'paid');
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  });
  res.status(201).json({ order: orderOut(order) });
}));

export default r;
