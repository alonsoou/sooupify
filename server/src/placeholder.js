// Generated SVG art for sample content. Environment-agnostic: used by the
// server endpoint (/api/placeholder) and inlined by the browser demo mode.
//   h = background hue · s = shape · t = 'hero' for softer, larger art · f = shape colour (hex, no #)
//   watch shape: c = case colour, k = strap colour, d = dial colour (hex, no #)

const hex = (v, def) => (/^[0-9a-f]{6}$/i.test(v || '') ? `#${v}` : def);

function watch(q, bg) {
  const c = hex(q.get('c'), '#c0c4c8');
  const k = hex(q.get('k'), '#2b2b2b');
  const d = hex(q.get('d'), '#f7f5f0');
  const darkDial = parseInt(d.slice(1, 3), 16) < 110;
  const ink = darkDial ? '#f2f2f2' : '#1b1b1b';
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    const r1 = i % 3 === 0 ? 112 : 120;
    const x1 = 400 + Math.sin(a) * r1; const y1 = 400 - Math.cos(a) * r1;
    const x2 = 400 + Math.sin(a) * 132; const y2 = 400 - Math.cos(a) * 132;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${ink}" stroke-width="${i % 3 === 0 ? 7 : 3.5}" stroke-linecap="round"/>`;
  }).join('');
  return `
    <rect x="330" y="40" width="140" height="230" rx="28" fill="${k}"/>
    <rect x="330" y="530" width="140" height="230" rx="28" fill="${k}"/>
    <rect x="352" y="60" width="96" height="190" rx="18" fill="#fff" opacity=".06"/>
    <rect x="352" y="550" width="96" height="190" rx="18" fill="#000" opacity=".06"/>
    <ellipse cx="400" cy="415" rx="182" ry="182" fill="#000" opacity=".12"/>
    <rect x="566" y="380" width="30" height="40" rx="8" fill="${c}"/>
    <circle cx="400" cy="400" r="178" fill="${c}"/>
    <circle cx="400" cy="400" r="178" fill="url(#shine)"/>
    <circle cx="400" cy="400" r="150" fill="${d}"/>
    <circle cx="400" cy="400" r="150" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3"/>
    ${ticks}
    <line x1="400" y1="400" x2="352" y2="318" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
    <line x1="400" y1="400" x2="478" y2="300" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
    <line x1="400" y1="430" x2="400" y2="282" stroke="${hex(q.get('a'), '#c0392b')}" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="400" cy="400" r="11" fill="${ink}"/>
    <defs><linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/>
    </linearGradient></defs>`;
}

export function placeholderSvg(query = '') {
  const q = query instanceof URLSearchParams ? query : new URLSearchParams(query);
  const h = Math.min(360, Math.max(0, parseInt(q.get('h') ?? '210', 10) || 0));
  const hero = q.get('t') === 'hero';
  const bg = `hsl(${h} ${q.get('s') === 'watch' ? 12 : 30}% ${hero ? 88 : 93}%)`;
  const fg = hex(q.get('f'), `hsl(${h} 35% ${hero ? 62 : 70}%)`);
  const fg2 = `hsl(${(h + 20) % 360} 30% 80%)`;
  const shapes = {
    circle: `<circle cx="400" cy="430" r="190" fill="${fg}"/><ellipse cx="400" cy="660" rx="200" ry="22" fill="${fg2}" opacity=".6"/>`,
    arch: `<path d="M250 680V400a150 150 0 0 1 300 0v280z" fill="${fg}"/><circle cx="560" cy="300" r="60" fill="${fg2}"/>`,
    square: `<rect x="230" y="260" width="340" height="340" rx="24" fill="${fg}" transform="rotate(-8 400 430)"/><circle cx="560" cy="250" r="50" fill="${fg2}"/>`,
    blob: `<path d="M420 220c120 10 200 110 190 230s-110 220-230 210-200-120-180-240 100-210 220-200z" fill="${fg}"/><circle cx="260" cy="260" r="40" fill="${fg2}"/>`,
  };
  const art = q.get('s') === 'watch' ? watch(q, bg) : shapes[q.get('s')] || shapes.circle;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice"><rect width="800" height="800" fill="${bg}"/>${art}</svg>`;
}
