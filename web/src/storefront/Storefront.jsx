import { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { Check, Lock, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { money } from '../lib/format.js';
import { loadFonts, themeVars } from '../lib/theme.js';
import { BlockList, Img, Paragraphs, ProductCard } from '../blocks/Blocks.jsx';
import { swatchBackground } from '../../../server/src/variants.js';
import { StoreFooter, StoreHeader } from './Chrome.jsx';
import { CartProvider, useCart } from './cart.jsx';

/* ---------- Layout ---------- */

export default function StorefrontLayout() {
  const { slug } = useParams();
  return <CartProvider slug={slug}><StoreShell slug={slug} /></CartProvider>;
}

function StoreShell({ slug }) {
  const [data, setData] = useState(null);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const cart = useCart();
  const { pathname } = useLocation();

  useEffect(() => {
    Promise.all([api(`/public/stores/${slug}`, { auth: false }), api(`/public/stores/${slug}/products`, { auth: false })])
      .then(([s, p]) => { setData(s); setProducts(p.products); loadFonts(s.store.theme); document.title = s.store.name; })
      .catch((e) => setError(e.message));
  }, [slug]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const ctx = useMemo(() => ({
    mode: 'live', store: data?.store, products, categories: data?.categories || [],
    href: (p) => `/s/${slug}${p === '/' ? '' : p}`, addToCart: (p) => cart.add(p),
  }), [data, products, slug, cart]);

  if (error) return <div className="sf"><div className="sf-notfound"><h1 className="sf-h2">Tienda no encontrada</h1><p className="sf-sub">{error}</p></div></div>;
  if (!data) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="sf" style={themeVars(data.store.theme)}>
      <StoreHeader store={data.store} pages={data.pages} ctx={ctx} cartCount={cart.count} onCart={() => cart.setOpen(true)} />
      <main><Outlet context={{ ...data, products, ctx, slug }} /></main>
      <StoreFooter store={data.store} pages={data.pages} ctx={ctx} />
      {cart.open && <CartDrawer store={data.store} ctx={ctx} />}
    </div>
  );
}

function CartDrawer({ store, ctx }) {
  const cart = useCart();
  const navigate = useNavigate();
  const s = store.settings || {};
  const remaining = s.freeShippingOver > 0 ? s.freeShippingOver - cart.subtotal : 0;
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && cart.setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cart]);
  return (
    <>
      <div className="sf-drawer-bg" onClick={() => cart.setOpen(false)} />
      <aside className="sf-drawer" role="dialog" aria-label="Carrito">
        <div className="sf-drawer-head">
          <h3>Tu carrito ({cart.count})</h3>
          <button className="sf-icon-btn" onClick={() => cart.setOpen(false)} aria-label="Cerrar"><X size={20} /></button>
        </div>
        <div className="sf-drawer-body">
          {cart.items.length === 0 ? (
            <div className="sf-center" style={{ padding: '64px 0' }}>
              <ShoppingBag size={32} strokeWidth={1.4} style={{ opacity: 0.4, margin: '0 auto 16px' }} />
              <p className="sf-muted">Tu carrito está vacío.</p>
            </div>
          ) : cart.items.map((i) => {
            const key = i.key ?? i.productId;
            return (
            <div className="sf-line" key={key}>
              <div className="sf-line-img"><Img src={i.image} alt="" /></div>
              <div>
                <div className="sf-line-title">{i.title}</div>
                {i.variantTitle && <div className="sf-line-variant">{i.swatch && <span className="sf-line-dot" style={{ background: swatchBackground(i.swatch) }} />}{i.variantTitle}</div>}
                <div className="sf-muted">{money(i.price, store.currency)}</div>
                <div className="sf-qty">
                  <button onClick={() => (i.quantity > 1 ? cart.update(key, i.quantity - 1) : cart.remove(key))} aria-label="Menos"><Minus size={14} /></button>
                  <span>{i.quantity}</span>
                  <button onClick={() => cart.update(key, i.quantity + 1)} aria-label="Más"><Plus size={14} /></button>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div>{money(i.price * i.quantity, store.currency)}</div>
                <button className="sf-remove" onClick={() => cart.remove(key)}>Quitar</button>
              </div>
            </div>
            );
          })}
        </div>
        {cart.items.length > 0 && (
          <div className="sf-drawer-foot">
            {remaining > 0 && <div className="sf-muted">Te faltan {money(remaining, store.currency)} para el envío gratis</div>}
            <div className="sf-row sf-row-total"><span>Subtotal</span><span>{money(cart.subtotal, store.currency)}</span></div>
            <button className="sf-btn sf-btn-primary sf-btn-block" onClick={() => { cart.setOpen(false); navigate(ctx.href('/checkout')); }}>Finalizar compra</button>
          </div>
        )}
      </aside>
    </>
  );
}

