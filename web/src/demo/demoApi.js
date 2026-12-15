// Demo mode: the whole backend running in the browser, persisted in localStorage.
// Mirrors the REST API in server/src/routes so the UI works unchanged on static
// hosting such as GitHub Pages. Data lives only in each visitor's browser.
import { ApiError } from '../lib/api.js';
import { THEMES, templatePages, templateProducts } from '../../../server/src/templates.js';
import { fixAssets } from './assets.js';
import { VariantError, normalizeOptions, normalizeVariants, summarize, variantTitle } from '../../../server/src/variants.js';

const KEY = 'sooupify_demo_db_v2';
const uid = () => crypto.randomUUID();
const now = (offsetDays = 0) => new Date(Date.now() + offsetDays * 864e5).toISOString().slice(0, 19).replace('T', ' ');
const clone = (v) => structuredClone(v);
const fail = (status, msg) => { throw new ApiError(status, msg); };
const bad = (msg) => fail(400, msg);

/* ---------- storage ---------- */
let db;
function load() {
  if (db) return db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
  if (!db) { db = { users: [], sessions: {}, stores: [], products: [], pages: [], orders: [] }; seed(); }
  return db;
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {
    bad('El almacenamiento del navegador está lleno. Usa imágenes más pequeñas o borra datos de la demo.');
  }
}

async function hash(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`sooupify:${pw}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ---------- helpers ---------- */
const RESERVED = new Set(['api', 'app', 'admin', 'login', 'register', 'uploads', 'www', 's']);
function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';
}
function uniqueSlug(list, base, excludeId = null) {
  const root = slugify(base);
  let slug = root; let i = 1;
  while (RESERVED.has(slug) || list.some((x) => x.slug === slug && x.id !== excludeId)) slug = `${root}-${++i}`;
  return slug;
}
const str = (v, max = 500) => (v == null ? '' : String(v).trim().slice(0, max));
const int = (v, min = 0, max = 1e9, def = 0) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const strip = ({ ownerId, storeId, passwordHash, orderSeq, ...rest }) => (
  Array.isArray(rest.variants) ? { ...rest, priceVaries: rest.variants.some((v) => v.price !== rest.variants[0].price) } : rest
);

const DEFAULT_SETTINGS = { shippingRate: 495, freeShippingOver: 5000, contactEmail: '', footerText: '', social: { instagram: '', tiktok: '', x: '' } };

function createStore(user, { name, template = 'relojes', currency = 'EUR', sampleProducts = true, slug }) {
  const tpl = THEMES[template] ? template : 'relojes';
  const store = {
    id: uid(), ownerId: user.id, name, slug: uniqueSlug(db.stores, slug || name), description: `Tienda online de ${name}`,
    currency, logo: '', theme: clone(THEMES[tpl]), settings: { ...clone(DEFAULT_SETTINGS), contactEmail: user.email },
    orderSeq: 1000, createdAt: now(),
  };
  db.stores.push(store);
  for (const p of templatePages(tpl, name)) {
    db.pages.push({ id: uid(), storeId: store.id, title: p.title, slug: p.slug, blocks: fixAssets(p.blocks), isHome: p.isHome, published: true, inNav: p.inNav, position: p.position, updatedAt: now() });
  }
  if (sampleProducts) {
    templateProducts(tpl).forEach((p, i) => {
      db.products.push({
        id: uid(), storeId: store.id, title: p.title, slug: uniqueSlug(db.products.filter((x) => x.storeId === store.id), p.title),
        description: p.description, price: p.price, compareAtPrice: p.compareAtPrice ?? null, images: fixAssets(p.images),
        options: p.options || [], variants: fixAssets(p.variants || []),
        stock: p.stock, trackStock: true, sku: '', category: p.category, status: 'active', createdAt: now(-i / 100000),
      });
    });
  }
  return store;
}

function seedOrders(store) {
  const products = db.products.filter((p) => p.storeId === store.id);
  const names = ['Lucía Martín', 'Javier Ruiz', 'Ana Pérez', 'Marta Gil', 'Pablo Soto', 'Elena Vidal', 'Diego Lara'];
  const statuses = ['paid', 'paid', 'fulfilled', 'fulfilled', 'fulfilled', 'pending', 'cancelled'];
  for (let i = 0; i < 18; i++) {
    const picks = products.filter((_, j) => (i + j) % 3 === 0).slice(0, 1 + (i % 3));
    const items = picks.map((p, j) => {
      const v = p.variants.length ? p.variants[(i + j * 5) % p.variants.length] : null;
      return {
        productId: p.id, title: p.title, price: v ? v.price : p.price, quantity: 1 + (i % 2), image: v?.image || p.images[0],
        ...(v ? { variantId: v.id, variantTitle: variantTitle(v.values) } : {}),
      };
    });
    const subtotal = items.reduce((a, x) => a + x.price * x.quantity, 0);
    const shipping = subtotal >= 5000 ? 0 : 495;
    const n = names[i % names.length];
    db.orders.push({
      id: uid(), storeId: store.id, number: 1001 + i,
      customer: { name: n, email: `${n.split(' ')[0].toLowerCase()}@ejemplo.com`, address: 'Calle Mayor 12', city: 'Madrid', zip: '28013', country: 'España', phone: '' },
      items, subtotal, shipping, total: subtotal + shipping, status: statuses[i % statuses.length], createdAt: now(-Math.floor((i * 13) / 18)),
    });
  }
  store.orderSeq = 1018;
}

function seed() {
  const user = { id: uid(), email: 'demo@sooupify.app', name: 'Demo', passwordHash: 'd5e5b4b1-seed' };
  db.users.push(user);
  const home = createStore(user, { name: 'Casa Nórdica', slug: 'casa-nordica', template: 'minimal' });
  home.description = 'Objetos de diseño para el hogar';
  home.settings.social.instagram = 'casanordica';
  home.createdAt = now(-1);
  seedOrders(home);
  const watches = createStore(user, { name: 'Tempo Relojes', slug: 'tempo', template: 'relojes' });
  watches.description = 'Relojes en tu tamaño, tu color y tu correa';
  watches.settings.social.instagram = 'tempo.relojes';
  seedOrders(watches);
  persist();
}

/* ---------- auth ---------- */
function currentUser(required = true) {
  const token = localStorage.getItem('sooupify_token');
  const user = token && db.users.find((u) => u.id === db.sessions[token]);
  if (!user && required) fail(401, 'No autenticado');
  return user;
}
function session(user) {
  const token = uid();
  db.sessions[token] = user.id;
  persist();
  return { token, user: { id: user.id, email: user.email, name: user.name } };
}
function ownStore(user, id) {
  const s = db.stores.find((x) => x.id === id && x.ownerId === user.id);
  if (!s) fail(404, 'Tienda no encontrada');
  return s;
}

/* ---------- router ---------- */
const routes = [];
const on = (method, pattern, fn) => routes.push({ method, re: new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`), fn });

