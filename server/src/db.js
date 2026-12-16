import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const db = new DatabaseSync(path.join(DATA_DIR, 'sooupify.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS stores (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  currency TEXT NOT NULL DEFAULT 'MXN',
  logo TEXT NOT NULL DEFAULT '',
  theme TEXT NOT NULL DEFAULT '{}',
  settings TEXT NOT NULL DEFAULT '{}',
  order_seq INTEGER NOT NULL DEFAULT 1000,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL DEFAULT 0,
  compare_at_price INTEGER,
  images TEXT NOT NULL DEFAULT '[]',
  stock INTEGER NOT NULL DEFAULT 0,
  track_stock INTEGER NOT NULL DEFAULT 1,
  sku TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (store_id, slug)
);

CREATE TABLE IF NOT EXISTS pages (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  blocks TEXT NOT NULL DEFAULT '[]',
  is_home INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  in_nav INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (store_id, slug)
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  number INTEGER NOT NULL,
  customer TEXT NOT NULL,
  items TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  shipping INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'paid',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_store ON products(store_id);
CREATE INDEX IF NOT EXISTS idx_pages_store ON pages(store_id);
CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_id, created_at);
`);

// Migrations for databases created before product variants existed.
const productCols = db.prepare('PRAGMA table_info(products)').all().map((c) => c.name);
if (!productCols.includes('options')) db.exec("ALTER TABLE products ADD COLUMN options TEXT NOT NULL DEFAULT '[]'");
if (!productCols.includes('variants')) db.exec("ALTER TABLE products ADD COLUMN variants TEXT NOT NULL DEFAULT '[]'");

export function tx(fn) {
  db.exec('BEGIN');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

const json = (v, fallback) => {
  try { return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};

export function storeOut(s) {
  if (!s) return null;
  return {
    id: s.id, name: s.name, slug: s.slug, description: s.description,
    currency: s.currency, logo: s.logo,
    theme: json(s.theme, {}), settings: json(s.settings, {}),
    createdAt: s.created_at,
  };
}

export function productOut(p) {
  if (!p) return null;
  const variants = json(p.variants, []);
  return {
    id: p.id, title: p.title, slug: p.slug, description: p.description,
    price: p.price, compareAtPrice: p.compare_at_price, images: json(p.images, []),
    options: json(p.options, []), variants,
    priceVaries: variants.some((v) => v.price !== variants[0].price),
    stock: p.stock, trackStock: !!p.track_stock, sku: p.sku, category: p.category,
    status: p.status, createdAt: p.created_at,
  };
}

export function pageOut(p, withBlocks = true) {
  if (!p) return null;
  const o = {
    id: p.id, title: p.title, slug: p.slug, isHome: !!p.is_home,
    published: !!p.published, inNav: !!p.in_nav, position: p.position, updatedAt: p.updated_at,
  };
  if (withBlocks) o.blocks = json(p.blocks, []);
  return o;
}

export function orderOut(o) {
  if (!o) return null;
  return {
    id: o.id, number: o.number, customer: json(o.customer, {}), items: json(o.items, []),
    subtotal: o.subtotal, shipping: o.shipping, total: o.total, status: o.status, createdAt: o.created_at,
  };
}
