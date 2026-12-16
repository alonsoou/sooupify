import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck, RefreshCw, ShieldCheck, Leaf, Heart, Star, Gift, Clock, Sparkles, Package, Globe, Award, Zap, Smile, Lock, Phone,
  Plus, Minus as MinusIcon, ShoppingBag, ImageOff,
} from 'lucide-react';
import { money } from '../lib/format.js';
import { swatchBackground } from '../../../server/src/variants.js';
import { BLOCKS, resolveBlock } from './registry.js';

export const ICONS = { truck: Truck, refresh: RefreshCw, shield: ShieldCheck, leaf: Leaf, heart: Heart, star: Star, gift: Gift, clock: Clock, sparkles: Sparkles, package: Package, globe: Globe, award: Award, zap: Zap, smile: Smile, lock: Lock, phone: Phone };

/* ---------------- helpers ---------------- */

/** Link that resolves store-relative paths and is inert in the editor. */
export function SLink({ to, ctx, className, children, style }) {
  if (!to) return <span className={className} style={style}>{children}</span>;
  if (ctx.mode === 'edit') return <a className={className} style={style} href="#" onClick={(e) => e.preventDefault()}>{children}</a>;
  if (/^(https?:|mailto:|tel:)/.test(to)) return <a className={className} style={style} href={to} target="_blank" rel="noopener noreferrer">{children}</a>;
  if (to.startsWith('#')) return <a className={className} style={style} href={to}>{children}</a>;
  return <Link className={className} style={style} to={ctx.href(to)}>{children}</Link>;
}

function Btn({ text, to, ctx, variant = 'primary' }) {
  if (!text) return null;
  return <SLink to={to || '#'} ctx={ctx} className={`sf-btn sf-btn-${variant}`}>{text}</SLink>;
}

/** Tiny safe markdown: **bold**, *italic*, [text](url). Returns React nodes. */
function inline(text, ctx) {
  const out = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0; let m; let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[2]) out.push(<strong key={k++}>{m[2]}</strong>);
    else if (m[3]) out.push(<em key={k++}>{m[3]}</em>);
    else out.push(<SLink key={k++} to={m[5]} ctx={ctx} className="sf-link">{m[4]}</SLink>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
export const Paragraphs = ({ text = '', ctx }) =>
  text.split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{inline(p, ctx).flatMap((n, j) => (typeof n === 'string' ? n.split('\n').flatMap((l, x) => (x ? [<br key={`${j}-${x}`} />, l] : [l])) : [n]))}</p>);

export function Img({ src, alt = '', className, style }) {
  const [err, setErr] = useState(false);
  useEffect(() => setErr(false), [src]);
  if (!src || err) return <div className={`sf-img-empty ${className || ''}`} style={style}><ImageOff size={22} strokeWidth={1.5} /></div>;
  return <img className={className} style={style} src={src} alt={alt} loading="lazy" onError={() => setErr(true)} />;
}

export function ProductCard({ p, ctx, style = 'minimal' }) {
  const cur = ctx.store?.currency;
  const sale = p.compareAtPrice && p.compareAtPrice > p.price;
  const soldOut = p.trackStock && p.stock <= 0;
  // Pointing at a colour swatch previews that colour's photo; the link then opens the product with it selected.
  const [color, setColor] = useState(null);
  const ci = p.options?.findIndex((o) => o.display === 'swatch') ?? -1;
  const pick = color != null && ci >= 0
    ? p.variants.find((v) => v.values[ci] === color && (!p.trackStock || v.stock > 0)) || p.variants.find((v) => v.values[ci] === color)
    : null;
  const image = pick?.image || p.images?.[0];
  return (
    <SLink to={`/products/${p.slug}${pick ? `?variant=${pick.id}` : ''}`} ctx={ctx} className={`sf-card sf-card-${style}`}>
      <div className="sf-card-media">
        <Img src={image} alt={p.title} />
        {!pick && p.images?.[1] && <Img className="sf-card-alt" src={p.images[1]} alt="" />}
        {sale && !soldOut && <span className="sf-badge">Oferta</span>}
        {soldOut && <span className="sf-badge sf-badge-muted">Agotado</span>}
      </div>
      <div className="sf-card-body">
        <div className="sf-card-title">{p.title}</div>
        <div className="sf-price">
          <span>{p.priceVaries ? 'Desde ' : ''}{money(p.price, cur)}</span>
          {sale && <s>{money(p.compareAtPrice, cur)}</s>}
        </div>
        <CardOptions p={p} ci={ci} color={color} onColor={setColor} />
      </div>
    </SLink>
  );
}