// auth
on('POST', '/auth/register', async ({ body }) => {
  const email = str(body.email, 200).toLowerCase(); const name = str(body.name, 100); const password = String(body.password || '');
  if (!name) bad('Indica tu nombre');
  if (!isEmail(email)) bad('Email no válido');
  if (password.length < 8) bad('La contraseña debe tener al menos 8 caracteres');
  if (db.users.some((u) => u.email === email)) bad('Ya existe una cuenta con ese email');
  const user = { id: uid(), email, name, passwordHash: await hash(password) };
  db.users.push(user);
  return session(user);
});
on('POST', '/auth/login', async ({ body }) => {
  const email = str(body.email, 200).toLowerCase();
  const u = db.users.find((x) => x.email === email);
  const ok = u && (u.email === 'demo@sooupify.app' ? body.password === 'demo1234' : u.passwordHash === await hash(String(body.password || '')));
  if (!ok) fail(401, 'Email o contraseña incorrectos');
  return session(u);
});
on('GET', '/auth/me', () => { const u = currentUser(); return { user: { id: u.id, email: u.email, name: u.name } }; });

// uploads: kept inline as (downscaled) data URLs
on('POST', '/uploads', async ({ body }) => {
  currentUser();
  const m = /^data:(image\/(png|jpeg|webp|gif|avif));base64,/.exec(String(body.dataUrl || ''));
  if (!m) bad('Formato no soportado (PNG, JPG, WEBP, GIF, AVIF)');
  return { url: await shrink(body.dataUrl, m[1]) };
});
function shrink(dataUrl, mime) {
  if (mime === 'image/gif') return Promise.resolve(dataUrl);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL(mime === 'image/png' ? 'image/png' : 'image/jpeg', 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

// stores
on('GET', '/stores', () => {
  const u = currentUser();
  const stores = db.stores.filter((s) => s.ownerId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((s) => ({
    ...strip(s), productCount: db.products.filter((p) => p.storeId === s.id).length, orderCount: db.orders.filter((o) => o.storeId === s.id).length,
  }));
  return { stores };
});
on('POST', '/stores', ({ body }) => {
  const u = currentUser();
  const name = str(body.name, 80);
  if (!name) bad('El nombre de la tienda es obligatorio');
  const s = createStore(u, { name, template: body.template, currency: body.currency || 'EUR', sampleProducts: body.sampleProducts !== false });
  persist();
  return { store: strip(s) };
});
on('GET', '/stores/:sid', ({ p }) => ({ store: strip(ownStore(currentUser(), p.sid)) }));
on('PUT', '/stores/:sid', ({ p, body: b }) => {
  const s = ownStore(currentUser(), p.sid);
  if (b.name !== undefined) { if (!str(b.name)) bad('El nombre no puede estar vacío'); s.name = str(b.name, 80); }
  if (b.slug !== undefined && b.slug !== s.slug) s.slug = uniqueSlug(db.stores, b.slug, s.id);
  if (b.description !== undefined) s.description = str(b.description, 500);
  if (b.currency) s.currency = b.currency;
  if (b.logo !== undefined) s.logo = str(b.logo, 3_000_000);
  if (b.theme !== undefined) s.theme = clone(b.theme);
  if (b.settings !== undefined) s.settings = clone(b.settings);
  persist();
  return { store: strip(s) };
});
on('DELETE', '/stores/:sid', ({ p }) => {
  const s = ownStore(currentUser(), p.sid);
  for (const k of ['products', 'pages', 'orders']) db[k] = db[k].filter((x) => x.storeId !== s.id);
  db.stores = db.stores.filter((x) => x.id !== s.id);
  persist();
  return null;
});

// stats
on('GET', '/stores/:sid/stats', ({ p }) => {
  const s = ownStore(currentUser(), p.sid);
  const orders = db.orders.filter((o) => o.storeId === s.id);
  const valid = orders.filter((o) => !['cancelled', 'refunded'].includes(o.status));
  const revenue = valid.reduce((a, o) => a + o.total, 0);
  const products = db.products.filter((x) => x.storeId === s.id);
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    const list = valid.filter((o) => o.createdAt.slice(0, 10) === d);
    days.push({ day: d, revenue: list.reduce((a, o) => a + o.total, 0), orders: list.length });
  }
  const qty = {};
  for (const o of valid) for (const it of o.items) qty[it.title] = (qty[it.title] || 0) + it.quantity;
  return {
    revenue, orders: valid.length, products: products.length,
    lowStock: products.filter((x) => x.trackStock && x.stock <= 5).length,
    avgOrder: valid.length ? Math.round(revenue / valid.length) : 0, days,
    recent: sortOrders(orders).slice(0, 5).map(strip),
    top: Object.entries(qty).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([title, n]) => ({ title, qty: n })),
  };
});
const sortOrders = (l) => [...l].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.number - a.number);

