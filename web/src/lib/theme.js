export const FONTS = ['Inter', 'DM Sans', 'Manrope', 'Space Grotesk', 'Playfair Display', 'Cormorant Garamond', 'Fraunces', 'Lora', 'Syne', 'Outfit', 'Archivo', 'IBM Plex Mono'];

export const DEFAULT_THEME = {
  colors: { primary: '#111111', background: '#ffffff', surface: '#f5f5f4', text: '#111111', muted: '#6b6b6b', accent: '#d4d4d4' },
  fontHeading: 'Inter', fontBody: 'Inter', radius: 6, buttonStyle: 'solid', headerLayout: 'left', containerWidth: 1200,
};

export function normalizeTheme(t = {}) {
  return { ...DEFAULT_THEME, ...t, colors: { ...DEFAULT_THEME.colors, ...(t.colors || {}) } };
}

function luminance(hex) {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || '');
  if (!m) return 0;
  const [r, g, b] = m.slice(1).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const onColor = (hex) => (luminance(hex) > 0.45 ? '#111111' : '#ffffff');

export function themeVars(theme) {
  const t = normalizeTheme(theme);
  const c = t.colors;
  return {
    '--sf-primary': c.primary, '--sf-on-primary': onColor(c.primary),
    '--sf-bg': c.background, '--sf-surface': c.surface, '--sf-text': c.text,
    '--sf-muted': c.muted, '--sf-accent': c.accent,
    '--sf-radius': `${t.radius}px`, '--sf-btn-radius': t.buttonStyle === 'pill' ? '999px' : `${t.radius}px`,
    '--sf-font-h': `'${t.fontHeading}', system-ui, sans-serif`, '--sf-font-b': `'${t.fontBody}', system-ui, sans-serif`,
    '--sf-max': `${t.containerWidth}px`,
  };
}

const loaded = new Set();
export function loadFonts(theme) {
  const t = normalizeTheme(theme);
  for (const f of new Set([t.fontHeading, t.fontBody])) {
    if (!f || loaded.has(f)) continue;
    loaded.add(f);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f)}:wght@400;500;600;700&display=swap`;
    document.head.appendChild(link);
  }
}
