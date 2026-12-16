// Build-time configuration.
// VITE_DEMO=1 → the backend runs inside the browser (static hosting, e.g. GitHub Pages).
export const DEMO = import.meta.env.VITE_DEMO === '1';
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Prefix an absolute app path with the deploy base (needed for plain <a href>). */
export const appUrl = (path) => `${BASE}${path}`;