// products
function readProduct(b, ex = {}) {
  const title = b.title !== undefined ? str(b.title, 150) : ex.title;
  if (!title) bad('El título es obligatorio');
  const p = {
    title,
    description: b.description !== undefined ? str(b.description, 5000) : ex.description ?? '',
    price: b.price !== undefined ? int(b.price) : ex.price ?? 0,
    compareAtPrice: b.compareAtPrice !== undefined ? (b.compareAtPrice === null || b.compareAtPrice === '' ? null : int(b.compareAtPrice)) : ex.compareAtPrice ?? null,
    images: Array.isArray(b.images) ? b.images.map((x) => str(x, 3_000_000)).filter(Boolean).slice(0, 12) : ex.images ?? [],
    stock: b.stock !== undefined ? int(b.stock, 0, 1e7) : ex.stock ?? 0,
    trackStock: b.trackStock !== undefined ? !!b.trackStock : ex.trackStock ?? true,
    sku: b.sku !== undefined ? str(b.sku, 64) : ex.sku ?? '',
    category: b.category !== undefined ? str(b.category, 64) : ex.category ?? '',
    status: ['active', 'draft'].includes(b.status) ? b.status : ex.status ?? 'active',
    options: ex.options ?? [],
    variants: ex.variants ?? [],
  };
  if (b.options !== undefined || b.variants !== undefined) {
    try {
      p.options = normalizeOptions(b.options !== undefined ? b.options : p.options);
      p.variants = normalizeVariants(b.variants !== undefined ? b.variants : p.variants, p.options,
        { price: p.price, compareAtPrice: p.compareAtPrice, stock: p.stock }, () => uid().slice(0, 8));
    } catch (e) {
      if (e instanceof VariantError) bad(e.message);
      throw e;
    }
  }
  const sum = summarize(p.variants);
  if (sum) Object.assign(p, { price: sum.price, compareAtPrice: sum.compareAtPrice, stock: sum.stock });
  return p;
}
const storeProducts = (sid) => db.products.filter((x) => x.storeId === sid);
const getProduct = (sid, id) => db.products.find((x) => x.id === id && x.storeId === sid) || fail(404, 'Producto no encontrado');