/** Under a product card: colour swatches (interactive) or the first option's values as small chips. */
function CardOptions({ p, ci, color, onColor }) {
  if (ci >= 0) {
    const opt = p.options[ci];
    const MAX = 6;
    return (
      <div className="sf-card-swatches" onMouseLeave={() => onColor(null)}>
        {opt.values.slice(0, MAX).map((v) => (
          <span key={v} role="img" aria-label={v} title={v} className={color === v ? 'on' : ''}
            onMouseEnter={() => onColor(v)} onFocus={() => onColor(v)}>
            <i style={{ background: swatchBackground(opt.swatches?.[v]) }} />
          </span>
        ))}
        {opt.values.length > MAX && <em>+{opt.values.length - MAX}</em>}
        <small>{color || `${opt.values.length} ${opt.values.length === 1 ? 'color' : 'colores'}`}</small>
      </div>
    );
  }
  const first = p.options?.[0];
  if (!first) return null;
  const MAX = 5;
  return (
    <div className="sf-card-chips" aria-label={first.name}>
      {first.values.slice(0, MAX).map((v) => <span key={v}>{v}</span>)}
      {first.values.length > MAX && <em>+{first.values.length - MAX}</em>}
    </div>
  );
}

function SectionHead({ title, subtitle, align = 'center' }) {
  if (!title && !subtitle) return null;
  return (
    <div className={`sf-head sf-align-${align}`}>
      {title && <h2 className="sf-h2">{title}</h2>}
      {subtitle && <p className="sf-sub">{subtitle}</p>}
    </div>
  );
}

/* ---------------- blocks ---------------- */

const R = {};

R.announcement = ({ p, ctx }) => (
  <div className="sf-announce"><SLink to={p.link} ctx={ctx}>{p.text}</SLink></div>
);

R.hero = ({ p, ctx }) => {
  const content = (
    <div className="sf-hero-copy">
      {p.eyebrow && <div className="sf-eyebrow">{p.eyebrow}</div>}
      <h1 className="sf-h1">{p.heading}</h1>
      {p.subheading && <p className="sf-lead">{p.subheading}</p>}
      {(p.buttonText || p.secondaryText) && (
        <div className="sf-actions">
          <Btn text={p.buttonText} to={p.buttonLink} ctx={ctx} />
          <Btn text={p.secondaryText} to={p.secondaryLink} ctx={ctx} variant="ghost" />
        </div>
      )}
    </div>
  );
  if (p.layout === 'overlay') {
    return (
      <div className={`sf-hero sf-hero-overlay sf-h-${p.height}`}>
        <Img className="sf-hero-bg" src={p.image} alt="" />
        <div className="sf-hero-shade" style={{ opacity: p.overlay / 100 }} />
        {content}
      </div>
    );
  }
  if (p.layout === 'center') return <div className={`sf-hero sf-hero-center sf-h-${p.height}`}>{content}</div>;
  return (
    <div className={`sf-hero sf-hero-split sf-h-${p.height}`}>
      {content}
      <div className="sf-hero-media"><Img src={p.image} alt="" /></div>
    </div>
  );
};

