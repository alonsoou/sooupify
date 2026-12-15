import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ChevronLeft, ExternalLink, ImagePlus, Loader2, Package, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { fromCents, money, toCents } from '../lib/format.js';
import { Field, Toggle, useToast, useUpload } from '../ui/ui.jsx';
import VariantsEditor, { variantsFromForm, variantsToForm } from './VariantsEditor.jsx';
import { appUrl } from '../lib/env.js';

export function ProductList() {
  const { store } = useOutletContext();
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('all');
  useEffect(() => {
    const t = setTimeout(() => api(`/stores/${store.id}/products?q=${encodeURIComponent(q)}`).then((d) => setList(d.products)), 150);
    return () => clearTimeout(t);
  }, [store.id, q]);
  const shown = (list || []).filter((p) => tab === 'all' || p.status === tab);

  return (
    <>
      <div className="page-head">
        <div><h1>Productos</h1><p>{list ? `${list.length} productos en tu catálogo` : ' '}</p></div>
        <Link className="btn btn-primary" to="new"><Plus size={16} />Añadir producto</Link>
      </div>
      <div className="card">
        <div className="toolbar">
          <div className="tabs">
            {[['all', 'Todos'], ['active', 'Activos'], ['draft', 'Borradores']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          <div className="input-group" style={{ marginLeft: 'auto', width: 260 }}>
            <span className="addon" style={{ background: 'none', border: 0, paddingRight: 0 }}><Search size={14} /></span>
            <input className="input" placeholder="Buscar por nombre o SKU" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {!list ? <div className="page-loader" style={{ minHeight: 200 }}><div className="spinner" /></div> : shown.length === 0 ? (
          <div className="empty"><Package size={28} /><span>{q ? 'Sin resultados.' : 'Aún no hay productos.'}</span>{!q && <Link className="btn btn-primary" to="new"><Plus size={15} />Añadir el primero</Link>}</div>
        ) : (
          <table className="table">
            <thead><tr><th>Producto</th><th>Estado</th><th>Inventario</th><th>Categoría</th><th className="num">Precio</th></tr></thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id} className="clickable" onClick={() => navigate(p.id)}>
                  <td>
                    <div className="row">
                      {p.images[0] ? <img className="thumb" src={p.images[0]} alt="" /> : <div className="thumb" />}
                      <span style={{ fontWeight: 500 }}>{p.title}</span>
                    </div>
                  </td>
                  <td><span className={`badge ${p.status === 'active' ? 'badge-ok' : 'badge-muted'}`}>{p.status === 'active' ? 'Activo' : 'Borrador'}</span></td>
                  <td className={p.trackStock && p.stock <= 5 ? '' : 'muted'} style={p.trackStock && p.stock <= 5 ? { color: 'var(--warn)' } : undefined}>
                    {p.trackStock ? `${p.stock} en stock` : 'Sin seguimiento'}{p.variants?.length > 0 && <span className="small muted"> · {p.variants.length} variantes</span>}
                  </td>
                  <td className="muted">{p.category || '—'}</td>
                  <td className="num">{p.priceVaries ? 'Desde ' : ''}{money(p.price, store.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

const EMPTY = { title: '', description: '', price: '', compareAtPrice: '', images: [], stock: 0, trackStock: true, sku: '', category: '', status: 'active', options: [], variants: [] };

export function ProductEdit() {
  const { store } = useOutletContext();
  const { productId } = useParams();
  const isNew = productId === 'new';
  const navigate = useNavigate();
  const toast = useToast();
  const [f, setF] = useState(isNew ? EMPTY : null);
  const [slug, setSlug] = useState('');
  const [busy, setBusy] = useState(false);
  const [upload, uploading] = useUpload();
  const fileRef = useRef();
  const [imgUrl, setImgUrl] = useState('');

  useEffect(() => {
    if (isNew) return;
    api(`/stores/${store.id}/products/${productId}`).then(({ product: p }) => {
      setSlug(p.slug);
      setF({ ...p, price: fromCents(p.price), compareAtPrice: fromCents(p.compareAtPrice), options: p.options || [], variants: variantsToForm(p.variants) });
    }).catch((e) => { toast(e.message, 'error'); navigate(`/app/${store.id}/products`); });
  }, [productId]); // eslint-disable-line

  if (!f) return <div className="page-loader"><div className="spinner" /></div>;
  const set = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e });
  const hasVariants = f.variants.length > 0;

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = {
      ...f, price: toCents(f.price), compareAtPrice: f.compareAtPrice === '' ? null : toCents(f.compareAtPrice), stock: Number(f.stock) || 0,
      variants: variantsFromForm(f.variants),
    };
    try {
      if (isNew) {
        const { product } = await api(`/stores/${store.id}/products`, { method: 'POST', body });
        toast('Producto creado');
        navigate(`/app/${store.id}/products/${product.id}`, { replace: true });
      } else {
        const { product } = await api(`/stores/${store.id}/products/${productId}`, { method: 'PUT', body });
        setSlug(product.slug);
        // keep server-assigned variant ids and derived price/stock
        setF((x) => ({ ...x, price: fromCents(product.price), compareAtPrice: fromCents(product.compareAtPrice), stock: product.stock, options: product.options, variants: variantsToForm(product.variants) }));
        toast('Producto guardado');
      }
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const del = async () => {
    if (!confirm('¿Eliminar este producto? Esta acción no se puede deshacer.')) return;
    await api(`/stores/${store.id}/products/${productId}`, { method: 'DELETE' });
    toast('Producto eliminado');
    navigate(`/app/${store.id}/products`);
  };
  const addFiles = async (files) => {
    const urls = [];
    for (const file of files) { const u = await upload(file); if (u) urls.push(u); }
    if (urls.length) setF((x) => ({ ...x, images: [...x.images, ...urls] }));
  };

  return (
    <form onSubmit={save}>
      <div className="page-head">
        <div>
          <Link to={`/app/${store.id}/products`} className="back"><ChevronLeft size={15} />Productos</Link>
          <h1>{isNew ? 'Nuevo producto' : f.title || 'Producto'}</h1>
        </div>
        <div className="row">
          {!isNew && f.status === 'active' && <a className="btn" href={appUrl(`/s/${store.slug}/products/${slug}`)} target="_blank" rel="noreferrer"><ExternalLink size={15} />Ver</a>}
          <button className="btn btn-primary" disabled={busy || !f.title.trim()}>{busy ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </div>
      <div className="grid-form">
        <div className="stack">
          <div className="card card-body">
            <Field label="Título"><input className="input" value={f.title} onChange={set('title')} placeholder="Ej. Camiseta de algodón orgánico" required /></Field>
            <Field label="Descripción" hint="Admite **negrita**, *cursiva* y líneas en blanco para separar párrafos."><textarea className="textarea" rows={7} value={f.description} onChange={set('description')} /></Field>
          </div>
          <div className="card">
            <div className="card-head"><h3>Imágenes</h3><span className="small muted">La primera es la principal</span></div>
            <div className="card-body">
              <div className="images" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles([...e.dataTransfer.files]); }}>
                {f.images.map((src, i) => (
                  <div className="img-tile" key={src + i}>
                    <img src={src} alt="" />
                    {i === 0 && <span className="main-tag">Principal</span>}
                    <button type="button" className="x" onClick={() => setF({ ...f, images: f.images.filter((_, j) => j !== i) })} aria-label="Quitar"><X size={13} /></button>
                    {i > 0 && <button type="button" className="x" style={{ right: 34 }} title="Hacer principal" onClick={() => setF({ ...f, images: [src, ...f.images.filter((_, j) => j !== i)] })}>★</button>}
                  </div>
                ))}
                <button type="button" className="img-add" onClick={() => fileRef.current.click()} disabled={uploading}>
                  {uploading ? <Loader2 size={18} style={{ animation: 'spin .8s linear infinite' }} /> : <ImagePlus size={18} />}
                  <span>{uploading ? 'Subiendo…' : 'Subir o soltar'}</span>
                </button>
              </div>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles([...e.target.files]); e.target.value = ''; }} />
              <div className="row">
                <input className="input" placeholder="…o añade una imagen por URL" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} />
                <button type="button" className="btn" disabled={!imgUrl.trim()} onClick={() => { setF({ ...f, images: [...f.images, imgUrl.trim()] }); setImgUrl(''); }}>Añadir</button>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h3>Precio</h3>{hasVariants && <span className="small muted">Se gestiona en cada variante</span>}</div>
            <div className="card-body">
              <div className="cols-2">
                <Field label={hasVariants ? 'Precio base (para nuevas variantes)' : 'Precio'}><div className="input-group"><span className="addon">{store.currency}</span><input className="input" inputMode="decimal" value={f.price} onChange={set('price')} placeholder="0.00" /></div></Field>
                <Field label="Precio anterior" hint="Se muestra tachado (oferta)"><div className="input-group"><span className="addon">{store.currency}</span><input className="input" inputMode="decimal" value={f.compareAtPrice ?? ''} onChange={set('compareAtPrice')} placeholder="0.00" /></div></Field>
              </div>
            </div>
          </div>
          <VariantsEditor
            options={f.options} variants={f.variants} images={f.images} currency={store.currency}
            base={{ price: f.price, compareAtPrice: f.compareAtPrice, stock: hasVariants ? 0 : f.stock }}
            onChange={(options, variants) => setF((x) => ({ ...x, options, variants }))}
          />
          <div className="card">
            <div className="card-head"><h3>Inventario</h3></div>
            <div className="card-body">
              <div className="toggle-row"><span className="label">Controlar stock</span><Toggle checked={f.trackStock} onChange={set('trackStock')} /></div>
              <div className="cols-2">
                {hasVariants
                  ? <Field label="Cantidad disponible" hint="Suma del stock de todas las variantes"><input className="input" value={f.variants.reduce((a, v) => a + (Number(v.stock) || 0), 0)} disabled /></Field>
                  : <Field label="Cantidad disponible"><input className="input" type="number" min="0" value={f.stock} onChange={set('stock')} disabled={!f.trackStock} /></Field>}
                <Field label="SKU"><input className="input" value={f.sku} onChange={set('sku')} placeholder="Opcional" /></Field>
              </div>
            </div>
          </div>
        </div>
        <div className="stack">
          <div className="card card-body">
            <Field label="Estado">
              <select className="select" value={f.status} onChange={set('status')}><option value="active">Activo</option><option value="draft">Borrador</option></select>
            </Field>
            <p className="hint" style={{ margin: 0 }}>{f.status === 'active' ? 'Visible en tu tienda.' : 'Oculto para tus clientes.'}</p>
          </div>
          <div className="card card-body">
            <Field label="Categoría" hint="Se usa para filtrar en la tienda"><input className="input" value={f.category} onChange={set('category')} placeholder="Ej. Accesorios" /></Field>
          </div>
          {!isNew && <button type="button" className="btn btn-danger" onClick={del}><Trash2 size={15} />Eliminar producto</button>}
        </div>
      </div>
    </form>
  );
}
