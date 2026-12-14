import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { CURRENCIES, fromCents, toCents } from '../lib/format.js';
import { Field, ImageInput, useToast } from '../ui/ui.jsx';

export default function Settings() {
  const { store, setStore } = useOutletContext();
  const toast = useToast();
  const navigate = useNavigate();
  const s0 = store.settings || {};
  const [f, setF] = useState({
    name: store.name, slug: store.slug, description: store.description, currency: store.currency, logo: store.logo,
    contactEmail: s0.contactEmail || '', footerText: s0.footerText || '',
    shippingRate: fromCents(s0.shippingRate ?? 0), freeShippingOver: fromCents(s0.freeShippingOver ?? 0),
    instagram: s0.social?.instagram || '', tiktok: s0.social?.tiktok || '',
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { store: s } = await api(`/stores/${store.id}`, {
        method: 'PUT',
        body: {
          name: f.name, slug: f.slug, description: f.description, currency: f.currency, logo: f.logo,
          settings: {
            ...s0, contactEmail: f.contactEmail, footerText: f.footerText,
            shippingRate: toCents(f.shippingRate), freeShippingOver: toCents(f.freeShippingOver),
            social: { ...(s0.social || {}), instagram: f.instagram.replace(/^@/, ''), tiktok: f.tiktok.replace(/^@/, '') },
          },
        },
      });
      setStore(s); setF((x) => ({ ...x, slug: s.slug }));
      toast('Ajustes guardados');
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const del = async () => {
    if (prompt(`Escribe «${store.name}» para eliminar la tienda y todos sus datos.`) !== store.name) return;
    await api(`/stores/${store.id}`, { method: 'DELETE' });
    navigate('/app');
  };

  return (
    <form onSubmit={save}>
      <div className="page-head">
        <div><h1>Ajustes</h1><p>Información general, envíos y redes sociales.</p></div>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</button>
      </div>
      <div className="stack" style={{ maxWidth: 760 }}>
        <div className="card">
          <div className="card-head"><h3>Tienda</h3></div>
          <div className="card-body">
            <div className="cols-2">
              <Field label="Nombre"><input className="input" value={f.name} onChange={set('name')} required /></Field>
              <Field label="Dirección de la tienda" hint="Solo letras, números y guiones">
                <div className="input-group"><span className="addon">/s/</span><input className="input" value={f.slug} onChange={set('slug')} /></div>
              </Field>
            </div>
            <Field label="Descripción" hint="Aparece en el pie de página y en buscadores"><textarea className="textarea" rows={2} value={f.description} onChange={set('description')} /></Field>
            <div className="cols-2">
              <Field label="Moneda"><select className="select" value={f.currency} onChange={set('currency')}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label="Email de contacto"><input className="input" type="email" value={f.contactEmail} onChange={set('contactEmail')} /></Field>
            </div>
            <Field label="Logo" hint="Si no subes un logo se mostrará el nombre de la tienda"><ImageInput value={f.logo} onChange={set('logo')} /></Field>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Envíos</h3></div>
          <div className="card-body">
            <div className="cols-2">
              <Field label="Tarifa de envío"><div className="input-group"><span className="addon">{f.currency}</span><input className="input" inputMode="decimal" value={f.shippingRate} onChange={set('shippingRate')} /></div></Field>
              <Field label="Envío gratis a partir de" hint="0 = desactivado"><div className="input-group"><span className="addon">{f.currency}</span><input className="input" inputMode="decimal" value={f.freeShippingOver} onChange={set('freeShippingOver')} /></div></Field>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Redes sociales y pie de página</h3></div>
          <div className="card-body">
            <div className="cols-2">
              <Field label="Instagram"><div className="input-group"><span className="addon">@</span><input className="input" value={f.instagram} onChange={set('instagram')} /></div></Field>
              <Field label="TikTok"><div className="input-group"><span className="addon">@</span><input className="input" value={f.tiktok} onChange={set('tiktok')} /></div></Field>
            </div>
            <Field label="Texto del pie de página"><input className="input" value={f.footerText} onChange={set('footerText')} placeholder={store.description} /></Field>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3 style={{ color: 'var(--danger)' }}>Zona de peligro</h3></div>
          <div className="card-body row">
            <p className="grow muted" style={{ margin: 0 }}>Elimina la tienda con todos sus productos, páginas y pedidos.</p>
            <button type="button" className="btn btn-danger" onClick={del}><Trash2 size={15} />Eliminar tienda</button>
          </div>
        </div>
      </div>
    </form>
  );
}
