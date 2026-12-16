// Creates a demo account with two stores (watches + home goods) and sample orders.
//   email: demo@sooupify.app  ·  password: demo1234
import { db, tx } from './db.js';
import { DEFAULT_CURRENCY, DEFAULT_SETTINGS, SAMPLE_CUSTOMERS, THEMES, templatePages, templateProducts } from './templates.js';
import { hashPassword, uid, uniqueSlug } from './util.js';
import { variantTitle } from './variants.js';

const email = 'demo@sooupify.app';
if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
  console.log('La cuenta demo ya existe:', email, '/ demo1234');
  process.exit(0);
}

const STATUSES = ['paid', 'paid', 'fulfilled', 'fulfilled', 'fulfilled', 'pending', 'cancelled'];

function createStore(userId, { name, slug, template, description, instagram }) {
  const storeId = uid();
  db.prepare('INSERT INTO stores (id, owner_id, name, slug, currency, theme, settings, description) VALUES (?,?,?,?,?,?,?,?)').run(
    storeId, userId, name, uniqueSlug('stores', slug), DEFAULT_CURRENCY, JSON.stringify(THEMES[template]),
    JSON.stringify({ ...DEFAULT_SETTINGS, contactEmail: email, social: { ...DEFAULT_SETTINGS.social, instagram } }), description,
  );
  for (const p of templatePages(template, name)) {
    db.prepare('INSERT INTO pages (id, store_id, title, slug, blocks, is_home, in_nav, position) VALUES (?,?,?,?,?,?,?,?)')
      .run(uid(), storeId, p.title, p.slug, JSON.stringify(p.blocks), p.isHome ? 1 : 0, p.inNav ? 1 : 0, p.position);
  }
  const products = templateProducts(template).map((p, i) => {
    const id = uid();
    db.prepare(`INSERT INTO products (id, store_id, title, slug, description, price, compare_at_price, images, stock, category, options, variants, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?, datetime('now', ?))`).run(
      id, storeId, p.title, uniqueSlug('products', p.title, storeId), p.description, p.price, p.compareAtPrice ?? null,
      JSON.stringify(p.images), p.stock, p.category, JSON.stringify(p.options || []), JSON.stringify(p.variants || []), `-${i} seconds`,
    );
    return { ...p, id };
  });
  // sample orders over the last two weeks
  for (let i = 0; i < 18; i++) {
    const picks = products.filter((_, j) => (i + j) % 3 === 0).slice(0, 1 + (i % 3));
    const items = picks.map((p, j) => {
      const v = p.variants?.length ? p.variants[(i + j * 5) % p.variants.length] : null;
      return {
        productId: p.id, title: p.title, price: v ? v.price : p.price, quantity: 1 + (i % 2), image: v?.image || p.images[0],
        ...(v ? { variantId: v.id, variantTitle: variantTitle(v.values) } : {}),
      };
    });
    const subtotal = items.reduce((a, x) => a + x.price * x.quantity, 0);
    const shipping = subtotal >= DEFAULT_SETTINGS.freeShippingOver ? 0 : DEFAULT_SETTINGS.shippingRate;
    const [n, address, city, zip] = SAMPLE_CUSTOMERS[i % SAMPLE_CUSTOMERS.length];
    db.prepare(`INSERT INTO orders (id, store_id, number, customer, items, subtotal, shipping, total, status, created_at)
      VALUES (?,?,?,?,?,?,?,?,?, datetime('now', ?))`).run(
      uid(), storeId, 1001 + i,
      JSON.stringify({ name: n, email: `${n.split(' ')[0].toLowerCase()}@ejemplo.com`, address, city, zip, country: 'México' }),
      JSON.stringify(items), subtotal, shipping, subtotal + shipping, STATUSES[i % STATUSES.length], `-${Math.floor((i * 13) / 18)} days`,
    );
  }
  db.prepare('UPDATE stores SET order_seq = 1018 WHERE id = ?').run(storeId);
}

tx(() => {
  const userId = uid();
  db.prepare('INSERT INTO users (id, email, name, password_hash) VALUES (?,?,?,?)').run(userId, email, 'Demo', hashPassword('demo1234'));
  // created in this order so the watch store is listed first
  createStore(userId, { name: 'Casa Nórdica', slug: 'casa-nordica', template: 'minimal', description: 'Objetos de diseño para el hogar', instagram: 'casanordica' });
  db.prepare("UPDATE stores SET created_at = datetime('now', '-1 day') WHERE slug = 'casa-nordica'").run();
  createStore(userId, { name: 'Tempo Relojes', slug: 'tempo', template: 'relojes', description: 'Relojes en tu tamaño, tu color y tu correa', instagram: 'tempo.relojes' });
});

console.log('Cuenta demo creada →', email, '/ demo1234 (tiendas: /s/tempo y /s/casa-nordica)');
