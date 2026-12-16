import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronsUpDown, ExternalLink, FileText, Home, LogOut, Package, Paintbrush, Plus, Settings, ShoppingCart } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useToast } from '../ui/ui.jsx';
import { Brand } from '../pages/Landing.jsx';
import { appUrl } from '../lib/env.js';

export default function DashboardLayout() {
  const { storeId } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [store, setStore] = useState(null);
  const [stores, setStores] = useState([]);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    setStore(null);
    api(`/stores/${storeId}`).then((d) => setStore(d.store)).catch((e) => { toast(e.message, 'error'); navigate('/app'); });
    api('/stores').then((d) => setStores(d.stores)).catch(() => {});
  }, [storeId]); // eslint-disable-line

  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!store) return <div className="page-loader"><div className="spinner" /></div>;
  const base = `/app/${storeId}`;

  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand to="/app" />
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button className="store-switch" onClick={() => setMenu(!menu)}>
            <div className="store-avatar">{store.name[0]?.toUpperCase()}</div>
            <div className="grow"><div className="truncate" style={{ fontWeight: 600 }}>{store.name}</div><div className="small muted truncate">/s/{store.slug}</div></div>
            <ChevronsUpDown size={15} className="muted" />
          </button>
          {menu && (
            <div className="store-menu">
              {stores.map((s) => (
                <Link key={s.id} to={`/app/${s.id}`} onClick={() => setMenu(false)}>
                  <div className="store-avatar" style={{ width: 22, height: 22, fontSize: 11 }}>{s.name[0]?.toUpperCase()}</div>
                  <span className="grow truncate">{s.name}</span>{s.id === storeId && <Check size={14} />}
                </Link>
              ))}
              <div className="divider" />
              <Link to="/app?new=1" onClick={() => setMenu(false)}><Plus size={15} />Crear otra tienda</Link>
            </div>
          )}
        </div>
        <nav className="nav">
          <NavLink to={base} end><Home size={17} />Inicio</NavLink>
          <NavLink to={`${base}/orders`}><ShoppingCart size={17} />Pedidos</NavLink>
          <NavLink to={`${base}/products`}><Package size={17} />Productos</NavLink>
          <div className="nav-label">Tienda online</div>
          <NavLink to={`${base}/pages`}><FileText size={17} />Páginas</NavLink>
          <Link to={`${base}/builder`}><Paintbrush size={17} />Editor visual</Link>
          <a href={appUrl(`/s/${store.slug}`)} target="_blank" rel="noreferrer"><ExternalLink size={17} />Ver tienda</a>
          <div className="nav-label">Configuración</div>
          <NavLink to={`${base}/settings`}><Settings size={17} />Ajustes</NavLink>
        </nav>
        <div className="sidebar-foot">
          <div className="user-chip">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="grow"><div className="truncate" style={{ fontWeight: 500 }}>{user?.name}</div><div className="small muted truncate">{user?.email}</div></div>
            <button className="btn btn-ghost btn-icon" title="Cerrar sesión" onClick={() => { logout(); navigate('/'); }}><LogOut size={15} /></button>
          </div>
        </div>
      </aside>
      <main className="main">
        <div className="content"><Outlet context={{ store, setStore }} /></div>
      </main>
    </div>
  );
}
