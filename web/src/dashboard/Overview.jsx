import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, Package, Paintbrush, ShoppingCart, TrendingUp, Wallet } from 'lucide-react';
import { api } from '../lib/api.js';
import { money, date, ORDER_STATUS } from '../lib/format.js';
import { appUrl } from '../lib/env.js';

export default function Overview() {
  const { store } = useOutletContext();
  const navigate = useNavigate();
  const [s, setS] = useState(null);
  useEffect(() => { api(`/stores/${store.id}/stats`).then(setS); }, [store.id]);
  if (!s) return <div className="page-loader"><div className="spinner" /></div>;
  const max = Math.max(...s.days.map((d) => d.revenue), 1);
  const cur = store.currency;
  const last14 = s.days.reduce((a, d) => a + d.revenue, 0);

  return (
    <>
      <div className="page-head">
        <div><h1>Inicio</h1><p>Así va <strong>{store.name}</strong>.</p></div>
        <div className="row">
          <a className="btn" href={appUrl(`/s/${store.slug}`)} target="_blank" rel="noreferrer"><ArrowUpRight size={15} />Ver tienda</a>
          <Link className="btn btn-primary" to={`/app/${store.id}/builder`}><Paintbrush size={15} />Personalizar</Link>
        </div>
      </div>

      <div className="stats">
        <Stat icon={Wallet} label="Ventas totales" value={money(s.revenue, cur)} />
        <Stat icon={ShoppingCart} label="Pedidos" value={s.orders} />
        <Stat icon={TrendingUp} label="Ticket medio" value={money(s.avgOrder, cur)} />
        <Stat icon={Package} label="Productos" value={s.products} extra={s.lowStock > 0 && <span className="badge badge-warn" style={{ marginLeft: 'auto' }}>{s.lowStock} con poco stock</span>} />
      </div>

      <div className="grid-2">
        <div className="stack">
          <div className="card">
            <div className="card-head"><h3>Ventas · últimos 14 días</h3><span className="muted">{money(last14, cur)}</span></div>
            <div className="card-body">
              <div className="chart">
                {s.days.map((d) => (
                  <div key={d.day} className="chart-col">
                    <span className="tip">{date(d.day, { day: 'numeric', month: 'short' })} · {money(d.revenue, cur)}</span>
                    <div className="chart-bar" style={{ height: `${(d.revenue / max) * 100}%`, opacity: d.revenue ? 0.9 : 0.15 }} />
                    <span className="chart-day">{new Date(d.day).getDate()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h3>Pedidos recientes</h3><Link to={`/app/${store.id}/orders`} className="small muted">Ver todos</Link></div>
            {s.recent.length ? (
              <table className="table">
                <tbody>
                  {s.recent.map((o) => (
                    <tr key={o.id} className="clickable" onClick={() => navigate(`/app/${store.id}/orders/${o.id}`)}>
                      <td style={{ fontWeight: 500 }}>#{o.number}</td>
                      <td>{o.customer.name}</td>
                      <td className="muted">{date(o.createdAt)}</td>
                      <td><span className={`badge badge-${ORDER_STATUS[o.status]?.tone}`}>{ORDER_STATUS[o.status]?.label}</span></td>
                      <td className="num">{money(o.total, cur)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="empty"><ShoppingCart size={24} />Todavía no hay pedidos. ¡Comparte tu tienda!</div>}
          </div>
        </div>
        <div className="stack">
          <div className="card">
            <div className="card-head"><h3>Más vendidos</h3></div>
            <div className="card-body" style={{ gap: 12 }}>
              {s.top.length ? s.top.map((t, i) => (
                <div key={t.title} className="row">
                  <span className="muted small" style={{ width: 16 }}>{i + 1}</span>
                  <span className="grow truncate">{t.title}</span>
                  <span className="muted small">{t.qty} uds.</span>
                </div>
              )) : <span className="muted">Sin datos todavía.</span>}
            </div>
          </div>
          <div className="card card-pad" style={{ background: '#0a0a0a', color: '#fff', border: 0 }}>
            <Paintbrush size={20} />
            <h3 style={{ fontSize: 16, margin: '14px 0 6px' }}>Diseña sin límites</h3>
            <p style={{ color: '#a3a3a3', margin: '0 0 16px' }}>Arrastra secciones, cambia tipografías y colores y mira el resultado en móvil al instante.</p>
            <Link className="btn btn-sm" style={{ background: '#fff', color: '#111', border: 0 }} to={`/app/${store.id}/builder`}>Abrir editor</Link>
          </div>
          {s.lowStock > 0 && (
            <div className="card card-pad row" style={{ alignItems: 'flex-start' }}>
              <AlertTriangle size={18} color="var(--warn)" />
              <div><strong>Stock bajo</strong><p className="muted" style={{ margin: '4px 0 0' }}>{s.lowStock} productos tienen 5 unidades o menos. <Link to={`/app/${store.id}/products`}>Revisar</Link></p></div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function Stat({ icon: I, label, value, extra }) {
  return (
    <div className="card stat">
      <div className="stat-label"><I size={15} />{label}{extra}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}
