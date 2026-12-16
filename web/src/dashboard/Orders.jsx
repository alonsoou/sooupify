import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ChevronLeft, Mail, MapPin, Phone, ShoppingCart } from 'lucide-react';
import { api } from '../lib/api.js';
import { dateTime, money, ORDER_STATUS } from '../lib/format.js';
import { useToast } from '../ui/ui.jsx';

export function OrderList() {
  const { store } = useOutletContext();
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [status, setStatus] = useState('');
  useEffect(() => { setList(null); api(`/stores/${store.id}/orders${status ? `?status=${status}` : ''}`).then((d) => setList(d.orders)); }, [store.id, status]);
  return (
    <>
      <div className="page-head"><div><h1>Pedidos</h1><p>Gestiona y prepara los pedidos de tus clientes.</p></div></div>
      <div className="card">
        <div className="toolbar">
          <div className="tabs">
            <button className={!status ? 'on' : ''} onClick={() => setStatus('')}>Todos</button>
            {Object.entries(ORDER_STATUS).map(([k, v]) => <button key={k} className={status === k ? 'on' : ''} onClick={() => setStatus(k)}>{v.label}</button>)}
          </div>
        </div>
        {!list ? <div className="page-loader" style={{ minHeight: 200 }}><div className="spinner" /></div> : list.length === 0 ? (
          <div className="empty"><ShoppingCart size={28} />No hay pedidos {status && 'con este estado'}.</div>
        ) : (
          <table className="table">
            <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Estado</th><th>Artículos</th><th className="num">Total</th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id} className="clickable" onClick={() => navigate(o.id)}>
                  <td style={{ fontWeight: 500 }}>#{o.number}</td>
                  <td className="muted">{dateTime(o.createdAt)}</td>
                  <td>{o.customer.name}</td>
                  <td><span className={`badge badge-${ORDER_STATUS[o.status]?.tone}`}>{ORDER_STATUS[o.status]?.label}</span></td>
                  <td className="muted">{o.items.reduce((a, i) => a + i.quantity, 0)}</td>
                  <td className="num">{money(o.total, store.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

export function OrderDetail() {
  const { store } = useOutletContext();
  const { orderId } = useParams();
  const toast = useToast();
  const [o, setO] = useState(null);
  useEffect(() => { api(`/stores/${store.id}/orders/${orderId}`).then((d) => setO(d.order)); }, [store.id, orderId]);
  if (!o) return <div className="page-loader"><div className="spinner" /></div>;
  const setStatus = async (status) => {
    const { order } = await api(`/stores/${store.id}/orders/${o.id}`, { method: 'PATCH', body: { status } });
    setO(order); toast(`Pedido marcado como ${ORDER_STATUS[status].label.toLowerCase()}`);
  };
  const c = o.customer;
  return (
    <>
      <div className="page-head">
        <div>
          <Link to={`/app/${store.id}/orders`} className="back"><ChevronLeft size={15} />Pedidos</Link>
          <div className="row"><h1>Pedido #{o.number}</h1><span className={`badge badge-${ORDER_STATUS[o.status]?.tone}`}>{ORDER_STATUS[o.status]?.label}</span></div>
          <p>{dateTime(o.createdAt)}</p>
        </div>
        <div className="row">
          {o.status === 'paid' && <button className="btn btn-primary" onClick={() => setStatus('fulfilled')}>Marcar como enviado</button>}
          <select className="select" style={{ width: 170 }} value={o.status} onChange={(e) => setStatus(e.target.value)}>
            {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>
      <div className="grid-form">
        <div className="card">
          <div className="card-head"><h3>Artículos</h3></div>
          <table className="table">
            <tbody>
              {o.items.map((i) => (
                <tr key={`${i.productId}:${i.variantId || ''}`}>
                  <td><div className="row">{i.image ? <img className="thumb" src={i.image} alt="" /> : <div className="thumb" />}<div><div style={{ fontWeight: 500 }}>{i.title}</div>{i.variantTitle && <div className="small muted">{i.variantTitle}</div>}</div></div></td>
                  <td className="muted">{money(i.price, store.currency)} × {i.quantity}</td>
                  <td className="num">{money(i.price * i.quantity, store.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="card-body" style={{ borderTop: '1px solid var(--border)', gap: 8 }}>
            <div className="row"><span className="grow muted">Subtotal</span><span>{money(o.subtotal, store.currency)}</span></div>
            <div className="row"><span className="grow muted">Envío</span><span>{o.shipping ? money(o.shipping, store.currency) : 'Gratis'}</span></div>
            <div className="row" style={{ fontWeight: 600, fontSize: 15 }}><span className="grow">Total</span><span>{money(o.total, store.currency)}</span></div>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Cliente</h3></div>
          <div className="card-body" style={{ gap: 12 }}>
            <strong>{c.name}</strong>
            <div className="row muted"><Mail size={15} /><a href={`mailto:${c.email}`}>{c.email}</a></div>
            {c.phone && <div className="row muted"><Phone size={15} />{c.phone}</div>}
            <div className="row muted" style={{ alignItems: 'flex-start' }}><MapPin size={15} style={{ marginTop: 3 }} /><span>{c.address}<br />{c.zip} {c.city}<br />{c.country}</span></div>
          </div>
        </div>
      </div>
    </>
  );
}
