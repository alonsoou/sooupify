import { Router } from 'express';
import { db, orderOut, pageOut, productOut, storeOut, tx } from '../db.js';
import { THEMES, templatePages, templateProducts } from '../templates.js';
import { bad, int, notFound, requireAuth, requireStore, str, uid, uniqueSlug, wrap } from '../util.js';
import { VariantError, normalizeOptions, normalizeVariants, summarize } from '../variants.js';

const r = Router();
r.use(requireAuth);

const CURRENCIES = ['EUR', 'USD', 'MXN', 'COP', 'ARS', 'CLP', 'PEN', 'GBP'];
const ORDER_STATUSES = ['pending', 'paid', 'fulfilled', 'cancelled', 'refunded'];
const DEFAULT_SETTINGS = {
  shippingRate: 495, freeShippingOver: 5000, contactEmail: '', footerText: '',
  social: { instagram: '', tiktok: '', x: '' },
};

function safeJson(v, maxBytes, label) {
  const s = JSON.stringify(v ?? {});
  if (s.length > maxBytes) throw bad(`${label} demasiado grande`);
  return s;
}

// ---------- Stores ----------
r.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT s.*, (SELECT COUNT(*) FROM products p WHERE p.store_id = s.id) AS product_count,
           (SELECT COUNT(*) FROM orders o WHERE o.store_id = s.id) AS order_count
    FROM stores s WHERE owner_id = ? ORDER BY created_at DESC`).all(req.user.id);
  res.json({ stores: rows.map((s) => ({ ...storeOut(s), productCount: s.product_count, orderCount: s.order_count })) });
});

r.post('/', wrap((req, res) => {
  const name = str(req.body.name, 80);
  if (!name) throw bad('El nombre de la tienda es obligatorio');
  const template = THEMES[req.body.template] ? req.body.template : 'relojes';
  const currency = CURRENCIES.includes(req.body.currency) ? req.body.currency : 'EUR';
  const id = uid();
  const slug = uniqueSlug('stores', req.body.slug || name);

  tx(() => {
    db.prepare('INSERT INTO stores (id, owner_id, name, slug, currency, theme, settings, description) VALUES (?,?,?,?,?,?,?,?)')
      .run(id, req.user.id, name, slug, currency, JSON.stringify(THEMES[template]),
        JSON.stringify({ ...DEFAULT_SETTINGS, contactEmail: req.user.email }), `Tienda online de ${name}`);
    const insP = db.prepare('INSERT INTO pages (id, store_id, title, slug, blocks, is_home, in_nav, position) VALUES (?,?,?,?,?,?,?,?)');
    for (const p of templatePages(template, name)) {
      insP.run(uid(), id, p.title, p.slug, JSON.stringify(p.blocks), p.isHome ? 1 : 0, p.inNav ? 1 : 0, p.position);
    }
    if (req.body.sampleProducts !== false) {
      const insProd = db.prepare('INSERT INTO products (id, store_id, title, slug, description, price, compare_at_price, images, stock, category, options, variants) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
      for (const p of templateProducts(template)) {
        insProd.run(uid(), id, p.title, uniqueSlug('products', p.title, id), p.description, p.price, p.compareAtPrice ?? null,
          JSON.stringify(p.images), p.stock, p.category, JSON.stringify(p.options || []), JSON.stringify(p.variants || []));
      }
    }
  });
  res.status(201).json({ store: storeOut(db.prepare('SELECT * FROM stores WHERE id = ?').get(id)) });
}));

r.get('/:storeId', requireStore, (req, res) => res.json({ store: storeOut(req.store) }));

r.put('/:storeId', requireStore, wrap((req, res) => {
  const s = req.store;
  const b = req.body;
  const name = b.name !== undefined ? str(b.name, 80) : s.name;
  if (!name) throw bad('El nombre no puede estar vacío');
  const slug = b.slug !== undefined && b.slug !== s.slug ? uniqueSlug('stores', b.slug, null, s.id) : s.slug;
  const currency = CURRENCIES.includes(b.currency) ? b.currency : s.currency;
  db.prepare('UPDATE stores SET name=?, slug=?, description=?, currency=?, logo=?, theme=?, settings=? WHERE id=?').run(
    name, slug,
    b.description !== undefined ? str(b.description, 500) : s.description,
    currency,
    b.logo !== undefined ? str(b.logo, 500) : s.logo,
    b.theme !== undefined ? safeJson(b.theme, 20_000, 'Tema') : s.theme,
    b.settings !== undefined ? safeJson(b.settings, 20_000, 'Ajustes') : s.settings,
    s.id,
  );
  res.json({ store: storeOut(db.prepare('SELECT * FROM stores WHERE id = ?').get(s.id)) });
}));

r.delete('/:storeId', requireStore, (req, res) => {
  db.prepare('DELETE FROM stores WHERE id = ?').run(req.store.id);
  res.status(204).end();
});

// ---------- Stats ----------
r.get('/:storeId/stats', requireStore, (req, res) => {
  const id = req.store.id;
  const valid = "status NOT IN ('cancelled','refunded')";
  const totals = db.prepare(`SELECT COUNT(*) AS orders, COALESCE(SUM(total),0) AS revenue FROM orders WHERE store_id = ? AND ${valid}`).get(id);
  const products = db.prepare('SELECT COUNT(*) AS n FROM products WHERE store_id = ?').get(id).n;
  const lowStock = db.prepare('SELECT COUNT(*) AS n FROM products WHERE store_id = ? AND track_stock = 1 AND stock <= 5').get(id).n;
  const byDay = db.prepare(`
    SELECT date(created_at) AS day, SUM(total) AS revenue, COUNT(*) AS orders
    FROM orders WHERE store_id = ? AND ${valid} AND created_at >= datetime('now', '-13 days', 'start of day')
    GROUP BY day ORDER BY day`).all(id);
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    const row = byDay.find((x) => x.day === d);
    days.push({ day: d, revenue: row?.revenue || 0, orders: row?.orders || 0 });
  }
  const recent = db.prepare('SELECT * FROM orders WHERE store_id = ? ORDER BY created_at DESC, number DESC LIMIT 5').all(id).map(orderOut);
  const top = db.prepare(`
    SELECT json_extract(j.value, '$.title') AS title, SUM(json_extract(j.value, '$.quantity')) AS qty
    FROM orders o, json_each(o.items) j WHERE o.store_id = ? AND o.${valid}
    GROUP BY title ORDER BY qty DESC LIMIT 5`).all(id);
  res.json({
    revenue: totals.revenue, orders: totals.orders, products, lowStock,
    avgOrder: totals.orders ? Math.round(totals.revenue / totals.orders) : 0,
    days, recent, top,
  });
});

// ---------- Products ----------
function readProduct(b, existing = {}) {
  const title = b.title !== undefined ? str(b.title, 150) : existing.title;
  if (!title) throw bad('El título es obligatorio');
  const images = Array.isArray(b.images) ? b.images.map((x) => str(x, 500)).filter(Boolean).slice(0, 12) : null;
  const p = {
    title,
    description: b.description !== undefined ? str(b.description, 5000) : existing.description ?? '',
    price: b.price !== undefined ? int(b.price, { min: 0, max: 1e9 }) : existing.price ?? 0,
    compareAtPrice: b.compareAtPrice !== undefined
      ? (b.compareAtPrice === null || b.compareAtPrice === '' ? null : int(b.compareAtPrice, { min: 0, max: 1e9 }))
      : existing.compare_at_price ?? null,
    images: images ? JSON.stringify(images) : existing.images ?? '[]',
    stock: b.stock !== undefined ? int(b.stock, { min: 0, max: 1e7 }) : existing.stock ?? 0,
    trackStock: b.trackStock !== undefined ? (b.trackStock ? 1 : 0) : existing.track_stock ?? 1,
    sku: b.sku !== undefined ? str(b.sku, 64) : existing.sku ?? '',
    category: b.category !== undefined ? str(b.category, 64) : existing.category ?? '',
    status: ['active', 'draft'].includes(b.status) ? b.status : existing.status ?? 'active',
    options: existing.options ?? '[]',
    variants: existing.variants ?? '[]',
  };
  // Options & variants: when present, product price/stock are derived from them.
  if (b.options !== undefined || b.variants !== undefined) {
    try {
      const options = normalizeOptions(b.options !== undefined ? b.options : JSON.parse(p.options));
      const variants = normalizeVariants(b.variants !== undefined ? b.variants : JSON.parse(p.variants), options,
        { price: p.price, compareAtPrice: p.compareAtPrice, stock: p.stock }, () => uid().slice(0, 8));
      p.options = JSON.stringify(options);
      p.variants = JSON.stringify(variants);
    } catch (e) {
      if (e instanceof VariantError) throw bad(e.message);
      throw e;
    }
  }
  const sum = summarize(JSON.parse(p.variants));
  if (sum) Object.assign(p, { price: sum.price, compareAtPrice: sum.compareAtPrice, stock: sum.stock });
  return p;
}

r.get('/:storeId/products', requireStore, (req, res) => {
  const q = `%${str(req.query.q, 100)}%`;
  const rows = db.prepare('SELECT * FROM products WHERE store_id = ? AND (title LIKE ? OR sku LIKE ?) ORDER BY created_at DESC, rowid DESC').all(req.store.id, q, q);
  res.json({ products: rows.map(productOut) });
});

r.post('/:storeId/products', requireStore, wrap((req, res) => {
  const p = readProduct(req.body);
  const id = uid();
  const slug = uniqueSlug('products', req.body.slug || p.title, req.store.id);
  db.prepare(`INSERT INTO products (id, store_id, title, slug, description, price, compare_at_price, images, stock, track_stock, sku, category, status, options, variants)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id, req.store.id, p.title, slug, p.description, p.price, p.compareAtPrice, p.images, p.stock, p.trackStock, p.sku, p.category, p.status, p.options, p.variants);
  res.status(201).json({ product: productOut(db.prepare('SELECT * FROM products WHERE id = ?').get(id)) });
}));

