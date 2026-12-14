const LOCALES = { EUR: 'es-ES', USD: 'en-US', MXN: 'es-MX', COP: 'es-CO', ARS: 'es-AR', CLP: 'es-CL', PEN: 'es-PE', GBP: 'en-GB' };
export const CURRENCIES = Object.keys(LOCALES);

export function money(cents, currency = 'EUR') {
  return new Intl.NumberFormat(LOCALES[currency] || 'es-ES', { style: 'currency', currency }).format((cents || 0) / 100);
}
export const toCents = (v) => Math.round(parseFloat(String(v).replace(',', '.')) * 100) || 0;
export const fromCents = (c) => (c == null ? '' : (c / 100).toFixed(2));

export function date(iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  return new Date(iso.replace(' ', 'T') + (iso.endsWith('Z') ? '' : 'Z')).toLocaleDateString('es-ES', opts);
}
export function dateTime(iso) {
  return date(iso, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export const ORDER_STATUS = {
  pending: { label: 'Pendiente', tone: 'warn' },
  paid: { label: 'Pagado', tone: 'info' },
  fulfilled: { label: 'Enviado', tone: 'ok' },
  cancelled: { label: 'Cancelado', tone: 'muted' },
  refunded: { label: 'Reembolsado', tone: 'muted' },
};
