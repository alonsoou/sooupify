import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UPLOAD_DIR } from './db.js';
import authRoutes from './routes/auth.js';
import storeRoutes from './routes/stores.js';
import publicRoutes from './routes/public.js';
import { HttpError, bad, int, requireAuth, uid, wrap } from './util.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/public', publicRoutes);

// ---------- Uploads (base64 JSON, images only) ----------
const MIME = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };
app.post('/api/uploads', requireAuth, wrap((req, res) => {
  const m = /^data:([\w/+.-]+);base64,(.+)$/.exec(String(req.body.dataUrl || ''));
  if (!m || !MIME[m[1]]) throw bad('Formato no soportado (PNG, JPG, WEBP, GIF, AVIF)');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 8 * 1024 * 1024) throw bad('La imagen supera 8 MB');
  const file = `${uid()}.${MIME[m[1]]}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, file), buf);
  res.status(201).json({ url: `/uploads/${file}` });
}));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true }));

// ---------- Generated placeholder art for sample content ----------
app.get('/api/placeholder', (req, res) => {
  const h = int(req.query.h, { min: 0, max: 360, def: 210 });
  const hero = req.query.t === 'hero';
  const bg = `hsl(${h} 30% ${hero ? 88 : 93}%)`;
  const fg = `hsl(${h} 35% ${hero ? 62 : 70}%)`;
  const fg2 = `hsl(${(h + 20) % 360} 30% 80%)`;
  const shapes = {
    circle: `<circle cx="400" cy="430" r="190" fill="${fg}"/><ellipse cx="400" cy="660" rx="200" ry="22" fill="${fg2}" opacity=".6"/>`,
    arch: `<path d="M250 680V400a150 150 0 0 1 300 0v280z" fill="${fg}"/><circle cx="560" cy="300" r="60" fill="${fg2}"/>`,
    square: `<rect x="230" y="260" width="340" height="340" rx="24" fill="${fg}" transform="rotate(-8 400 430)"/><circle cx="560" cy="250" r="50" fill="${fg2}"/>`,
    blob: `<path d="M420 220c120 10 200 110 190 230s-110 220-230 210-200-120-180-240 100-210 220-200z" fill="${fg}"/><circle cx="260" cy="260" r="40" fill="${fg2}"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice"><rect width="800" height="800" fill="${bg}"/>${shapes[req.query.s] || shapes.circle}</svg>`;
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(svg);
});

app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Ruta no encontrada')));

// ---------- Frontend (production build) ----------
const dist = path.join(__dirname, '..', '..', 'web', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { index: false }));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// ---------- Errors ----------
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Archivo demasiado grande' });
  if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error: 'JSON no válido' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Error interno del servidor' : err.message });
});

app.listen(PORT, () => console.log(`▲ Sooupify API escuchando en http://localhost:${PORT}`));