const getProduct = (req) => {
  const p = db.prepare('SELECT * FROM products WHERE id = ? AND store_id = ?').get(req.params.productId, req.store.id);
  if (!p) throw notFound('Producto no encontrado');
  return p;
};

r.get('/:storeId/products/:productId', requireStore, wrap((req, res) => res.json({ product: productOut(getProduct(req)) })));

r.put('/:storeId/products/:productId', requireStore, wrap((req, res) => {
  const ex = getProduct(req);
  const p = readProduct(req.body, ex);
  const slug = req.body.slug && req.body.slug !== ex.slug ? uniqueSlug('products', req.body.slug, req.store.id, ex.id) : ex.slug;
  db.prepare(`UPDATE products SET title=?, slug=?, description=?, price=?, compare_at_price=?, images=?, stock=?, track_stock=?, sku=?, category=?, status=?, options=?, variants=? WHERE id=?`)
    .run(p.title, slug, p.description, p.price, p.compareAtPrice, p.images, p.stock, p.trackStock, p.sku, p.category, p.status, p.options, p.variants, ex.id);
  res.json({ product: productOut(db.prepare('SELECT * FROM products WHERE id = ?').get(ex.id)) });
}));

r.delete('/:storeId/products/:productId', requireStore, wrap((req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(getProduct(req).id);
  res.status(204).end();
}));