R.heading = ({ p }) => {
  const Tag = p.size === 'xl' ? 'h1' : 'h2';
  return (
    <div className={`sf-align-${p.align}`}>
      <Tag className={`sf-title sf-title-${p.size}`}>{p.text}</Tag>
      {p.subtitle && <p className="sf-sub">{p.subtitle}</p>}
    </div>
  );
};

R.richtext = ({ p, ctx }) => <div className={`sf-prose sf-prose-${p.size} sf-align-${p.align}`}><Paragraphs text={p.text} ctx={ctx} /></div>;

R.image = ({ p, ctx }) => (
  <figure className="sf-figure">
    <SLink to={p.link} ctx={ctx}><Img className={`sf-ratio sf-ratio-${p.aspect}`} src={p.src} alt={p.alt} /></SLink>
    {p.caption && <figcaption>{p.caption}</figcaption>}
  </figure>
);

R.imageText = ({ p, ctx }) => (
  <div className={`sf-split ${p.imagePosition === 'right' ? 'sf-split-rev' : ''}`}>
    <Img className="sf-split-img" src={p.image} alt="" />
    <div className="sf-split-copy">
      {p.eyebrow && <div className="sf-eyebrow">{p.eyebrow}</div>}
      <h2 className="sf-h2">{p.heading}</h2>
      <div className="sf-prose"><Paragraphs text={p.text} ctx={ctx} /></div>
      {p.buttonText && <div className="sf-actions"><Btn text={p.buttonText} to={p.buttonLink} ctx={ctx} variant="outline" /></div>}
    </div>
  </div>
);

R.productGrid = ({ p, ctx }) => {
  let list = ctx.products || [];
  if (p.source === 'sale') list = list.filter((x) => x.compareAtPrice > x.price);
  if (p.source === 'category' && p.category) list = list.filter((x) => x.category === p.category);
  list = list.slice(0, p.limit);
  return (
    <>
      <SectionHead title={p.title} subtitle={p.subtitle} />
      {list.length ? (
        <div className="sf-grid" style={{ '--cols': p.columns }}>
          {list.map((x) => <ProductCard key={x.id} p={x} ctx={ctx} style={p.cardStyle} />)}
        </div>
      ) : (
        <div className="sf-empty">Aún no hay productos que mostrar aquí.</div>
      )}
      {p.showButton && list.length > 0 && <div className="sf-center sf-mt"><Btn text="Ver todo" to="/products" ctx={ctx} variant="outline" /></div>}
    </>
  );
};

R.featuredProduct = ({ p, ctx }) => {
  const prod = (ctx.products || []).find((x) => x.id === p.productId) || ctx.products?.[0];
  if (!prod) return <div className="sf-empty">Selecciona un producto en el panel de ajustes.</div>;
  const sale = prod.compareAtPrice > prod.price;
  return (
    <div className={`sf-split ${p.imagePosition === 'right' ? 'sf-split-rev' : ''}`}>
      <Img className="sf-split-img sf-ratio-square" src={prod.images?.[0]} alt={prod.title} />
      <div className="sf-split-copy">
        {p.eyebrow && <div className="sf-eyebrow">{p.eyebrow}</div>}
        <h2 className="sf-h2">{prod.title}</h2>
        <div className="sf-price sf-price-lg"><span>{prod.priceVaries ? 'Desde ' : ''}{money(prod.price, ctx.store?.currency)}</span>{sale && <s>{money(prod.compareAtPrice, ctx.store?.currency)}</s>}</div>
        <div className="sf-prose"><Paragraphs text={prod.description} ctx={ctx} /></div>
        <div className="sf-actions">
          {prod.variants?.length ? (
            <SLink to={`/products/${prod.slug}`} ctx={ctx} className="sf-btn sf-btn-primary"><ShoppingBag size={16} /> Elegir opciones</SLink>
          ) : (
            <button className="sf-btn sf-btn-primary" onClick={() => ctx.mode !== 'edit' && ctx.addToCart?.(prod)}>
              <ShoppingBag size={16} /> Añadir al carrito
            </button>
          )}
          <SLink to={`/products/${prod.slug}`} ctx={ctx} className="sf-btn sf-btn-ghost">Ver detalles</SLink>
        </div>
      </div>
    </div>
  );
};