on('GET', '/stores/:sid/products', ({ p, q }) => {
  const s = ownStore(currentUser(), p.sid);
  const term = (q.get('q') || '').toLowerCase();
  const list = storeProducts(s.id).filter((x) => x.title.toLowerCase().includes(term) || x.sku.toLowerCase().includes(term))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { products: list.map(strip) };
});
on('POST', '/stores/:sid/products', ({ p, body }) => {
  const s = ownStore(currentUser(), p.sid);
  const prod = { id: uid(), storeId: s.id, ...readProduct(body), slug: uniqueSlug(storeProducts(s.id), body.slug || body.title), createdAt: now() };
  db.products.push(prod); persist();
  return { product: strip(prod) };
});
on('GET', '/stores/:sid/products/:pid', ({ p }) => ({ product: strip(getProduct(ownStore(currentUser(), p.sid).id, p.pid)) }));
on('PUT', '/stores/:sid/products/:pid', ({ p, body }) => {
  const s = ownStore(currentUser(), p.sid);
  const ex = getProduct(s.id, p.pid);
  Object.assign(ex, readProduct(body, ex));
  if (body.slug && body.slug !== ex.slug) ex.slug = uniqueSlug(storeProducts(s.id), body.slug, ex.id);
  persist();
  return { product: strip(ex) };
});
on('DELETE', '/stores/:sid/products/:pid', ({ p }) => {
  const s = ownStore(currentUser(), p.sid);
  const ex = getProduct(s.id, p.pid);
  db.products = db.products.filter((x) => x !== ex); persist();
  return null;
});

// pages
const storePages = (sid) => db.pages.filter((x) => x.storeId === sid);
const getPage = (sid, id) => db.pages.find((x) => x.id === id && x.storeId === sid) || fail(404, 'Página no encontrada');
const pageMeta = ({ blocks, ...rest }) => strip(rest);
const sortPages = (l) => [...l].sort((a, b) => b.isHome - a.isHome || a.position - b.position || a.title.localeCompare(b.title));

