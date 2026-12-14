import { Router } from 'express';
import { db } from '../db.js';
import { bad, hashPassword, isEmail, requireAuth, signToken, str, uid, verifyPassword, wrap, HttpError } from '../util.js';

const r = Router();

r.post('/register', wrap((req, res) => {
  const email = str(req.body.email, 200).toLowerCase();
  const name = str(req.body.name, 100);
  const password = String(req.body.password || '');
  if (!name) throw bad('Indica tu nombre');
  if (!isEmail(email)) throw bad('Email no válido');
  if (password.length < 8) throw bad('La contraseña debe tener al menos 8 caracteres');
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw bad('Ya existe una cuenta con ese email');

  const user = { id: uid(), email, name };
  db.prepare('INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?)').run(user.id, email, name, hashPassword(password));
  res.status(201).json({ token: signToken(user), user });
}));

r.post('/login', wrap((req, res) => {
  const email = str(req.body.email, 200).toLowerCase();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!row || !verifyPassword(String(req.body.password || ''), row.password_hash)) {
    throw new HttpError(401, 'Email o contraseña incorrectos');
  }
  const user = { id: row.id, email: row.email, name: row.name };
  res.json({ token: signToken(user), user });
}));

r.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

export default r;
