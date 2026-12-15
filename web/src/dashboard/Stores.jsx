import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, LogOut, Plus, Store } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { CURRENCIES } from '../lib/format.js';
import { Field, Modal, Toggle, useToast } from '../ui/ui.jsx';
import { Brand } from '../pages/Landing.jsx';

const TEMPLATES = [
  { key: 'relojes', name: 'Relojes', bg: '#f8f7f4', fg: '#121212', bars: ['#111', '#b8975a', '#e4e1d8'] },
  { key: 'minimal', name: 'Minimal', bg: '#ffffff', fg: '#111111', bars: ['#111', '#e5e5e5', '#e5e5e5'] },
  { key: 'moda', name: 'Moda', bg: '#faf7f2', fg: '#1c1917', bars: ['#1c1917', '#c2a383', '#e7e0d4'] },
  { key: 'tech', name: 'Tech', bg: '#f3f5fa', fg: '#0b1220', bars: ['#2f5bff', '#c9d3f5', '#e4e9f7'] },
];

export function CreateStoreModal({ onClose }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [f, setF] = useState({ name: '', template: 'relojes', currency: 'EUR', sampleProducts: true });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e?.preventDefault();
    if (!f.name.trim()) return;
    setBusy(true);
    try {
      const { store } = await api('/stores', { method: 'POST', body: f });
      toast('¡Tienda creada!');
      navigate(`/app/${store.id}`);
    } catch (err) { toast(err.message, 'error'); setBusy(false); }
  };
  return (
    <Modal title="Crea tu tienda" subtitle="Podrás cambiarlo todo después." onClose={onClose} width={520}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn btn-primary" onClick={submit} disabled={busy || !f.name.trim()}>{busy ? 'Creando…' : 'Crear tienda'}</button></>}>
      <form onSubmit={submit} className="stack" style={{ gap: 16 }}>
        <Field label="Nombre de la tienda"><input className="input" autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Ej. Casa Nórdica" /></Field>
        <Field label="Plantilla de inicio">
          <div className="tpl-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {TEMPLATES.map((t) => (
              <button type="button" key={t.key} className={`tpl ${f.template === t.key ? 'on' : ''}`} onClick={() => setF({ ...f, template: t.key })}>
                <div className="tpl-preview" style={{ background: t.bg }}>
                  <i style={{ width: '40%', background: t.fg }} />
                  <i style={{ width: '70%', background: t.bars[2] }} />
                  <div style={{ display: 'flex', gap: 4, marginTop: 'auto' }}>{t.bars.map((c, i) => <i key={i} style={{ flex: 1, height: 18, background: c }} />)}</div>
                </div>
                <div className="tpl-name">{t.name}</div>
              </button>
            ))}
          </div>
        </Field>
        <Field label="Moneda">
          <select className="select" value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value })}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <div className="toggle-row"><span className="label">Añadir productos de ejemplo</span><Toggle checked={f.sampleProducts} onChange={(v) => setF({ ...f, sampleProducts: v })} /></div>
      </form>
    </Modal>
  );
}

export default function Stores() {
  const { user, logout } = useAuth();
  const [stores, setStores] = useState(null);
  const [params, setParams] = useSearchParams();
  const creating = params.get('new') === '1';
  useEffect(() => { api('/stores').then((d) => setStores(d.stores)); }, []);

  return (
    <div style={{ minHeight: '100vh' }}>
      <div className="topbar" style={{ position: 'static' }}>
        <Brand to="/app" />
        <div className="row">
          <span className="muted">{user?.email}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}><LogOut size={14} />Salir</button>
        </div>
      </div>
      <div className="content" style={{ maxWidth: 1000 }}>
        <div className="page-head">
          <div><h1>Hola, {user?.name?.split(' ')[0]} 👋</h1><p>Gestiona tus tiendas o crea una nueva en segundos.</p></div>
          <button className="btn btn-primary" onClick={() => setParams({ new: '1' })}><Plus size={16} />Nueva tienda</button>
        </div>
        {!stores ? <div className="page-loader"><div className="spinner" /></div> : stores.length === 0 ? (
          <div className="card empty" style={{ padding: 72 }}>
            <Store size={32} strokeWidth={1.4} />
            <h2 style={{ color: 'var(--text)', fontSize: 18 }}>Crea tu primera tienda</h2>
            <p style={{ margin: 0 }}>Elige una plantilla, personalízala con el editor visual y empieza a vender.</p>
            <button className="btn btn-primary btn-lg" onClick={() => setParams({ new: '1' })}><Plus size={16} />Crear tienda</button>
          </div>
        ) : (
          <div className="store-grid">
            {stores.map((s) => {
              const c = s.theme?.colors || {};
              return (
                <Link key={s.id} to={`/app/${s.id}`} className="card store-card">
                  <div className="store-card-cover" style={{ background: c.surface || '#f5f5f5', color: c.text, fontFamily: `'${s.theme?.fontHeading}', Inter` }}>{s.name}</div>
                  <div className="store-card-body">
                    <div><div style={{ fontWeight: 500 }}>/s/{s.slug}</div><div className="small muted">{s.productCount} productos · {s.orderCount} pedidos</div></div>
                    <ArrowRight size={16} className="muted" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
      {creating && <CreateStoreModal onClose={() => setParams({})} />}
    </div>
  );
}
