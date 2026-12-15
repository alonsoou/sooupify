import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UPLOAD_DIR } from './db.js';
import { placeholderSvg } from './placeholder.js';
import authRoutes from './routes/auth.js';
import storeRoutes from './routes/stores.js';
import publicRoutes from './routes/public.js';
import { HttpError, bad, requireAuth, uid, wrap } from './util.js';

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
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(placeholderSvg(new URLSearchParams(req.query)));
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
