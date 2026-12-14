import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, db } from './db.js';

// ---------- Secret ----------
function loadSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const f = path.join(DATA_DIR, '.secret');
  if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8');
  const s = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(f, s, { mode: 0o600 });
  return s;
}
const SECRET = loadSecret();

// ---------- Errors ----------
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
export const bad = (msg, details) => new HttpError(400, msg, details);
export const notFound = (msg = 'No encontrado') => new HttpError(404, msg);

export const wrap = (fn) => (req, res, next) => {
  try {
    const r = fn(req, res, next);
    if (r && typeof r.catch === 'function') r.catch(next);
  } catch (e) { next(e); }
};

// ---------- Passwords ----------
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
export function verifyPassword(pw, stored) {
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(pw, salt, 64);
  const known = Buffer.from(hash, 'hex');
  return known.length === test.length && crypto.timingSafeEqual(known, test);
}

// ---------- Tokens ----------
export const signToken = (user) => jwt.sign({ sub: user.id }, SECRET, { expiresIn: '30d' });

export function requireAuth(req, _res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return next(new HttpError(401, 'No autenticado'));
  try {
    const { sub } = jwt.verify(token, SECRET);
    const user = db.prepare('SELECT id, email, name FROM users WHERE id = ?').get(sub);
    if (!user) return next(new HttpError(401, 'Sesión no válida'));
    req.user = user;
    next();
  } catch {
    next(new HttpError(401, 'Sesión expirada'));
  }
}

/** Loads :storeId owned by the current user into req.store */
export function requireStore(req, _res, next) {
  const store = db.prepare('SELECT * FROM stores WHERE id = ? AND owner_id = ?').get(req.params.storeId, req.user.id);
  if (!store) return next(notFound('Tienda no encontrada'));
  req.store = store;
  next();
}

// ---------- Helpers ----------
export const uid = () => crypto.randomUUID();

export function slugify(str) {
  return String(str || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'item';
}

/** Returns a slug unique within `table` (+ optional store scope). */
export function uniqueSlug(table, base, storeId = null, excludeId = null) {
  let slug = slugify(base);
  let i = 1;
  const q = storeId
    ? db.prepare(`SELECT id FROM ${table} WHERE store_id = ? AND slug = ? AND id IS NOT ?`)
    : db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id IS NOT ?`);
  const exists = (s) => (storeId ? q.get(storeId, s, excludeId) : q.get(s, excludeId));
  const root = slug;
  while (exists(slug) || RESERVED.has(slug)) slug = `${root}-${++i}`;
  return slug;
}
const RESERVED = new Set(['api', 'app', 'admin', 'login', 'register', 'uploads', 'www', 's']);

export const str = (v, max = 500) => (v == null ? '' : String(v).trim().slice(0, max));
export function int(v, { min = -Infinity, max = Infinity, def = 0 } = {}) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, n));
}
export const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