R.features = ({ p }) => (
  <>
    <SectionHead title={p.title} />
    <div className={`sf-features sf-align-${p.layout}`} style={{ '--cols': p.columns }}>
      {p.items.map((it, i) => {
        const Icon = ICONS[it.icon] || Star;
        return (
          <div key={i} className="sf-feature">
            <div className="sf-feature-icon"><Icon size={22} strokeWidth={1.6} /></div>
            <div className="sf-feature-title">{it.title}</div>
            <p className="sf-feature-text">{it.text}</p>
          </div>
        );
      })}
    </div>
  </>
);

R.testimonials = ({ p }) => (
  <>
    <SectionHead title={p.title} />
    <div className="sf-quotes">
      {p.items.map((it, i) => (
        <figure key={i} className="sf-quote">
          {it.rating > 0 && <div className="sf-stars">{'★'.repeat(it.rating)}<span>{'★'.repeat(5 - it.rating)}</span></div>}
          <blockquote>“{it.quote}”</blockquote>
          <figcaption><strong>{it.author}</strong>{it.role && <span> · {it.role}</span>}</figcaption>
        </figure>
      ))}
    </div>
  </>
);

R.gallery = ({ p, ctx }) => (
  <div className="sf-gallery" style={{ '--cols': p.columns }}>
    {p.items.map((it, i) => (
      <SLink key={i} to={it.link} ctx={ctx}><Img className={`sf-ratio sf-ratio-${p.aspect}`} src={it.src} alt="" /></SLink>
    ))}
  </div>
);

function FaqItem({ q, a, ctx }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`sf-faq-item ${open ? 'open' : ''}`}>
      <button className="sf-faq-q" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{q}</span>{open ? <MinusIcon size={18} /> : <Plus size={18} />}
      </button>
      {open && <div className="sf-faq-a sf-prose"><Paragraphs text={a} ctx={ctx} /></div>}
    </div>
  );
}
R.faq = ({ p, ctx }) => (
  <div className="sf-narrow">
    <SectionHead title={p.title} />
    <div className="sf-faq">{p.items.map((it, i) => <FaqItem key={i} {...it} ctx={ctx} />)}</div>
  </div>
);

R.cta = ({ p, ctx }) => (
  <div className={`sf-cta sf-align-${p.align}`}>
    <h2 className="sf-h2">{p.heading}</h2>
    {p.text && <p className="sf-lead">{p.text}</p>}
    <div className="sf-actions"><Btn text={p.buttonText} to={p.buttonLink} ctx={ctx} variant="invert" /></div>
  </div>
);

function Newsletter({ p, ctx }) {
  const [done, setDone] = useState(false);
  return (
    <div className="sf-newsletter sf-center">
      <h2 className="sf-h2">{p.heading}</h2>
      {p.text && <p className="sf-sub">{p.text}</p>}
      {done ? <p className="sf-success">{p.success}</p> : (
        <form className="sf-inline-form" onSubmit={(e) => { e.preventDefault(); if (ctx.mode !== 'edit') setDone(true); }}>
          <input className="sf-input" type="email" required placeholder={p.placeholder} aria-label={p.placeholder} />
          <button className="sf-btn sf-btn-primary" type="submit">{p.buttonText}</button>
        </form>
      )}
    </div>
  );
}
R.newsletter = Newsletter;

R.logos = ({ p }) => (
  <div className="sf-logos-wrap">
    {p.title && <div className="sf-eyebrow sf-center">{p.title}</div>}
    <div className="sf-logos">
      {p.items.map((it, i) => (it.image ? <img key={i} src={it.image} alt={it.text} /> : <span key={i}>{it.text}</span>))}
    </div>
  </div>
);

