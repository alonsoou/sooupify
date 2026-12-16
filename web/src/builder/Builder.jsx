import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown, ArrowUp, ChevronLeft, Copy, ExternalLink, Eye, EyeOff, FileText, GripVertical, Layers, LayoutGrid, Monitor,
  MousePointer2, Palette, Plus, Redo2, Save, Search, Settings2, Smartphone, Tablet, Trash2, Undo2,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { FONTS, loadFonts, normalizeTheme, themeVars } from '../lib/theme.js';
import { useToast, Modal, Field, Segmented, Toggle, ColorInput } from '../ui/ui.jsx';
import { BLOCKS, CATEGORIES, STYLE_FIELDS, ADVANCED_FIELDS, createBlock, newId, resolveBlock } from '../blocks/registry.js';
import { BlockView } from '../blocks/Blocks.jsx';
import { StoreFooter, StoreHeader } from '../storefront/Chrome.jsx';
import { FieldInput } from './Fields.jsx';
import { appUrl } from '../lib/env.js';

const PRESETS = [
  { name: 'Minimal', colors: { primary: '#111111', background: '#ffffff', surface: '#f5f5f4', text: '#111111', muted: '#6b6b6b', accent: '#d4d4d4' }, fontHeading: 'Inter', fontBody: 'Inter' },
  { name: 'Moda', colors: { primary: '#1c1917', background: '#faf7f2', surface: '#f0ebe3', text: '#1c1917', muted: '#78716c', accent: '#c2a383' }, fontHeading: 'Playfair Display', fontBody: 'Inter' },
  { name: 'Tech', colors: { primary: '#2f5bff', background: '#ffffff', surface: '#f3f5fa', text: '#0b1220', muted: '#5b6478', accent: '#e4e9f7' }, fontHeading: 'Space Grotesk', fontBody: 'Inter' },
  { name: 'Noche', colors: { primary: '#f5f5f5', background: '#0c0c0c', surface: '#1a1a1a', text: '#f5f5f5', muted: '#a3a3a3', accent: '#333333' }, fontHeading: 'Syne', fontBody: 'DM Sans' },
  { name: 'Bosque', colors: { primary: '#1f3d2b', background: '#f6f5ef', surface: '#e9e7dc', text: '#18251d', muted: '#5f6b62', accent: '#b9c4a7' }, fontHeading: 'Fraunces', fontBody: 'Manrope' },
  { name: 'Coral', colors: { primary: '#e8553d', background: '#fffaf7', surface: '#fdeee8', text: '#2a1a16', muted: '#8a6c64', accent: '#f8cfc2' }, fontHeading: 'Outfit', fontBody: 'Outfit' },
  { name: 'Lavanda', colors: { primary: '#5b4bdb', background: '#fbfaff', surface: '#f0eeff', text: '#1d1a33', muted: '#6c6888', accent: '#d9d4ff' }, fontHeading: 'Manrope', fontBody: 'Manrope' },
  { name: 'Editorial', colors: { primary: '#111111', background: '#f4f1ea', surface: '#e8e3d8', text: '#111111', muted: '#6d675c', accent: '#cfc6b4' }, fontHeading: 'Cormorant Garamond', fontBody: 'Lora' },
];

const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