on('GET', '/stores/:sid/pages', ({ p }) => ({ pages: sortPages(storePages(ownStore(currentUser(), p.sid).id)).map(pageMeta) }));
on('POST', '/stores/:sid/pages', ({ p, body }) => {
  const s = ownStore(currentUser(), p.sid);
  const title = str(body.title, 100);
  if (!title) bad('El título es obligatorio');
  const list = storePages(s.id);
  const page = {
    id: uid(), storeId: s.id, title, slug: uniqueSlug(list, body.slug || title), blocks: fixAssets(Array.isArray(body.blocks) ? body.blocks : []),
    isHome: false, published: true, inNav: true, position: Math.max(0, ...list.map((x) => x.position)) + 1, updatedAt: now(),
  };
  db.pages.push(page); persist();
  return { page: strip(page) };
});
on('GET', '/stores/:sid/pages/:pgid', ({ p }) => ({ page: strip(getPage(ownStore(currentUser(), p.sid).id, p.pgid)) }));
on('PUT', '/stores/:sid/pages/:pgid', ({ p, body: b }) => {
  const s = ownStore(currentUser(), p.sid);
  const pg = getPage(s.id, p.pgid);
  if (b.blocks !== undefined) { if (!Array.isArray(b.blocks)) bad('Bloques no válidos'); pg.blocks = clone(b.blocks); }
  if (b.title !== undefined && str(b.title)) pg.title = str(b.title, 100);
  if (b.slug && b.slug !== pg.slug) pg.slug = uniqueSlug(storePages(s.id), b.slug, pg.id);
  if (b.published !== undefined) pg.published = !!b.published;
  if (b.inNav !== undefined) pg.inNav = !!b.inNav;
  if (b.position !== undefined) pg.position = int(b.position, 0, 9999);
  if (b.isHome === true) { storePages(s.id).forEach((x) => { x.isHome = false; }); pg.isHome = true; }
  pg.updatedAt = now(); persist();
  return { page: strip(pg) };
});
on('POST', '/stores/:sid/pages/:pgid/duplicate', ({ p }) => {
  const s = ownStore(currentUser(), p.sid);
  const ex = getPage(s.id, p.pgid);
  const title = `${ex.title} (copia)`;
  const page = { ...clone(ex), id: uid(), title, slug: uniqueSlug(storePages(s.id), title), isHome: false, published: false, inNav: false, position: ex.position + 1, updatedAt: now() };
  db.pages.push(page); persist();
  return { page: strip(page) };
});
on('DELETE', '/stores/:sid/pages/:pgid', ({ p }) => {
  const s = ownStore(currentUser(), p.sid);
  const pg = getPage(s.id, p.pgid);
  if (pg.isHome) bad('No puedes eliminar la página de inicio');
  db.pages = db.pages.filter((x) => x !== pg); persist();
  return null;
});

// orders
const STATUSES = ['pending', 'paid', 'fulfilled', 'cancelled', 'refunded'];
const getOrder = (sid, id) => db.orders.find((x) => x.id === id && x.storeId === sid) || fail(404, 'Pedido no encontrado');
on('GET', '/stores/:sid/orders', ({ p, q }) => {
  const s = ownStore(currentUser(), p.sid);
  const st = q.get('status');
  return { orders: sortOrders(db.orders.filter((o) => o.storeId === s.id && (!st || o.status === st))).map(strip) };
});
on('GET', '/stores/:sid/orders/:oid', ({ p }) => ({ order: strip(getOrder(ownStore(currentUser(), p.sid).id, p.oid)) }));
on('PATCH', '/stores/:sid/orders/:oid', ({ p, body }) => {
  const o = getOrder(ownStore(currentUser(), p.sid).id, p.oid);
  if (!STATUSES.includes(body.status)) bad('Estado no válido');
  o.status = body.status; persist();
  return { order: strip(o) };
});