// ---------- Pages ----------
r.get('/:storeId/pages', requireStore, (req, res) => {
  const rows = db.prepare('SELECT * FROM pages WHERE store_id = ? ORDER BY is_home DESC, position, title').all(req.store.id);
  res.json({ pages: rows.map((p) => pageOut(p, false)) });
});

r.post('/:storeId/pages', requireStore, wrap((req, res) => {
  const title = str(req.body.title, 100);
  if (!title) throw bad('El título es obligatorio');
  const id = uid();
  const slug = uniqueSlug('pages', req.body.slug || title, req.store.id);
  const pos = db.prepare('SELECT COALESCE(MAX(position),0)+1 AS n FROM pages WHERE store_id = ?').get(req.store.id).n;
  const blocks = Array.isArray(req.body.blocks) ? req.body.blocks : [];
  db.prepare('INSERT INTO pages (id, store_id, title, slug, blocks, position) VALUES (?,?,?,?,?,?)')
    .run(id, req.store.id, title, slug, safeJson(blocks, 1_000_000, 'Contenido'), pos);
  res.status(201).json({ page: pageOut(db.prepare('SELECT * FROM pages WHERE id = ?').get(id)) });
}));

const getPage = (req) => {
  const p = db.prepare('SELECT * FROM pages WHERE id = ? AND store_id = ?').get(req.params.pageId, req.store.id);
  if (!p) throw notFound('Página no encontrada');
  return p;
};

