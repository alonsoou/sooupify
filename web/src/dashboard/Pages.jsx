import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { Copy, ExternalLink, FileText, Home, Paintbrush, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { date } from '../lib/format.js';
import { useToast } from '../ui/ui.jsx';
import { NewPageModal } from '../builder/Builder.jsx';
import { appUrl } from '../lib/env.js';

export default function Pages() {
  const { store } = useOutletContext();
  const navigate = useNavigate();
  const toast = useToast();
  const [pages, setPages] = useState(null);
  const [creating, setCreating] = useState(false);
  const load = () => api(`/stores/${store.id}/pages`).then((d) => setPages(d.pages));
  useEffect(() => { load(); }, [store.id]); // eslint-disable-line

  const duplicate = async (p) => { await api(`/stores/${store.id}/pages/${p.id}/duplicate`, { method: 'POST' }); toast('Página duplicada'); load(); };
  const remove = async (p) => {
    if (!confirm(`¿Eliminar «${p.title}»?`)) return;
    try { await api(`/stores/${store.id}/pages/${p.id}`, { method: 'DELETE' }); toast('Página eliminada'); load(); } catch (e) { toast(e.message, 'error'); }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Páginas</h1><p>Diseña cada página de tu tienda con el editor visual.</p></div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={16} />Nueva página</button>
      </div>
      <div className="card">
        {!pages ? <div className="page-loader" style={{ minHeight: 200 }}><div className="spinner" /></div> : (
          <table className="table">
            <thead><tr><th>Página</th><th>URL</th><th>Estado</th><th>Actualizada</th><th /></tr></thead>
            <tbody>
              {pages.map((p) => {
                const url = `/s/${store.slug}${p.isHome ? '' : `/p/${p.slug}`}`;
                return (
                  <tr key={p.id} className="clickable" onClick={() => navigate(`/app/${store.id}/builder/${p.id}`)}>
                    <td><div className="row">{p.isHome ? <Home size={16} /> : <FileText size={16} className="muted" />}<span style={{ fontWeight: 500 }}>{p.title}</span>{p.isHome && <span className="badge badge-info">Inicio</span>}</div></td>
                    <td className="muted small">{url}</td>
                    <td><span className={`badge ${p.published ? 'badge-ok' : 'badge-muted'}`}>{p.published ? 'Publicada' : 'Borrador'}</span></td>
                    <td className="muted">{date(p.updatedAt)}</td>
                    <td className="num" onClick={(e) => e.stopPropagation()}>
                      <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>
                        <Link className="btn btn-sm" to={`/app/${store.id}/builder/${p.id}`}><Paintbrush size={14} />Editar</Link>
                        <a className="btn btn-ghost btn-icon btn-sm" href={appUrl(url)} target="_blank" rel="noreferrer" title="Ver"><ExternalLink size={14} /></a>
                        <button className="btn btn-ghost btn-icon btn-sm" title="Duplicar" onClick={() => duplicate(p)}><Copy size={14} /></button>
                        {!p.isHome && <button className="btn btn-ghost btn-icon btn-sm btn-danger" title="Eliminar" onClick={() => remove(p)}><Trash2 size={14} /></button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {creating && <NewPageModal storeId={store.id} onClose={() => setCreating(false)} onCreated={(p) => navigate(`/app/${store.id}/builder/${p.id}`)} />}
    </>
  );
}