// public storefront
const publicStore = (slug) => db.stores.find((s) => s.slug === slug) || fail(404, 'Tienda no encontrada');
const publicProduct = ({ sku, ...x }) => strip(x);
on('GET', '/public/stores/:slug', ({ p }) => {
  const s = publicStore(p.slug);
  const active = storeProducts(s.id).filter((x) => x.status === 'active');
  return {
    store: strip(s),
    pages: sortPages(storePages(s.id).filter((x) => x.published)).map(pageMeta),
    categories: [...new Set(active.map((x) => x.category).filter(Boolean))].sort(),
  };
});
on('GET', '/public/stores/:slug/pages/:pageSlug', ({ p }) => {
  const s = publicStore(p.slug);
  const pg = p.pageSlug === '__home'
    ? storePages(s.id).find((x) => x.isHome)
    : storePages(s.id).find((x) => x.slug === p.pageSlug && x.published);
  if (!pg) fail(404, 'Página no encontrada');
  return { page: strip(pg) };
});
on('GET', '/public/stores/:slug/products', ({ p, q }) => {
  const s = publicStore(p.slug);
  const cat = q.get('category'); const term = (q.get('q') || '').toLowerCase();
  const list = storeProducts(s.id).filter((x) => x.status === 'active' && (!cat || x.category === cat) && x.title.toLowerCase().includes(term))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { products: list.map(publicProduct) };
});
on('GET', '/public/stores/:slug/products/:ps', ({ p }) => {
  const s = publicStore(p.slug);
  const prod = storeProducts(s.id).find((x) => x.slug === p.ps && x.status === 'active');
  if (!prod) fail(404, 'Producto no encontrado');
  return { product: publicProduct(prod) };
});
on('POST', '/public/stores/:slug/checkout', ({ p, body }) => {
  const s = publicStore(p.slug);
  const c = body.customer || {};
  const customer = {
    email: str(c.email, 200).toLowerCase(), name: str(c.name, 120), address: str(c.address, 200),
    city: str(c.city, 100), zip: str(c.zip, 20), country: str(c.country, 80), phone: str(c.phone, 40),
  };
  if (!isEmail(customer.email)) bad('Email no válido');
  for (const k of ['name', 'address', 'city', 'zip', 'country']) if (!customer[k]) bad('Completa los datos de envío');
  const lines = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  if (!lines.length) bad('El carrito está vacío');
  const items = []; let subtotal = 0;
  const plan = lines.map((l) => {
    const prod = storeProducts(s.id).find((x) => x.id === String(l.productId) && x.status === 'active');
    if (!prod) bad('Un producto del carrito ya no está disponible');
    const quantity = int(l.quantity, 1, 99, 1);
    let variant = null;
    if (prod.variants?.length) {
      variant = prod.variants.find((v) => v.id === String(l.variantId || ''));
      if (!variant) bad(`Elige una opción válida de «${prod.title}»`);
    }
    return [prod, variant, quantity];
  });
  // validate stock for all lines (same variant may appear twice) before touching anything
  const need = new Map();
  for (const [prod, variant, quantity] of plan) {
    const k = variant ? variant.id : prod.id;
    need.set(k, (need.get(k) || 0) + quantity);
    const available = variant ? variant.stock : prod.stock;
    if (prod.trackStock && available < need.get(k)) bad(`Stock insuficiente de «${prod.title}${variant ? ` · ${variantTitle(variant.values)}` : ''}»`);
  }
  for (const [prod, variant, quantity] of plan) {
    if (prod.trackStock) {
      if (variant) { variant.stock -= quantity; prod.stock = summarize(prod.variants).stock; } else prod.stock -= quantity;
    }
    const price = variant ? variant.price : prod.price;
    items.push({
      productId: prod.id, title: prod.title, price, quantity, image: variant?.image || prod.images[0] || '',
      ...(variant ? { variantId: variant.id, variantTitle: variantTitle(variant.values) } : {}),
    });
    subtotal += price * quantity;
  }
  const st = s.settings || {};
  const shipping = st.freeShippingOver > 0 && subtotal >= st.freeShippingOver ? 0 : int(st.shippingRate);
  s.orderSeq += 1;
  const order = { id: uid(), storeId: s.id, number: s.orderSeq, customer, items, subtotal, shipping, total: subtotal + shipping, status: 'paid', createdAt: now() };
  db.orders.push(order); persist();
  return { order: strip(order) };
});

/* ---------- entry point ---------- */
export async function demoApi(path, { method = 'GET', body } = {}) {
  load();
  const [pathname, query = ''] = path.split('?');
  const q = new URLSearchParams(query);
  await new Promise((r) => setTimeout(r, 60)); // feel like a network call
  for (const r of routes) {
    if (r.method !== method) continue;
    const m = r.re.exec(pathname);
    if (m) {
      const p = Object.fromEntries(Object.entries(m.groups || {}).map(([k, v]) => [k, decodeURIComponent(v)]));
      const result = await r.fn({ p, q, body: body ?? {} });
      return result == null ? null : clone(result);
    }
  }
  fail(404, 'Ruta no encontrada');
}

export function resetDemo() { localStorage.removeItem(KEY); db = null; }