function Countdown({ p, ctx }) {
  const end = useMemo(() => (p.endsAt ? new Date(p.endsAt).getTime() : Date.now() + 3 * 864e5), [p.endsAt]);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.max(0, end - now);
  const parts = [[Math.floor(left / 864e5), 'días'], [Math.floor(left / 36e5) % 24, 'horas'], [Math.floor(left / 6e4) % 60, 'min'], [Math.floor(left / 1e3) % 60, 'seg']];
  return (
    <div className="sf-countdown sf-center">
      <h2 className="sf-h2">{p.heading}</h2>
      {p.text && <p className="sf-sub">{p.text}</p>}
      <div className="sf-timer">{parts.map(([n, l]) => <div key={l}><strong>{String(n).padStart(2, '0')}</strong><span>{l}</span></div>)}</div>
      <div className="sf-actions"><Btn text={p.buttonText} to={p.buttonLink} ctx={ctx} /></div>
    </div>
  );
}
R.countdown = Countdown;

function embedUrl(url = '') {
  const yt = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = /vimeo\.com\/(\d+)/.exec(url);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}
R.video = ({ p, ctx }) => {
  const src = embedUrl(p.url);
  return (
    <div>
      {p.title && <SectionHead title={p.title} />}
      <div className="sf-video">
        {src ? <iframe src={src} title={p.title || 'Vídeo'} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen style={ctx.mode === 'edit' ? { pointerEvents: 'none' } : undefined} />
          : <div className="sf-empty">Pega una URL de YouTube o Vimeo.</div>}
      </div>
    </div>
  );
};

R.spacer = ({ p }) => <div style={{ height: p.height }} />;
R.divider = ({ p }) => <hr className="sf-divider" style={{ borderTopWidth: p.thickness, width: `${p.width}%` }} />;

/* ---------------- section wrapper ---------------- */

const PAD = { none: 0, sm: 24, md: 48, lg: 80, xl: 128 };

function useReveal(enabled) {
  const ref = useRef(null);
  const [shown, setShown] = useState(!enabled);
  useEffect(() => {
    if (!enabled || !ref.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [enabled]);
  return [ref, shown];
}

export function BlockView({ block, ctx }) {
  const b = resolveBlock(block);
  const animate = ctx.mode !== 'edit' && b?.style.animation !== 'none';
  const [ref, shown] = useReveal(animate);
  if (!b) return null;
  const Comp = R[b.type];
  const s = b.style;
  const style = { '--pad': `${PAD[s.paddingY] ?? 80}px` };
  const cls = ['sf-section', `sf-type-${b.type}`, `sf-w-${s.width}`];
  if (s.background === 'surface') style.background = 'var(--sf-surface)';
  if (s.background === 'primary') { style.background = 'var(--sf-primary)'; style.color = 'var(--sf-on-primary)'; cls.push('sf-on-primary'); }
  if (s.background === 'custom') style.background = s.bgColor;
  if (s.background === 'image' && s.bgImage) { style.backgroundImage = `url("${encodeURI(s.bgImage)}")`; style.backgroundSize = 'cover'; style.backgroundPosition = 'center'; }
  if (s.textColor) { style.color = s.textColor; cls.push('sf-custom-color'); }
  if (s.radius) { style.borderRadius = s.radius; cls.push('sf-rounded'); }
  if (s.hideMobile) cls.push('sf-hide-mobile');
  if (s.hideDesktop) cls.push('sf-hide-desktop');
  if (animate) cls.push(`sf-anim-${s.animation}`, shown ? 'sf-in' : '');
  return (
    <section ref={ref} id={s.anchor || undefined} className={cls.join(' ')} style={style}>
      <div className="sf-container">{Comp ? <Comp p={b.props} ctx={ctx} /> : null}</div>
    </section>
  );
}

export function BlockList({ blocks, ctx }) {
  return blocks.filter((b) => BLOCKS[b.type]).map((b) => <BlockView key={b.id} block={b} ctx={ctx} />);
}
