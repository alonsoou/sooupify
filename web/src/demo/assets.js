// Inline SVG placeholders, so sample content needs no server in demo mode.
import { placeholderSvg } from '../../../server/src/placeholder.js';

export const placeholderDataUrl = (query) => `data:image/svg+xml,${encodeURIComponent(placeholderSvg(query))}`;

/** Replace server placeholder URLs anywhere inside a value with inline SVGs. */
export function fixAssets(v) {
  if (typeof v === 'string') return v.startsWith('/api/placeholder') ? placeholderDataUrl(v.split('?')[1] || '') : v;
  if (Array.isArray(v)) return v.map(fixAssets);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fixAssets(x)]));
  return v;
}