/* ---------- Pages ---------- */

export function StorePage() {
  const { pageSlug } = useParams();
  const { ctx, slug, store } = useOutletContext();
  const [page, setPage] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    setPage(null); setErr(false);
    api(`/public/stores/${slug}/pages/${pageSlug || '__home'}`, { auth: false })
      .then((d) => { setPage(d.page); document.title = pageSlug ? `${d.page.title} · ${store.name}` : store.name; })
      .catch(() => setErr(true));
  }, [slug, pageSlug, store.name]);
  if (err) return <NotFound ctx={ctx} />;
  if (!page) return <div style={{ minHeight: '60vh' }} />;
  return <BlockList blocks={page.blocks} ctx={ctx} />;
}

function NotFound({ ctx }) {
  return (
    <div className="sf-container sf-notfound">
      <h1 className="sf-h2">Página no encontrada</h1>
      <p className="sf-sub">El contenido que buscas no existe o se ha movido.</p>
      <div className="sf-actions" style={{ justifyContent: 'center' }}><Link className="sf-btn sf-btn-primary" to={ctx.href('/')}>Volver al inicio</Link></div>
    </div>
  );
}

export function Collection() {
  const { products, categories, ctx } = useOutletContext();
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const list = products.filter((p) => (!cat || p.category === cat) && p.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="sf-container" style={{ paddingBottom: 96 }}>
      <div className="sf-collection-head">
        <div>
          <h1 className="sf-title-lg">Todos los productos</h1>
          <p className="sf-sub">{list.length} {list.length === 1 ? 'producto' : 'productos'}</p>
        </div>
        <input className="sf-input sf-search" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
      </div>
      {categories.length > 0 && (
        <div className="sf-chips">
          <button className={`sf-chip ${!cat ? 'active' : ''}`} onClick={() => setCat('')}>Todo</button>
          {categories.map((c) => <button key={c} className={`sf-chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
      )}
      {list.length ? <div className="sf-grid" style={{ '--cols': 4 }}>{list.map((p) => <ProductCard key={p.id} p={p} ctx={ctx} />)}</div>
        : <div className="sf-empty">No hay productos que coincidan.</div>}
    </div>
  );
}

/** Picks a sensible starting variant: the first one in stock. */
const firstAvailable = (p) => p.variants.find((v) => !p.trackStock || v.stock > 0) || p.variants[0];

export function VariantPicker({ product: p, values, onChange }) {
  const [hover, setHover] = useState(null); // [optionIndex, value] while pointing at a swatch
  // A value is "available" if some in-stock variant matches it plus the other current selections.
  const available = (oi, val) => p.variants.some((v) => v.values[oi] === val
    && v.values.every((x, k) => k === oi || x === values[k]) && (!p.trackStock || v.stock > 0));
  const pick = (oi, val) => onChange(values.map((x, k) => (k === oi ? val : x)));
  return (
    <div className="sf-options">
      {p.options.map((o, oi) => {
        const shown = hover?.[0] === oi ? hover[1] : values[oi];
        return (
          <div key={o.name} className={`sf-option sf-option-${o.display}`}>
            <div className="sf-option-label">
              <span>{o.name}</span><strong>{shown}</strong>
              {shown && !available(oi, shown) && <em>Agotado</em>}
            </div>
            {o.display === 'dropdown' ? (
              <select className="sf-input sf-select" value={values[oi]} onChange={(e) => pick(oi, e.target.value)} aria-label={o.name}>
                {o.values.map((val) => <option key={val} value={val}>{val}{available(oi, val) ? '' : ' — agotado'}</option>)}
              </select>
            ) : (
              <div className="sf-option-values" role="radiogroup" aria-label={o.name} onMouseLeave={() => setHover(null)}>
                {o.values.map((val) => {
                  const on = values[oi] === val;
                  const out = !available(oi, val);
                  return o.display === 'swatch' ? (
                    <button key={val} type="button" role="radio" aria-checked={on} aria-label={`${val}${out ? ' (agotado)' : ''}`} data-label={val}
                      className={`sf-swatch ${on ? 'on' : ''} ${out ? 'out' : ''}`} onClick={() => pick(oi, val)}
                      onMouseEnter={() => setHover([oi, val])} onFocus={() => setHover([oi, val])} onBlur={() => setHover(null)}>
                      <span style={{ background: swatchBackground(o.swatches?.[val]) }} />
                    </button>
                  ) : (
                    <button key={val} type="button" role="radio" aria-checked={on}
                      className={`sf-pill ${on ? 'on' : ''} ${out ? 'out' : ''}`} onClick={() => pick(oi, val)}>{val}</button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ProductPage() {
  const { productSlug } = useParams();
  const { slug, store, products, ctx } = useOutletContext();
  const cart = useCart();
  const [p, setP] = useState(null);
  const [err, setErr] = useState(false);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [values, setValues] = useState([]);
  useEffect(() => {
    setP(null); setImg(0); setQty(1);
    api(`/public/stores/${slug}/products/${productSlug}`, { auth: false })
      .then(({ product }) => {
        setP(product);
        const wanted = new URLSearchParams(window.location.search).get('variant');
        const v = product.variants?.length ? product.variants.find((x) => x.id === wanted) || firstAvailable(product) : null;
        setValues(v ? v.values : []);
        if (v?.image && product.images.includes(v.image)) setImg(product.images.indexOf(v.image));
        document.title = `${product.title} · ${store.name}`;
      })
      .catch(() => setErr(true));
  }, [slug, productSlug, store.name]);
  if (err) return <NotFound ctx={ctx} />;
  if (!p) return <div style={{ minHeight: '70vh' }} />;

  const hasVariants = p.variants?.length > 0;
  const variant = hasVariants ? p.variants.find((v) => v.values.every((x, k) => x === values[k])) : null;
  const price = variant ? variant.price : p.price;
  const compare = variant ? variant.compareAtPrice : p.compareAtPrice;
  const stock = variant ? variant.stock : p.stock;
  const sale = compare > price;
  const soldOut = p.trackStock && stock <= 0;
  const gallery = variant?.image && !p.images.includes(variant.image) ? [variant.image, ...p.images] : p.images;
  const chooseValues = (next) => {
    setValues(next); setQty(1);
    const v = p.variants.find((x) => x.values.every((y, k) => y === next[k]));
    const at = v?.image ? gallery.indexOf(v.image) : -1;
    if (at >= 0) setImg(at);
  };
  const related = products.filter((x) => x.id !== p.id && (!p.category || x.category === p.category)).slice(0, 4);
  const s = store.settings || {};
  return (
    <div className="sf-container">
      <div className="sf-breadcrumb"><Link to={ctx.href('/')}>Inicio</Link> / <Link to={ctx.href('/products')}>Productos</Link> / {p.title}</div>
      <div className="sf-pdp">
        <div className="sf-pdp-gallery">
          <div className="sf-pdp-main"><Img src={gallery[img] || gallery[0]} alt={p.title} /></div>
          {gallery.length > 1 && (
            <div className="sf-pdp-thumbs">
              {gallery.map((src, i) => <button key={i} className={i === img ? 'active' : ''} onClick={() => setImg(i)} aria-label={`Imagen ${i + 1}`}><img src={src} alt="" /></button>)}
            </div>
          )}
        </div>
        <div className="sf-pdp-info">
          {p.category && <div className="sf-eyebrow">{p.category}</div>}
          <h1 className="sf-h1">{p.title}</h1>
          <div className="sf-price sf-price-lg"><span>{money(price, store.currency)}</span>{sale && <s>{money(compare, store.currency)}</s>}{sale && <em className="sf-save">-{Math.round((1 - price / compare) * 100)}%</em>}</div>
          {p.trackStock && <div className={`sf-stock ${stock > 0 && stock <= 5 ? 'low' : ''}`}>{soldOut ? 'Agotado en esta combinación' : stock <= 5 ? `¡Solo quedan ${stock}!` : 'En stock'}</div>}
          {hasVariants && <VariantPicker product={p} values={values} onChange={chooseValues} />}
          <div className="sf-pdp-buy">
            <div className="sf-qty sf-qty-lg" style={{ marginTop: 0 }}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Menos"><Minus size={16} /></button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(p.trackStock ? Math.max(1, stock) : 99, qty + 1))} aria-label="Más"><Plus size={16} /></button>
            </div>
            <button className="sf-btn sf-btn-primary" disabled={soldOut || (hasVariants && !variant)} onClick={() => cart.add(p, qty, variant)}>
              {soldOut ? 'Agotado' : 'Añadir al carrito'}
            </button>
          </div>
          <div className="sf-prose" style={{ marginBottom: 32 }}><Paragraphs text={p.description} ctx={ctx} /></div>
          <div className="sf-pdp-meta">
            <div><Truck size={17} strokeWidth={1.6} />{s.freeShippingOver > 0 ? `Envío gratis a partir de ${money(s.freeShippingOver, store.currency)}` : 'Envío a domicilio'}</div>
            <div><RotateCcw size={17} strokeWidth={1.6} />Devoluciones en 30 días</div>
            <div><ShieldCheck size={17} strokeWidth={1.6} />Pago 100% seguro</div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section style={{ padding: '24px 0 96px' }}>
          <h2 className="sf-h2" style={{ marginBottom: 32 }}>También te puede gustar</h2>
          <div className="sf-grid" style={{ '--cols': 4 }}>{related.map((x) => <ProductCard key={x.id} p={x} ctx={ctx} />)}</div>
        </section>
      )}
    </div>
  );
}

export function Checkout() {
  const { slug, store, ctx } = useOutletContext();
  const cart = useCart();
  const navigate = useNavigate();
  const [f, setF] = useState({ email: '', name: '', address: '', city: '', zip: '', country: 'México', phone: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const s = store.settings || {};
  const shipping = s.freeShippingOver > 0 && cart.subtotal >= s.freeShippingOver ? 0 : (s.shippingRate || 0);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (!cart.items.length) {
    return (
      <div className="sf-container sf-notfound">
        <h1 className="sf-h2">Tu carrito está vacío</h1>
        <div className="sf-actions" style={{ justifyContent: 'center' }}><Link className="sf-btn sf-btn-primary" to={ctx.href('/products')}>Ver productos</Link></div>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const { order } = await api(`/public/stores/${slug}/checkout`, {
        method: 'POST', auth: false,
        body: { customer: f, items: cart.items.map((i) => ({ productId: i.productId, variantId: i.variantId || undefined, quantity: i.quantity })) },
      });
      cart.clear();
      navigate(ctx.href('/thanks'), { state: { order } });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="sf-container">
      <form className="sf-checkout" onSubmit={submit}>
        <div>
          <h2>Contacto</h2>
          <div className="sf-form">
            <label>Email<input className="sf-input" type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></label>
          </div>
          <h2 style={{ marginTop: 40 }}>Envío</h2>
          <div className="sf-form">
            <label>Nombre completo<input className="sf-input" required value={f.name} onChange={set('name')} autoComplete="name" /></label>
            <label>Dirección<input className="sf-input" required value={f.address} onChange={set('address')} autoComplete="street-address" /></label>
            <div className="sf-form-row">
              <label>Ciudad<input className="sf-input" required value={f.city} onChange={set('city')} autoComplete="address-level2" /></label>
              <label>Código postal<input className="sf-input" required value={f.zip} onChange={set('zip')} autoComplete="postal-code" /></label>
            </div>
            <div className="sf-form-row">
              <label>País<input className="sf-input" required value={f.country} onChange={set('country')} autoComplete="country-name" /></label>
              <label>Teléfono (opcional)<input className="sf-input" value={f.phone} onChange={set('phone')} autoComplete="tel" /></label>
            </div>
          </div>
          <h2 style={{ marginTop: 40 }}>Pago</h2>
          <div className="sf-empty" style={{ textAlign: 'left', padding: 20 }}>
            <div className="sf-pay-note"><Lock size={14} /> Modo de prueba: el pago se simula y el pedido se registra al instante.</div>
          </div>
          {error && <div className="sf-error" style={{ marginTop: 20 }}>{error}</div>}
          <button className="sf-btn sf-btn-primary sf-btn-block" style={{ marginTop: 24, height: 54 }} disabled={busy}>
            {busy ? 'Procesando…' : `Pagar ${money(cart.subtotal + shipping, store.currency)}`}
          </button>
        </div>
        <aside className="sf-summary">
          {cart.items.map((i) => (
            <div className="sf-line" key={i.key ?? i.productId}>
              <div className="sf-line-img"><Img src={i.image} alt="" /></div>
              <div><div className="sf-line-title">{i.title}</div>{i.variantTitle && <div className="sf-line-variant">{i.swatch && <span className="sf-line-dot" style={{ background: swatchBackground(i.swatch) }} />}{i.variantTitle}</div>}<div className="sf-muted">Cantidad: {i.quantity}</div></div>
              <div>{money(i.price * i.quantity, store.currency)}</div>
            </div>
          ))}
          <div className="sf-row"><span className="sf-muted">Subtotal</span><span>{money(cart.subtotal, store.currency)}</span></div>
          <div className="sf-row"><span className="sf-muted">Envío</span><span>{shipping ? money(shipping, store.currency) : 'Gratis'}</span></div>
          <div className="sf-row sf-row-total"><span>Total</span><span>{money(cart.subtotal + shipping, store.currency)}</span></div>
        </aside>
      </form>
    </div>
  );
}

export function ThankYou() {
  const { ctx, store } = useOutletContext();
  const order = useLocation().state?.order;
  return (
    <div className="sf-container">
      <div className="sf-confirm">
        <div className="sf-confirm-icon"><Check size={28} /></div>
        <h1 className="sf-h2">¡Gracias por tu compra!</h1>
        {order ? (
          <p className="sf-sub">Tu pedido <strong>#{order.number}</strong> por {money(order.total, store.currency)} se ha confirmado. Te enviaremos un email a {order.customer.email}.</p>
        ) : <p className="sf-sub">Tu pedido se ha confirmado.</p>}
        <div className="sf-actions" style={{ justifyContent: 'center' }}><Link className="sf-btn sf-btn-primary" to={ctx.href('/')}>Seguir comprando</Link></div>
      </div>
    </div>
  );
}
