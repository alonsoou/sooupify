import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X, Search, Instagram } from 'lucide-react';
import { SLink } from '../blocks/Blocks.jsx';
import { normalizeTheme } from '../lib/theme.js';

export function StoreHeader({ store, pages = [], ctx, cartCount = 0, onCart }) {
  const [open, setOpen] = useState(false);
  const theme = normalizeTheme(store.theme);
  const nav = [{ title: 'Tienda', to: '/products' }, ...pages.filter((p) => p.inNav && !p.isHome).map((p) => ({ title: p.title, to: `/p/${p.slug}` }))];
  const NavItem = ({ to, children }) => (ctx.mode === 'edit'
    ? <SLink to={to} ctx={ctx}>{children}</SLink>
    : <NavLink to={ctx.href(to)} onClick={() => setOpen(false)}>{children}</NavLink>);
  return (
    <header className={`sf-header sf-header-${theme.headerLayout}`}>
      <div className="sf-container">
        <div className="sf-header-inner">
          <button className="sf-icon-btn sf-menu-btn" onClick={() => setOpen(!open)} aria-label="Menú">{open ? <X size={20} /> : <Menu size={20} />}</button>
          <SLink to="/" ctx={ctx} className="sf-logo">{store.logo ? <img src={store.logo} alt={store.name} /> : store.name}</SLink>
          <nav className="sf-nav">{nav.map((n) => <NavItem key={n.to} to={n.to}>{n.title}</NavItem>)}</nav>
          <div className="sf-header-actions">
            <SLink to="/products" ctx={ctx} className="sf-icon-btn"><Search size={19} strokeWidth={1.8} /></SLink>
            <button className="sf-icon-btn" onClick={onCart} aria-label="Carrito">
              <ShoppingBag size={19} strokeWidth={1.8} />
              {cartCount > 0 && <span className="sf-count">{cartCount}</span>}
            </button>
          </div>
        </div>
        {open && <nav className="sf-mobile-nav">{nav.map((n) => <NavItem key={n.to} to={n.to}>{n.title}</NavItem>)}</nav>}
      </div>
    </header>
  );
}

export function StoreFooter({ store, pages = [], ctx }) {
  const s = store.settings || {};
  const year = new Date().getFullYear();
  return (
    <footer className="sf-footer">
      <div className="sf-container">
        <div className="sf-footer-grid">
          <div className="sf-footer-brand">
            <div className="sf-logo">{store.name}</div>
            <p>{s.footerText || store.description}</p>
          </div>
          <div>
            <h4>Tienda</h4>
            <ul>
              <li><SLink to="/products" ctx={ctx}>Todos los productos</SLink></li>
              {pages.filter((p) => !p.isHome).map((p) => <li key={p.id}><SLink to={`/p/${p.slug}`} ctx={ctx}>{p.title}</SLink></li>)}
            </ul>
          </div>
          <div>
            <h4>Contacto</h4>
            <ul>
              {s.contactEmail && <li><SLink to={`mailto:${s.contactEmail}`} ctx={ctx}>{s.contactEmail}</SLink></li>}
              {s.social?.instagram && <li><SLink to={`https://instagram.com/${s.social.instagram}`} ctx={ctx}><span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Instagram size={14} /> @{s.social.instagram}</span></SLink></li>}
              {s.social?.tiktok && <li><SLink to={`https://tiktok.com/@${s.social.tiktok}`} ctx={ctx}>TikTok @{s.social.tiktok}</SLink></li>}
            </ul>
          </div>
        </div>
        <div className="sf-footer-bottom">
          <span>© {year} {store.name}</span>
          <span>Creado con Sooupify</span>
        </div>
      </div>
    </footer>
  );
}
