// Inline SVG placeholders, so sample content needs no server in demo mode.
export function placeholderDataUrl(query) {
  const q = new URLSearchParams(query);
  const h = Math.min(360, Math.max(0, parseInt(q.get('h') ?? '210', 10) || 0));
  const hero = q.get('t') === 'hero';
  const bg = `hsl(${h} 30% ${hero ? 88 : 93}%)`;
  const fg = `hsl(${h} 35% ${hero ? 62 : 70}%)`;
  const fg2 = `hsl(${(h + 20) % 360} 30% 80%)`;
  const shapes = {
    circle: `<circle cx="400" cy="430" r="190" fill="${fg}"/><ellipse cx="400" cy="660" rx="200" ry="22" fill="${fg2}" opacity=".6"/>`,
    arch: `<path d="M250 680V400a150 150 0 0 1 300 0v280z" fill="${fg}"/><circle cx="560" cy="300" r="60" fill="${fg2}"/>`,
    square: `<rect x="230" y="260" width="340" height="340" rx="24" fill="${fg}" transform="rotate(-8 400 430)"/><circle cx="560" cy="250" r="50" fill="${fg2}"/>`,
    blob: `<path d="M420 220c120 10 200 110 190 230s-110 220-230 210-200-120-180-240 100-210 220-200z" fill="${fg}"/><circle cx="260" cy="260" r="40" fill="${fg2}"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice"><rect width="800" height="800" fill="${bg}"/>${shapes[q.get('s')] || shapes.circle}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
/** Replace server placeholder URLs anywhere inside a value with inline SVGs. */
export function fixAssets(v) {
  if (typeof v === 'string') return v.startsWith('/api/placeholder') ? placeholderDataUrl(v.split('?')[1] || '') : v;
  if (Array.isArray(v)) return v.map(fixAssets);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fixAssets(x)]));
  return v;
}