/* ================= History (undo/redo) ================= */
function useHistory(initial) {
  const [state, setState] = useState({ past: [], present: initial, future: [] });
  const last = useRef({ key: null, t: 0 });
  const set = useCallback((updater, coalesceKey) => {
    setState((s) => {
      const next = typeof updater === 'function' ? updater(s.present) : updater;
      if (next === s.present) return s;
      const now = Date.now();
      const coalesce = coalesceKey && last.current.key === coalesceKey && now - last.current.t < 800;
      last.current = { key: coalesceKey, t: now };
      return { past: coalesce ? s.past : [...s.past.slice(-80), s.present], present: next, future: [] };
    });
  }, []);
  const reset = useCallback((v) => setState({ past: [], present: v, future: [] }), []);
  const undo = useCallback(() => setState((s) => (s.past.length ? { past: s.past.slice(0, -1), present: s.past.at(-1), future: [s.present, ...s.future] } : s)), []);
  const redo = useCallback(() => setState((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s)), []);
  return { value: state.present, set, reset, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}

/* ================= Builder ================= */
export default function Builder() {
  const { storeId, pageId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [store, setStore] = useState(null);
  const [pages, setPages] = useState([]);
  const [page, setPage] = useState(null);
  const [products, setProducts] = useState([]);
  const doc = useHistory({ blocks: [], theme: {} });
  const saved = useRef({ blocks: null, theme: null });
  const [selected, setSelected] = useState(null);
  const [device, setDevice] = useState('desktop');
  const [leftTab, setLeftTab] = useState('widgets');
  const [saving, setSaving] = useState(false);
  const [newPage, setNewPage] = useState(false);

  // ---- load ----
  useEffect(() => {
    let alive = true;
    Promise.all([api(`/stores/${storeId}`), api(`/stores/${storeId}/pages`), api(`/stores/${storeId}/products`)])
      .then(([s, p, pr]) => {
        if (!alive) return;
        setStore(s.store); setPages(p.pages); setProducts(pr.products.filter((x) => x.status === 'active'));
        if (!pageId) { const home = p.pages.find((x) => x.isHome) || p.pages[0]; if (home) navigate(`/app/${storeId}/builder/${home.id}`, { replace: true }); }
      })
      .catch((e) => toast(e.message, 'error'));
    return () => { alive = false; };
  }, [storeId]); // eslint-disable-line

  useEffect(() => {
    if (!pageId || !store) return;
    api(`/stores/${storeId}/pages/${pageId}`).then(({ page: pg }) => {
      setPage(pg); setSelected(null);
      const theme = normalizeTheme(store.theme);
      doc.reset({ blocks: pg.blocks, theme });
      saved.current = { blocks: pg.blocks, theme };
      loadFonts(theme);
    }).catch((e) => toast(e.message, 'error'));
  }, [pageId, store?.id]); // eslint-disable-line

  const { blocks, theme } = doc.value;
  const dirtyBlocks = page && blocks !== saved.current.blocks;
  const dirtyTheme = store && theme !== saved.current.theme;
  const dirty = !!(dirtyBlocks || dirtyTheme);

  useEffect(() => { loadFonts(theme); }, [theme]);
  useEffect(() => {
    const h = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  // ---- mutations ----
  const setBlocks = useCallback((fn, key) => doc.set((d) => ({ ...d, blocks: fn(d.blocks) }), key), [doc.set]); // eslint-disable-line
  const setTheme = useCallback((patch, key) => doc.set((d) => ({ ...d, theme: { ...d.theme, ...patch, colors: { ...d.theme.colors, ...(patch.colors || {}) } } }), key), [doc.set]); // eslint-disable-line

  const insertBlock = useCallback((type, index) => {
    const b = createBlock(type);
    setBlocks((list) => { const n = [...list]; n.splice(index ?? n.length, 0, b); return n; });
    setSelected(b.id);
    setTimeout(() => document.getElementById(`blk-${b.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  }, [setBlocks]);
  const moveBlock = useCallback((id, toIndex) => setBlocks((list) => {
    const from = list.findIndex((b) => b.id === id);
    if (from < 0) return list;
    const n = [...list];
    const [b] = n.splice(from, 1);
    n.splice(toIndex > from ? toIndex - 1 : toIndex, 0, b);
    return n;
  }), [setBlocks]);
  const removeBlock = useCallback((id) => { setBlocks((l) => l.filter((b) => b.id !== id)); setSelected((s) => (s === id ? null : s)); }, [setBlocks]);
  const duplicateBlock = useCallback((id) => {
    const nid = newId();
    setBlocks((l) => { const i = l.findIndex((b) => b.id === id); const n = [...l]; n.splice(i + 1, 0, { ...structuredClone(l[i]), id: nid }); return n; });
    setSelected(nid);
  }, [setBlocks]);
  const updateBlock = useCallback((id, part, key, value) => setBlocks(
    (l) => l.map((b) => (b.id === id ? { ...b, [part]: { ...(b[part] || {}), [key]: value } } : b)), `${id}.${part}.${key}`,
  ), [setBlocks]);

  // ---- save ----
  const save = useCallback(async () => {
    if (!dirty || saving) return;
    setSaving(true);
    try {
      const snap = doc.value;
      if (snap.blocks !== saved.current.blocks) await api(`/stores/${storeId}/pages/${pageId}`, { method: 'PUT', body: { blocks: snap.blocks } });
      if (snap.theme !== saved.current.theme) {
        const { store: s } = await api(`/stores/${storeId}`, { method: 'PUT', body: { theme: snap.theme } });
        setStore((old) => ({ ...old, ...s, theme: snap.theme }));
      }
      saved.current = { blocks: snap.blocks, theme: snap.theme };
      toast('Cambios guardados');
    } catch (e) { toast(e.message, 'error'); } finally { setSaving(false); }
  }, [dirty, saving, doc.value, storeId, pageId, toast]);

  // ---- keyboard ----
  useEffect(() => {
    const k = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); save(); return; }
      if (isTyping(document.activeElement)) return;
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? doc.redo() : doc.undo(); }
      else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); doc.redo(); }
      else if (mod && e.key.toLowerCase() === 'd' && selected) { e.preventDefault(); duplicateBlock(selected); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && selected) { e.preventDefault(); removeBlock(selected); }
      else if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [save, selected, doc, duplicateBlock, removeBlock]);

  const switchPage = (id) => {
    if (id === '__new') { setNewPage(true); return; }
    if (dirty && !confirm('Tienes cambios sin guardar. ¿Descartarlos?')) return;
    navigate(`/app/${storeId}/builder/${id}`);
  };

  const env = useMemo(() => ({ products }), [products]);
  const previewStore = useMemo(() => (store ? { ...store, theme } : null), [store, theme]);
  const ctx = useMemo(() => ({ mode: 'edit', store: previewStore, products, href: (p) => p }), [previewStore, products]);
  const selBlock = blocks.find((b) => b.id === selected);

  if (!store || !page) return <div className="page-loader"><div className="spinner" /></div>;
  const pagePath = page.isHome ? '' : `/p/${page.slug}`;

  return (
    <div className="builder">
      <datalist id="sooupify-links">
        <option value="/">Inicio</option>
        <option value="/products">Todos los productos</option>
        {pages.filter((p) => !p.isHome).map((p) => <option key={p.id} value={`/p/${p.slug}`}>{p.title}</option>)}
        {products.map((p) => <option key={p.id} value={`/products/${p.slug}`}>{p.title}</option>)}
      </datalist>

      {/* ---------- top bar ---------- */}
      <div className="b-top">
        <div className="b-top-left">
          <Link to={`/app/${storeId}/pages`} className="btn btn-ghost btn-icon" title="Salir del editor" onClick={(e) => { if (dirty && !confirm('Tienes cambios sin guardar. ¿Salir igualmente?')) e.preventDefault(); }}><ChevronLeft size={18} /></Link>
          <div className="b-sep" />
          <select className="select b-page-select" value={page.id} onChange={(e) => switchPage(e.target.value)} aria-label="Página">
            {pages.map((p) => <option key={p.id} value={p.id}>{p.isHome ? '🏠 ' : ''}{p.title}</option>)}
            <option value="__new">+ Nueva página…</option>
          </select>
        </div>
        <Segmented value={device} onChange={setDevice} options={[['desktop', <Monitor key="d" size={15} />], ['tablet', <Tablet key="t" size={15} />], ['mobile', <Smartphone key="m" size={15} />]]} />
        <div className="b-top-right">
          <span className="b-status"><span className={`b-dot ${dirty ? 'dirty' : ''}`} />{dirty ? 'Sin guardar' : 'Guardado'}</span>
          <button className="btn btn-ghost btn-icon" onClick={doc.undo} disabled={!doc.canUndo} title="Deshacer (Ctrl+Z)"><Undo2 size={16} /></button>
          <button className="btn btn-ghost btn-icon" onClick={doc.redo} disabled={!doc.canRedo} title="Rehacer (Ctrl+Shift+Z)"><Redo2 size={16} /></button>
          <div className="b-sep" />
          <a className="btn btn-sm" href={appUrl(`/s/${store.slug}${pagePath}`)} target="_blank" rel="noreferrer"><Eye size={14} />Ver</a>
          <button className="btn btn-sm btn-primary" onClick={save} disabled={!dirty || saving}><Save size={14} />{saving ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </div>

      <div className="b-body">
        {/* ---------- left panel ---------- */}
        <aside className="b-panel b-left">
          <div className="b-panel-tabs">
            <button className={leftTab === 'widgets' ? 'on' : ''} onClick={() => setLeftTab('widgets')}><LayoutGrid size={14} />Widgets</button>
            <button className={leftTab === 'layers' ? 'on' : ''} onClick={() => setLeftTab('layers')}><Layers size={14} />Capas</button>
            <button className={leftTab === 'theme' ? 'on' : ''} onClick={() => setLeftTab('theme')}><Palette size={14} />Tema</button>
          </div>
          <div className="b-scroll">
            {leftTab === 'widgets' && <WidgetLibrary onAdd={(t) => insertBlock(t, selected ? blocks.findIndex((b) => b.id === selected) + 1 : undefined)} />}
            {leftTab === 'layers' && <LayersPanel blocks={blocks} selected={selected} onSelect={setSelected} onMove={moveBlock} onRemove={removeBlock} onToggle={(id, hidden) => setBlocks((l) => l.map((b) => (b.id === id ? { ...b, style: { ...b.style, hideDesktop: hidden, hideMobile: hidden } } : b)))} />}
            {leftTab === 'theme' && <ThemePanel theme={theme} setTheme={setTheme} />}
          </div>
        </aside>

        {/* ---------- canvas ---------- */}
        <Canvas
          device={device} theme={theme} store={previewStore} pages={pages} ctx={ctx} blocks={blocks}
          selected={selected} onSelect={setSelected} onInsert={insertBlock} onMove={moveBlock}
          onRemove={removeBlock} onDuplicate={duplicateBlock}
        />

        {/* ---------- right panel ---------- */}
        <aside className="b-panel b-right">
          {selBlock
            ? <Inspector key={selBlock.id} block={selBlock} env={env} onChange={updateBlock} onRemove={() => removeBlock(selBlock.id)} onDuplicate={() => duplicateBlock(selBlock.id)} />
            : <PageSettings storeId={storeId} page={page} setPage={setPage} setPages={setPages} store={store} />}
        </aside>
      </div>

      {newPage && <NewPageModal storeId={storeId} onClose={() => setNewPage(false)} onCreated={(p) => { setPages((l) => [...l, p]); setNewPage(false); switchPage(p.id); }} />}
    </div>
  );
}

/* ================= Canvas with drag & drop ================= */
const drag = { kind: null, value: null }; // shared drag payload (dataTransfer is unreadable on dragover)

function Canvas({ device, theme, store, pages, ctx, blocks, selected, onSelect, onInsert, onMove, onRemove, onDuplicate }) {
  const [dropAt, setDropAt] = useState(null);
  const visible = (b) => {
    const s = resolveBlock(b)?.style || {};
    return device === 'mobile' ? !s.hideMobile : !s.hideDesktop;
  };

  const onDragOver = (e, i) => {
    if (!drag.kind) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = drag.kind === 'new' ? 'copy' : 'move';
    if (i === undefined) { setDropAt(blocks.length); return; }
    const r = e.currentTarget.getBoundingClientRect();
    setDropAt(e.clientY < r.top + r.height / 2 ? i : i + 1);
  };
  const onDrop = (e) => {
    e.preventDefault();
    if (dropAt == null) return;
    if (drag.kind === 'new') onInsert(drag.value, dropAt);
    if (drag.kind === 'move') onMove(drag.value, dropAt);
    drag.kind = null; setDropAt(null);
  };
  useEffect(() => {
    const end = () => { drag.kind = null; setDropAt(null); };
    window.addEventListener('dragend', end);
    window.addEventListener('drop', end);
    return () => { window.removeEventListener('dragend', end); window.removeEventListener('drop', end); };
  }, []);

  const Drop = ({ i }) => (dropAt === i ? <div className="b-drop"><span>Soltar aquí</span></div> : null);

  return (
    <div className="b-canvas-wrap" onClick={() => onSelect(null)} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDropAt(null); }}>
      <div className={`b-canvas ${device}`} onClick={(e) => e.stopPropagation()}>
        <div className="sf" style={themeVars(theme)}>
          <StoreHeader store={store} pages={pages} ctx={ctx} cartCount={2} />
          <div onDragOver={(e) => onDragOver(e)} onDrop={onDrop} style={{ minHeight: 200 }}>
            {blocks.length === 0 && (
              <div className={`b-empty-canvas ${dropAt != null ? 'over' : ''}`}>
                <MousePointer2 size={26} />
                <strong>Arrastra un widget aquí</strong>
                <span>o haz clic en cualquier widget del panel izquierdo para empezar.</span>
              </div>
            )}
            {blocks.map((b, i) => {
              const def = BLOCKS[b.type];
              if (!def) return null;
              const hidden = !visible(b);
              return (
                <div key={b.id}>
                  <Drop i={i} />
                  <div
                    id={`blk-${b.id}`}
                    className={`b-blk ${selected === b.id ? 'sel' : ''}`}
                    style={hidden ? { opacity: 0.35 } : undefined}
                    onClick={(e) => { e.stopPropagation(); onSelect(b.id); }}
                    onDragOver={(e) => onDragOver(e, i)}
                  >
                    <div className="b-blk-bar" onClick={(e) => e.stopPropagation()}>
                      <span className="name" draggable onDragStart={(e) => { drag.kind = 'move'; drag.value = b.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', b.id); }} title="Arrastra para mover">
                        <GripVertical size={13} />{def.label}
                      </span>
                      <button title="Subir" onClick={() => i > 0 && onMove(b.id, i - 1)}><ArrowUp size={14} /></button>
                      <button title="Bajar" onClick={() => i < blocks.length - 1 && onMove(b.id, i + 2)}><ArrowDown size={14} /></button>
                      <button title="Duplicar (Ctrl+D)" onClick={() => onDuplicate(b.id)}><Copy size={13} /></button>
                      <button title="Eliminar (Supr)" onClick={() => onRemove(b.id)}><Trash2 size={13} /></button>
                    </div>
                    {hidden && <span className="b-hidden-badge">Oculto en {device === 'mobile' ? 'móvil' : 'escritorio'}</span>}
                    <BlockView block={b} ctx={ctx} />
                  </div>
                </div>
              );
            })}
            <Drop i={blocks.length} />
          </div>
          <StoreFooter store={store} pages={pages} ctx={ctx} />
        </div>
      </div>
    </div>
  );
}

/* ================= Left panels ================= */
function WidgetLibrary({ onAdd }) {
  const [q, setQ] = useState('');
  const entries = Object.entries(BLOCKS).filter(([, d]) => d.label.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="input-group b-search"><span className="addon" style={{ background: 'none', border: 0, paddingRight: 0 }}><Search size={14} /></span><input className="input" placeholder="Buscar widget…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {CATEGORIES.map((cat) => {
        const list = entries.filter(([, d]) => d.category === cat);
        if (!list.length) return null;
        return (
          <div key={cat}>
            <div className="b-section-title">{cat}</div>
            <div className="b-widgets">
              {list.map(([type, d]) => {
                const I = d.icon;
                return (
                  <div
                    key={type} className="b-widget" draggable role="button" tabIndex={0}
                    onDragStart={(e) => { drag.kind = 'new'; drag.value = type; e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', type); }}
                    onClick={() => onAdd(type)} onKeyDown={(e) => e.key === 'Enter' && onAdd(type)}
                    title="Arrastra al lienzo o haz clic para añadir"
                  >
                    <I size={20} strokeWidth={1.6} />{d.label}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <p className="hint" style={{ padding: '18px 14px' }}>Consejo: arrastra los widgets al lienzo para colocarlos exactamente donde quieras.</p>
    </>
  );
}

function LayersPanel({ blocks, selected, onSelect, onMove, onRemove, onToggle }) {
  const [over, setOver] = useState(null);
  const [dragId, setDragId] = useState(null);
  if (!blocks.length) return <div className="insp-empty"><Layers size={22} /><span>La página está vacía.</span></div>;
  return (
    <div className="b-layers">
      {blocks.map((b, i) => {
        const d = BLOCKS[b.type];
        if (!d) return null;
        const I = d.icon;
        const hidden = b.style?.hideDesktop && b.style?.hideMobile;
        return (
          <div key={b.id}>
            {over === i && dragId !== b.id && <div className="b-drop" style={{ margin: '2px 0' }} />}
            <div
              className={`b-layer ${selected === b.id ? 'on' : ''} ${dragId === b.id ? 'dragging' : ''} ${hidden ? 'hidden-l' : ''}`}
              draggable
              onDragStart={(e) => { setDragId(b.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', b.id); }}
              onDragEnd={() => { setDragId(null); setOver(null); }}
              onDragOver={(e) => { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setOver(e.clientY < r.top + r.height / 2 ? i : i + 1); }}
              onDrop={(e) => { e.preventDefault(); if (dragId && over != null) onMove(dragId, over); setDragId(null); setOver(null); }}
              onClick={() => { onSelect(b.id); document.getElementById(`blk-${b.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
            >
              <GripVertical size={14} className="grip" />
              <I size={15} strokeWidth={1.7} />
              <span className="truncate">{layerName(b) || d.label}</span>
              <div className="acts" onClick={(e) => e.stopPropagation()}>
                <button className="btn btn-ghost btn-icon btn-sm" title={hidden ? 'Mostrar' : 'Ocultar'} onClick={() => onToggle(b.id, !hidden)}>{hidden ? <EyeOff size={13} /> : <Eye size={13} />}</button>
                <button className="btn btn-ghost btn-icon btn-sm" title="Eliminar" onClick={() => onRemove(b.id)}><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        );
      })}
      {over === blocks.length && <div className="b-drop" style={{ margin: '2px 0' }} />}
    </div>
  );
}
const layerName = (b) => {
  const p = b.props || {};
  const t = p.heading || p.title || p.text || '';
  return t ? `${BLOCKS[b.type].label} · ${String(t).slice(0, 24)}` : '';
};

function ThemePanel({ theme, setTheme }) {
  const c = theme.colors;
  const colorRows = [['primary', 'Principal (botones)'], ['background', 'Fondo'], ['surface', 'Superficie'], ['text', 'Texto'], ['muted', 'Texto secundario']];
  return (
    <div className="insp-fields">
      <Field label="Paletas predefinidas">
        <div className="theme-presets">
          {PRESETS.map((p) => (
            <button key={p.name} className="theme-preset" title={p.name} onClick={() => setTheme({ colors: p.colors, fontHeading: p.fontHeading, fontBody: p.fontBody })}>
              <span style={{ background: p.colors.background }} /><span style={{ background: p.colors.surface }} /><span style={{ background: p.colors.primary }} />
            </button>
          ))}
        </div>
      </Field>
      <div className="divider" />
      {colorRows.map(([k, l]) => <Field key={k} label={l}><ColorInput value={c[k]} onChange={(v) => setTheme({ colors: { [k]: v } }, `theme.${k}`)} /></Field>)}
      <div className="divider" />
      <Field label="Tipografía de títulos">
        <select className="select" value={theme.fontHeading} onChange={(e) => setTheme({ fontHeading: e.target.value })} style={{ fontFamily: theme.fontHeading }}>
          {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </Field>
      <Field label="Tipografía de texto">
        <select className="select" value={theme.fontBody} onChange={(e) => setTheme({ fontBody: e.target.value })}>
          {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </Field>
      <div className="divider" />
      <FieldInput f={{ label: 'Radio de esquinas (px)', type: 'range', min: 0, max: 28 }} value={theme.radius} onChange={(v) => setTheme({ radius: v }, 'theme.radius')} env={{}} data={{}} />
      <Field label="Estilo de botón"><Segmented value={theme.buttonStyle} onChange={(v) => setTheme({ buttonStyle: v })} options={[['solid', 'Recto'], ['pill', 'Píldora']]} /></Field>
      <Field label="Cabecera"><Segmented value={theme.headerLayout} onChange={(v) => setTheme({ headerLayout: v })} options={[['left', 'Logo a la izquierda'], ['center', 'Logo centrado']]} /></Field>
      <FieldInput f={{ label: 'Ancho máximo del contenido (px)', type: 'range', min: 960, max: 1600, step: 20 }} value={theme.containerWidth} onChange={(v) => setTheme({ containerWidth: v }, 'theme.width')} env={{}} data={{}} />
      <p className="hint">Los cambios del tema se aplican a todas las páginas de la tienda.</p>
    </div>
  );
}

/* ================= Inspector ================= */
function Inspector({ block, env, onChange, onRemove, onDuplicate }) {
  const [tab, setTab] = useState('content');
  const def = BLOCKS[block.type];
  const r = resolveBlock(block);
  const I = def.icon;
  const fields = tab === 'content' ? def.fields : tab === 'style' ? STYLE_FIELDS : ADVANCED_FIELDS;
  const part = tab === 'content' ? 'props' : 'style';
  const data = part === 'props' ? r.props : r.style;
  return (
    <>
      <div className="insp-head">
        <div className="ico"><I size={16} /></div>
        <h3 className="grow">{def.label}</h3>
        <button className="btn btn-ghost btn-icon" title="Duplicar" onClick={onDuplicate}><Copy size={15} /></button>
        <button className="btn btn-ghost btn-icon btn-danger" title="Eliminar" onClick={onRemove}><Trash2 size={15} /></button>
      </div>
      <div className="b-panel-tabs">
        <button className={tab === 'content' ? 'on' : ''} onClick={() => setTab('content')}><FileText size={14} />Contenido</button>
        <button className={tab === 'style' ? 'on' : ''} onClick={() => setTab('style')}><Palette size={14} />Estilo</button>
        <button className={tab === 'advanced' ? 'on' : ''} onClick={() => setTab('advanced')}><Settings2 size={14} />Avanzado</button>
      </div>
      <div className="b-scroll">
        <div className="insp-fields">
          {fields.map((f) => <FieldInput key={f.key} f={f} value={data[f.key]} data={data} env={env} onChange={(v) => onChange(block.id, part, f.key, v)} />)}
        </div>
      </div>
    </>
  );
}

function PageSettings({ storeId, page, setPage, setPages, store }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [f, setF] = useState({ title: page.title, slug: page.slug });
  useEffect(() => setF({ title: page.title, slug: page.slug }), [page.id, page.title, page.slug]);
  const patch = async (body) => {
    try {
      const { page: p } = await api(`/stores/${storeId}/pages/${page.id}`, { method: 'PUT', body });
      setPage((old) => ({ ...old, ...p, blocks: old.blocks }));
      setPages((l) => l.map((x) => (x.id === p.id ? { ...x, ...p } : body.isHome ? { ...x, isHome: false } : x)));
      toast('Página actualizada');
    } catch (e) { toast(e.message, 'error'); }
  };
  const del = async () => {
    if (!confirm(`¿Eliminar la página «${page.title}»?`)) return;
    try {
      await api(`/stores/${storeId}/pages/${page.id}`, { method: 'DELETE' });
      setPages((l) => l.filter((x) => x.id !== page.id));
      navigate(`/app/${storeId}/builder`);
    } catch (e) { toast(e.message, 'error'); }
  };
  return (
    <>
      <div className="insp-head"><div className="ico"><FileText size={16} /></div><h3 className="grow">Ajustes de página</h3></div>
      <div className="b-scroll">
        <div className="insp-fields">
          <Field label="Título"><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} onBlur={() => f.title !== page.title && patch({ title: f.title })} /></Field>
          {!page.isHome && (
            <Field label="URL" hint={`/s/${store.slug}/p/${page.slug}`}>
              <div className="input-group"><span className="addon">/p/</span><input className="input" value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value })} onBlur={() => f.slug !== page.slug && patch({ slug: f.slug })} /></div>
            </Field>
          )}
          <div className="toggle-row"><span className="label">Publicada</span><Toggle checked={page.published} onChange={(v) => patch({ published: v })} /></div>
          {!page.isHome && <div className="toggle-row"><span className="label">Mostrar en el menú</span><Toggle checked={page.inNav} onChange={(v) => patch({ inNav: v })} /></div>}
          {!page.isHome && <button className="btn btn-sm" onClick={() => patch({ isHome: true })}>Usar como página de inicio</button>}
          <div className="divider" />
          <div className="insp-empty" style={{ padding: '16px 8px' }}>
            <MousePointer2 size={20} />
            <span className="small">Selecciona una sección del lienzo para editar su contenido y estilo.</span>
          </div>
          {!page.isHome && <button className="btn btn-sm btn-danger" onClick={del}><Trash2 size={14} />Eliminar página</button>}
        </div>
      </div>
    </>
  );
}

export function NewPageModal({ storeId, onClose, onCreated }) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [tpl, setTpl] = useState('blank');
  const TEMPLATES = {
    blank: { label: 'En blanco', blocks: () => [] },
    landing: { label: 'Landing', blocks: () => ['hero', 'features', 'imageText', 'testimonials', 'cta'].map(createBlock) },
    about: { label: 'Sobre nosotros', blocks: () => ['heading', 'richtext', 'image', 'faq'].map(createBlock) },
    contact: { label: 'Contacto', blocks: () => ['heading', 'richtext', 'newsletter'].map(createBlock) },
  };
  const create = async (e) => {
    e?.preventDefault();
    if (!title.trim()) return;
    try {
      const { page } = await api(`/stores/${storeId}/pages`, { method: 'POST', body: { title, blocks: TEMPLATES[tpl].blocks() } });
      onCreated(page);
    } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <Modal title="Nueva página" onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn btn-primary" onClick={create} disabled={!title.trim()}><Plus size={15} />Crear página</button></>}>
      <form onSubmit={create} className="stack" style={{ gap: 16 }}>
        <Field label="Título"><input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej. Contacto, Lookbook, Envíos…" /></Field>
        <Field label="Empezar con"><Segmented value={tpl} onChange={setTpl} options={Object.entries(TEMPLATES).map(([k, v]) => [k, v.label])} /></Field>
      </form>
    </Modal>
  );
}
