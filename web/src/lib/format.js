const LOCALES = { MXN: 'es-MX', USD: 'en-US', EUR: 'es-ES', COP: 'es-CO', ARS: 'es-AR', CLP: 'es-CL', PEN: 'es-PE', GBP: 'en-GB' };
export const CURRENCIES = Object.keys(LOCALES);

const formatters = new Map();
// Whole amounts drop the decimals ($5,499); others keep two ($5,499.50).
export function money(cents, currency = 'MXN') {
  const whole = Math.round(cents || 0) % 100 === 0;
  const key = `${currency}:${whole}`;
  if (!formatters.has(key)) {
    formatters.set(key, new Intl.NumberFormat(LOCALES[currency] || 'es-MX', {
      style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2,
    }));
  }
  return formatters.get(key).format((cents || 0) / 100);
}
// Accepts "5499", "5,499.50", "5499,50" and "$5,499".
export function toCents(v) {
  let s = String(v ?? '').replace(/[^\d.,-]/g, '');
  if (s.includes('.') && s.includes(',')) s = s.lastIndexOf('.') > s.lastIndexOf(',') ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.');
  else if (/,\d{3}(,|$)/.test(s)) s = s.replace(/,/g, '');
  else s = s.replace(',', '.');
  return Math.round(parseFloat(s) * 100) || 0;
}
export const fromCents = (c) => (c == null ? '' : (c / 100).toFixed(2));

export function date(iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  return new Date(iso.replace(' ', 'T') + (iso.endsWith('Z') ? '' : 'Z')).toLocaleDateString('es-MX', opts);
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
