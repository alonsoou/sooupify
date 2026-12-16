import { Link } from 'react-router-dom';
import {
  ArrowRight, Check, CreditCard, LayoutGrid, MousePointer2, Package, Palette, Smartphone, Sparkles, Undo2, Zap,
} from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { DEMO } from '../lib/env.js';
import { appUrl } from '../lib/env.js';

export function Brand({ to = '/' }) {
  return (
    <Link to={to} className="brand">
      <span className="brand-mark">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M17 7.5C16 5.5 14 4.5 12 4.5c-3 0-5 1.6-5 3.8 0 5 10 2.8 10 7.6 0 2.3-2.2 3.6-5 3.6-2.4 0-4.4-1-5.3-3" /></svg>
      </span>
      Sooupify
    </Link>
  );
}

function EditorMock() {
  const sk = (w, h = 8, c = '#e9e9e9') => <i style={{ display: 'block', width: w, height: h, background: c, borderRadius: 4 }} />;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr 200px', height: 460, fontSize: 11 }}>
      <div style={{ background: '#fff', borderRight: '1px solid #eee', padding: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, alignContent: 'start' }}>
        {[LayoutGrid, Sparkles, Package, Palette, Smartphone, Zap, CreditCard, MousePointer2].map((I, i) => (
          <div key={i} style={{ border: '1px solid #eee', borderRadius: 8, padding: '12px 0', display: 'grid', justifyItems: 'center', gap: 6 }}>
            <I size={16} strokeWidth={1.6} />{sk(36, 5)}
          </div>
        ))}
      </div>
      <div style={{ padding: 18, background: '#f0f0f0' }}>
        <div style={{ background: '#faf7f2', borderRadius: 6, height: '100%', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid #eee' }}>
            <b style={{ fontFamily: 'Georgia, serif', fontSize: 15 }}>Atelier</b>
            <div style={{ display: 'flex', gap: 14 }}>{sk(36, 6, '#d6d0c6')}{sk(36, 6, '#d6d0c6')}{sk(36, 6, '#d6d0c6')}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, padding: 24, outline: '2px solid #4f46e5', outlineOffset: -2, position: 'relative' }}>
            <span style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', background: '#4f46e5', color: '#fff', padding: '2px 10px', borderRadius: '0 0 6px 6px', fontWeight: 600 }}>Hero</span>
            <div style={{ display: 'grid', gap: 10, alignContent: 'center' }}>
              {sk('40%', 6, '#c2a383')}
              <div style={{ fontFamily: 'Georgia, serif', fontSize: 26, lineHeight: 1.1, letterSpacing: '-.02em' }}>La elegancia está en lo esencial</div>
              {sk('80%', 6, '#d6d0c6')}{sk('60%', 6, '#d6d0c6')}
              <div style={{ background: '#1c1917', color: '#fff', width: 96, height: 28, display: 'grid', placeItems: 'center', marginTop: 6 }}>Comprar</div>
            </div>
            <div style={{ background: 'linear-gradient(160deg,#e9ddcc,#cdb69a)', height: 200, borderRadius: '100px 100px 0 0' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, padding: '8px 24px' }}>
            {['#e8e1d6', '#dfe3e8', '#efe4dc', '#e3e8df'].map((c) => <div key={c} style={{ background: c, height: 90, borderRadius: 4 }} />)}
          </div>
        </div>
      </div>
      <div style={{ background: '#fff', borderLeft: '1px solid #eee', padding: 14, display: 'grid', gap: 12, alignContent: 'start' }}>
        <div style={{ display: 'flex', gap: 10, borderBottom: '1px solid #eee', paddingBottom: 8, fontWeight: 600 }}><span>Contenido</span><span style={{ color: '#aaa' }}>Estilo</span><span style={{ color: '#aaa' }}>Avanzado</span></div>
        {[1, 2, 3].map((i) => <div key={i} style={{ display: 'grid', gap: 6 }}>{sk(60, 6)}<div style={{ border: '1px solid #e5e5e5', borderRadius: 6, height: 26 }} /></div>)}
        <div style={{ display: 'flex', background: '#f2f2f2', borderRadius: 6, padding: 3, gap: 2 }}>{['S', 'M', 'L'].map((x, i) => <span key={x} style={{ flex: 1, textAlign: 'center', padding: 4, borderRadius: 4, background: i === 1 ? '#fff' : 'none' }}>{x}</span>)}</div>
        <div style={{ display: 'flex', gap: 6 }}>{['#1c1917', '#faf7f2', '#c2a383', '#f0ebe3'].map((c) => <span key={c} style={{ width: 26, height: 26, borderRadius: 6, background: c, border: '1px solid #e5e5e5' }} />)}</div>
      </div>
    </div>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const cta = user ? '/app' : '/register';
  return (
    <div className="landing">
      <header className="l-nav">
        <Brand />
        <nav><a href="#editor">Editor</a><a href="#features">Funciones</a><a href="#pricing">Precios</a></nav>
        <div className="row">
          {user ? <Link className="btn btn-primary" to="/app">Ir al panel</Link> : (
            <>
              <Link className="btn btn-ghost" to="/login">Iniciar sesión</Link>
              <Link className="btn btn-primary" to="/register">Empezar gratis</Link>
            </>
          )}
        </div>
      </header>

      <section className="l-hero">
        {DEMO
          ? <div className="l-pill"><b>Demo en vivo</b> Pruébalo todo: tus datos se guardan solo en este navegador</div>
          : <div className="l-pill"><b>Nuevo</b> Editor visual con vista móvil en tiempo real</div>}
        <h1>Tu tienda online,<br /><em>diseñada a tu manera.</em></h1>
        <p>Sooupify une la potencia de una plataforma de e‑commerce con la libertad de un constructor visual. Sin código, sin plantillas rígidas.</p>
        <div className="l-cta">
          <Link className="btn btn-primary btn-lg" to={cta}>Crear mi tienda gratis <ArrowRight size={16} /></Link>
          <a className="btn btn-lg" href={appUrl('/s/tempo')} target="_blank" rel="noreferrer">Ver tienda de ejemplo</a>
        </div>
      </section>

      <div className="l-shot" id="editor"><div className="l-shot-frame"><EditorMock /></div></div>

      <section className="l-section">
        <h2>Lo mejor de los dos mundos.</h2>
        <p>Toda la gestión de una tienda profesional y la libertad creativa de un editor de arrastrar y soltar, en un solo lugar.</p>
        <div className="l-split">
          <div className="l-panel">
            <Package size={22} />
            <h3>Gestión de comercio</h3>
            <p className="muted" style={{ margin: 0 }}>Todo lo que necesitas para vender desde el primer día.</p>
            <ul>
              {['Variantes: tallas, colores, correas y más', 'Catálogo con imágenes, ofertas y categorías', 'Inventario y alertas de stock bajo', 'Pedidos con estados y datos de cliente', 'Checkout optimizado y carrito lateral', 'Panel con ventas y productos top'].map((t) => <li key={t}><Check size={16} />{t}</li>)}
            </ul>
          </div>
          <div className="l-panel l-dark">
            <Palette size={22} />
            <h3>Diseño sin límites</h3>
            <p style={{ margin: 0, color: '#a3a3a3' }}>Un editor visual pensado para personas, no para programadores.</p>
            <ul>
              {['18 widgets: hero, galerías, FAQ, cuenta atrás…', 'Arrastra y suelta con vista previa en vivo', 'Contenido, estilo y opciones avanzadas por sección', 'Temas globales: colores, tipografías y esquinas', 'Vista escritorio, tablet y móvil'].map((t) => <li key={t}><Check size={16} />{t}</li>)}
            </ul>
          </div>
        </div>
        <div className="l-features" id="features">
          {[
            [MousePointer2, 'Arrastrar y soltar', 'Coloca cualquier sección exactamente donde la quieres y reordénala en segundos.'],
            [Smartphone, 'Responsive real', 'Cada widget se adapta solo. Previsualiza en móvil antes de publicar.'],
            [Undo2, 'Deshacer ilimitado', 'Experimenta sin miedo con historial, atajos de teclado y guardado seguro.'],
            [Palette, 'Temas globales', '8 paletas y 12 tipografías listas para usar, o crea la tuya.'],
            [Zap, 'Rápida por defecto', 'Tiendas ligeras, imágenes diferidas y animaciones sutiles.'],
            [CreditCard, 'Lista para vender', 'Carrito, checkout y gestión de pedidos integrados desde el primer minuto.'],
          ].map(([I, t, d]) => <div className="l-feature" key={t}><I size={22} strokeWidth={1.6} /><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </section>

      <section className="l-section" id="pricing" style={{ paddingTop: 0 }}>
        <h2>Precios sencillos y accesibles.</h2>
        <p>Empieza gratis. Crece cuando tu negocio crezca.</p>
        <div className="l-pricing">
          {[
            ['Inicio', '$0', 'Para probar y lanzar', ['1 tienda', 'Hasta 25 productos', 'Editor visual completo', 'Subdominio Sooupify'], false],
            ['Pro', '$249', 'Para negocios en marcha', ['3 tiendas', 'Productos ilimitados', 'Dominio propio', 'Sin marca Sooupify', 'Soporte prioritario'], true],
            ['Escala', '$699', 'Para equipos y marcas', ['Tiendas ilimitadas', 'Usuarios del equipo', 'Analítica avanzada', 'API y webhooks'], false],
          ].map(([n, p, d, feats, hl]) => (
            <div key={n} className={`l-price ${hl ? 'hl' : ''}`}>
              <div><strong>{n}</strong><div className="muted">{d}</div></div>
              <div><span className="amount">{p}</span><span className="muted"> MXN/mes</span></div>
              <ul>{feats.map((f) => <li key={f}><Check size={15} />{f}</li>)}</ul>
              <Link className={`btn btn-block ${hl ? 'btn-primary' : ''}`} to={cta}>Empezar</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="l-final">
        <h2>Tu próxima tienda empieza hoy.</h2>
        <p>Crea una cuenta, elige una plantilla y publica en minutos.</p>
        <Link className="btn btn-lg" style={{ background: '#fff', color: '#111', border: 0 }} to={cta}>Crear mi tienda <ArrowRight size={16} /></Link>
      </section>
      <footer className="l-foot"><span>© {new Date().getFullYear()} Sooupify</span><span>Hecho para pequeños negocios</span></footer>
    </div>
  );
}
