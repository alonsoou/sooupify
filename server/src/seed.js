// Creates a demo account with a store and some sample orders.
//   email: demo@sooupify.app  ·  password: demo1234
import { db, tx } from './db.js';
import { THEMES, templatePages, templateProducts } from './templates.js';
import { hashPassword, uid, uniqueSlug } from './util.js';

const email = 'demo@sooupify.app';
if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
  console.log('La cuenta demo ya existe:', email, '/ demo1234');
  process.exit(0);
}

tx(() => {
  const userId = uid();
  db.prepare('INSERT INTO users (id, email, name, password_hash) VALUES (?,?,?,?)').run(userId, email, 'Demo', hashPassword('demo1234'));
  const storeId = uid();
  const name = 'Casa Nórdica';
  db.prepare('INSERT INTO stores (id, owner_id, name, slug, theme, settings, description) VALUES (?,?,?,?,?,?,?)').run(
    storeId, userId, name, uniqueSlug('stores', 'casa-nordica'), JSON.stringify(THEMES.minimal),
    JSON.stringify({ shippingRate: 495, freeShippingOver: 5000, contactEmail: email, footerText: '', social: { instagram: 'casanordica' } }),
    'Objetos de diseño para el hogar',
  );
  for (const p of templatePages('minimal', name)) {
    db.prepare('INSERT INTO pages (id, store_id, title, slug, blocks, is_home, in_nav, position) VALUES (?,?,?,?,?,?,?,?)')
      .run(uid(), storeId, p.title, p.slug, JSON.stringify(p.blocks), p.isHome ? 1 : 0, p.inNav ? 1 : 0, p.position);
  }
  const products = templateProducts('minimal').map((p) => {
    const id = uid();
    db.prepare('INSERT INTO products (id, store_id, title, slug, description, price, compare_at_price, images, stock, category) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .run(id, storeId, p.title, uniqueSlug('products', p.title, storeId), p.description, p.price, p.compareAtPrice, JSON.stringify(p.images), p.stock, p.category);
    return { ...p, id };
  });
  const names = ['Lucía Martín', 'Javier Ruiz', 'Ana Pérez', 'Marta Gil', 'Pablo Soto', 'Elena Vidal', 'Diego Lara'];
  const statuses = ['paid', 'paid', 'fulfilled', 'fulfilled', 'fulfilled', 'pending', 'cancelled'];
  for (let i = 0; i < 18; i++) {
    const picks = products.filter((_, j) => (i + j) % 3 === 0).slice(0, 1 + (i % 3));
    const items = picks.map((p) => ({ productId: p.id, title: p.title, price: p.price, quantity: 1 + (i % 2), image: p.images[0] }));
    const subtotal = items.reduce((a, x) => a + x.price * x.quantity, 0);
    const shipping = subtotal >= 5000 ? 0 : 495;
    const n = names[i % names.length];
    const daysAgo = Math.floor((i * 13) / 18);
    db.prepare(`INSERT INTO orders (id, store_id, number, customer, items, subtotal, shipping, total, status, created_at)
      VALUES (?,?,?,?,?,?,?,?,?, datetime('now', ?))`).run(
      uid(), storeId, 1001 + i,
      JSON.stringify({ name: n, email: `${n.split(' ')[0].toLowerCase()}@ejemplo.com`, address: 'Calle Mayor 12', city: 'Madrid', zip: '28013', country: 'España' }),
      JSON.stringify(items), subtotal, shipping, subtotal + shipping, statuses[i % statuses.length], `-${daysAgo} days`,
    );
  }
  db.prepare('UPDATE stores SET order_seq = 1018 WHERE id = ?').run(storeId);
});

console.log('Cuenta demo creada →', email, '/ demo1234');