r.get('/:storeId/pages/:pageId', requireStore, wrap((req, res) => res.json({ page: pageOut(getPage(req)) })));

r.put('/:storeId/pages/:pageId', requireStore, wrap((req, res) => {
  const ex = getPage(req);
  const b = req.body;
  if (b.blocks !== undefined && !Array.isArray(b.blocks)) throw bad('Bloques no válidos');
  const title = b.title !== undefined ? str(b.title, 100) || ex.title : ex.title;
  const slug = b.slug && b.slug !== ex.slug ? uniqueSlug('pages', b.slug, req.store.id, ex.id) : ex.slug;
  tx(() => {
    if (b.isHome === true) db.prepare('UPDATE pages SET is_home = 0 WHERE store_id = ?').run(req.store.id);
    db.prepare(`UPDATE pages SET title=?, slug=?, blocks=?, published=?, in_nav=?, is_home=?, position=?, updated_at=datetime('now') WHERE id=?`).run(
      title, slug,
      b.blocks !== undefined ? safeJson(b.blocks, 1_000_000, 'Contenido') : ex.blocks,
      b.published !== undefined ? (b.published ? 1 : 0) : ex.published,
      b.inNav !== undefined ? (b.inNav ? 1 : 0) : ex.in_nav,
      b.isHome === true ? 1 : ex.is_home,
      b.position !== undefined ? int(b.position, { min: 0, max: 9999 }) : ex.position,
      ex.id,
    );
  });
  res.json({ page: pageOut(db.prepare('SELECT * FROM pages WHERE id = ?').get(ex.id)) });
}));

r.post('/:storeId/pages/:pageId/duplicate', requireStore, wrap((req, res) => {
  const ex = getPage(req);
  const id = uid();
  const title = `${ex.title} (copia)`;
  db.prepare('INSERT INTO pages (id, store_id, title, slug, blocks, published, in_nav, position) VALUES (?,?,?,?,?,0,0,?)')
    .run(id, req.store.id, title, uniqueSlug('pages', title, req.store.id), ex.blocks, ex.position + 1);
  res.status(201).json({ page: pageOut(db.prepare('SELECT * FROM pages WHERE id = ?').get(id)) });
}));

r.delete('/:storeId/pages/:pageId', requireStore, wrap((req, res) => {
  const p = getPage(req);
  if (p.is_home) throw bad('No puedes eliminar la página de inicio');
  db.prepare('DELETE FROM pages WHERE id = ?').run(p.id);
  res.status(204).end();
}));

// ---------- Orders ----------
r.get('/:storeId/orders', requireStore, (req, res) => {
  const status = ORDER_STATUSES.includes(req.query.status) ? req.query.status : null;
  const rows = status
    ? db.prepare('SELECT * FROM orders WHERE store_id = ? AND status = ? ORDER BY created_at DESC, number DESC').all(req.store.id, status)
    : db.prepare('SELECT * FROM orders WHERE store_id = ? ORDER BY created_at DESC, number DESC').all(req.store.id);
  res.json({ orders: rows.map(orderOut) });
});

r.get('/:storeId/orders/:orderId', requireStore, wrap((req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id = ? AND store_id = ?').get(req.params.orderId, req.store.id);
  if (!o) throw notFound('Pedido no encontrado');
  res.json({ order: orderOut(o) });
}));

r.patch('/:storeId/orders/:orderId', requireStore, wrap((req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id = ? AND store_id = ?').get(req.params.orderId, req.store.id);
  if (!o) throw notFound('Pedido no encontrado');
  if (!ORDER_STATUSES.includes(req.body.status)) throw bad('Estado no válido');
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(req.body.status, o.id);
  res.json({ order: orderOut(db.prepare('SELECT * FROM orders WHERE id = ?').get(o.id)) });
}));

export default r;
