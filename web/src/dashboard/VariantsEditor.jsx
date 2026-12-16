import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Layers, Plus, Trash2, X } from 'lucide-react';
import { MAX_OPTIONS, MAX_VARIANTS, OPTION_PRESETS, combinations, isColorOption, swatchBackground, swatchFor, variantKey } from '../../../server/src/variants.js';
import { fromCents, toCents } from '../lib/format.js';
import { Segmented } from '../ui/ui.jsx';

/* Variants are edited with prices as strings ("249.00"); convert at the edges. */
export const variantsToForm = (variants = []) => variants.map((v) => ({
  ...v, price: fromCents(v.price), compareAtPrice: fromCents(v.compareAtPrice), stock: String(v.stock ?? 0),
}));
export const variantsFromForm = (variants = []) => variants.map((v) => ({
  ...v, price: toCents(v.price), compareAtPrice: v.compareAtPrice === '' || v.compareAtPrice == null ? null : toCents(v.compareAtPrice), stock: Number(v.stock) || 0,
}));

/** Rebuild the variant list for new options, keeping data of combinations that still exist. */
function rebuild(options, variants, base) {
  const valid = options.filter((o) => o.name.trim() && o.values.length);
  if (!valid.length) return [];
  const byKey = new Map(variants.map((v) => [variantKey(v.values), v]));
  return combinations(valid).slice(0, MAX_VARIANTS).map((values) => byKey.get(variantKey(values)) || {
    id: '', values, price: base.price || '0.00', compareAtPrice: base.compareAtPrice || '', stock: String(base.stock ?? 0), sku: '', image: '',
  });
}

const fillSwatches = (o) => ({ ...Object.fromEntries(o.values.map((v) => [v, swatchFor(v) || '#cccccc'])), ...o.swatches });

const DISPLAY = [['swatch', 'Muestras de color'], ['buttons', 'Botones'], ['dropdown', 'Desplegable']];

export default function VariantsEditor({ options, variants, onChange, images, currency, base }) {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef();
  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const commit = (nextOptions, nextVariants = variants) => onChange(nextOptions, rebuild(nextOptions, nextVariants, base));
  const setOption = (i, patch) => commit(options.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  const addPreset = (p) => {
    setMenu(false);
    const swatches = p.display === 'swatch' ? Object.fromEntries(p.values.map((v) => [v, swatchFor(v) || '#cccccc'])) : {};
    commit([...options, { name: p.name, display: p.display, values: [...p.values], swatches }]);
  };
  const usedNames = new Set(options.map((o) => o.name.toLowerCase()));
  const total = combinations(options.filter((o) => o.values.length)).length;

  return (
    <div className="card">
      <div className="card-head">
        <h3>Variantes</h3>
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button type="button" className="btn btn-sm" disabled={options.length >= MAX_OPTIONS} onClick={() => setMenu(!menu)}>
            <Plus size={14} />Añadir opción<ChevronDown size={13} />
          </button>
          {menu && (
            <div className="store-menu opt-menu">
              {OPTION_PRESETS.map((p) => (
                <button type="button" key={p.key} disabled={p.name && usedNames.has(p.name.toLowerCase())} onClick={() => addPreset(p)}>
                  <span className="grow">{p.label}</span>
                  {p.values.length > 0 && <span className="small muted truncate" style={{ maxWidth: 130 }}>{p.values.slice(0, 3).join(', ')}…</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="card-body">
        {options.length === 0 ? (
          <div className="empty" style={{ padding: '24px 12px' }}>
            <Layers size={24} />
            <span>¿Tu producto tiene tallas, colores u otras opciones? Añádelas y crearemos todas las combinaciones.</span>
            <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
              {['size-clothing', 'size-watch', 'color', 'strap'].map((k) => {
                const p = OPTION_PRESETS.find((x) => x.key === k);
                return <button type="button" key={k} className="btn btn-sm" onClick={() => addPreset(p)}><Plus size={13} />{p.label}</button>;
              })}
            </div>
          </div>
        ) : (
          <>
            {options.map((o, i) => (
              <OptionEditor
                key={i} option={o} index={i} taken={options.some((x, j) => j !== i && x.name.trim().toLowerCase() === o.name.trim().toLowerCase())}
                onChange={(patch) => setOption(i, patch)} onRemove={() => commit(options.filter((_, j) => j !== i))}
              />
            ))}
            {total > MAX_VARIANTS && <div className="error-box">Hay {total} combinaciones; el máximo es {MAX_VARIANTS}. Reduce valores u opciones.</div>}
            {variants.length > 0 && <VariantTable options={options} variants={variants} images={images} currency={currency} onChange={(v) => onChange(options, v)} />}
          </>
        )}
      </div>
    </div>
  );
}

function OptionEditor({ option: o, index, taken, onChange, onRemove }) {
  const [draft, setDraft] = useState('');
  const addValues = (text) => {
    const vals = text.split(',').map((v) => v.trim()).filter(Boolean).filter((v) => !o.values.includes(v));
    if (!vals.length) return;
    const swatches = { ...o.swatches };
    for (const v of vals) if (!swatches[v]) swatches[v] = swatchFor(v) || '#cccccc';
    onChange({ values: [...o.values, ...vals], swatches });
    setDraft('');
  };
  // Naming an option "Color" (or Tono, Acabado…) switches it to colour swatches.
  const rename = (name) => {
    const toSwatch = o.display === 'buttons' && isColorOption(name) && !isColorOption(o.name);
    onChange(toSwatch ? { name, display: 'swatch', swatches: fillSwatches(o) } : { name });
  };
  return (
    <div className="opt-box">
      <div className="row">
        <span className="opt-num">{index + 1}</span>
        <input className="input" style={{ maxWidth: 220 }} value={o.name} placeholder="Nombre (p. ej. Talla)" onChange={(e) => rename(e.target.value)} aria-label="Nombre de la opción" />
        <div className="grow"><Segmented value={o.display} options={DISPLAY} onChange={(display) => onChange({ display, swatches: fillSwatches(o) })} /></div>
        <button type="button" className="btn btn-ghost btn-icon btn-danger" title="Quitar opción" onClick={onRemove}><Trash2 size={15} /></button>
      </div>
      {taken && <div className="hint" style={{ color: 'var(--danger)' }}>Ya hay otra opción con este nombre.</div>}
      <div className="chips">
        {o.values.map((v) => (
          <span key={v} className="chip">
            {o.display === 'swatch' && (
              <label className="chip-swatch" style={{ background: swatchBackground(o.swatches?.[v]) }} title="Cambiar color">
                <input type="color" value={(o.swatches?.[v] || '#cccccc').split(',')[0]} onChange={(e) => onChange({ swatches: { ...o.swatches, [v]: e.target.value } })} />
              </label>
            )}
            {v}
            <button type="button" aria-label={`Quitar ${v}`} onClick={() => onChange({ values: o.values.filter((x) => x !== v) })}><X size={12} /></button>
          </span>
        ))}
        <input
          className="chip-input" value={draft} placeholder={o.values.length ? 'Añadir valor…' : 'Escribe valores separados por comas'}
          onChange={(e) => (e.target.value.includes(',') ? addValues(e.target.value) : setDraft(e.target.value))}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addValues(draft); } if (e.key === 'Backspace' && !draft && o.values.length) onChange({ values: o.values.slice(0, -1) }); }}
          onBlur={() => addValues(draft)}
        />
      </div>
    </div>
  );
}

function VariantTable({ options, variants, images, currency, onChange }) {
  const [bulk, setBulk] = useState({ price: '', stock: '' });
  const [filter, setFilter] = useState('');
  const set = (i, k, val) => onChange(variants.map((v, j) => (j === i ? { ...v, [k]: val } : v)));
  const applyBulk = () => {
    onChange(variants.map((v) => (!filter || v.values.includes(filter) ? {
      ...v, ...(bulk.price !== '' ? { price: bulk.price } : {}), ...(bulk.stock !== '' ? { stock: bulk.stock } : {}),
    } : v)));
    setBulk({ price: '', stock: '' });
  };
  const swatchOpt = options.findIndex((o) => o.display === 'swatch');
  const totalStock = variants.reduce((a, v) => a + (Number(v.stock) || 0), 0);
  const allValues = options.flatMap((o) => o.values);

  return (
    <div className="vt">
      <div className="vt-bulk">
        <span className="small muted">{variants.length} variantes · {totalStock} uds. en stock</span>
        <div className="row" style={{ marginLeft: 'auto', gap: 6 }}>
          <select className="select" style={{ width: 150, height: 32 }} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Aplicar a">
            <option value="">Todas</option>
            {allValues.map((v) => <option key={v} value={v}>Solo {v}</option>)}
          </select>
          <input className="input" style={{ width: 96, height: 32 }} placeholder={`Precio ${currency}`} inputMode="decimal" value={bulk.price} onChange={(e) => setBulk({ ...bulk, price: e.target.value })} />
          <input className="input" style={{ width: 80, height: 32 }} placeholder="Stock" type="number" min="0" value={bulk.stock} onChange={(e) => setBulk({ ...bulk, stock: e.target.value })} />
          <button type="button" className="btn btn-sm" disabled={bulk.price === '' && bulk.stock === ''} onClick={applyBulk}>Aplicar</button>
        </div>
      </div>
      <div className="vt-scroll">
        <table className="table vt-table">
          <thead><tr><th>Variante</th><th>Precio</th><th>Precio anterior</th><th>Stock</th><th>SKU</th><th>Imagen</th></tr></thead>
          <tbody>
            {variants.map((v, i) => {
              const sw = swatchOpt >= 0 ? options[swatchOpt].swatches?.[v.values[swatchOpt]] : null;
              return (
                <tr key={variantKey(v.values)} className={Number(v.stock) === 0 ? 'vt-out' : ''}>
                  <td><div className="row" style={{ gap: 8 }}>{sw && <span className="dot" style={{ background: swatchBackground(sw) }} />}<span style={{ fontWeight: 500 }}>{v.values.join(' / ')}</span></div></td>
                  <td><input className="input" inputMode="decimal" value={v.price} onChange={(e) => set(i, 'price', e.target.value)} aria-label="Precio" /></td>
                  <td><input className="input" inputMode="decimal" value={v.compareAtPrice ?? ''} placeholder="—" onChange={(e) => set(i, 'compareAtPrice', e.target.value)} aria-label="Precio anterior" /></td>
                  <td><input className="input" type="number" min="0" value={v.stock} onChange={(e) => set(i, 'stock', e.target.value)} aria-label="Stock" /></td>
                  <td><input className="input" value={v.sku} placeholder="—" onChange={(e) => set(i, 'sku', e.target.value)} aria-label="SKU" /></td>
                  <td>
                    <div className="row" style={{ gap: 6 }}>
                      {v.image ? <img className="thumb" style={{ width: 32, height: 32 }} src={v.image} alt="" /> : <span className="thumb" style={{ width: 32, height: 32 }} />}
                      <select className="select" style={{ height: 32, width: 104 }} value={images.indexOf(v.image)} onChange={(e) => set(i, 'image', images[e.target.value] || '')} aria-label="Imagen">
                        <option value={-1}>Ninguna</option>
                        {images.map((_, k) => <option key={k} value={k}>Imagen {k + 1}</option>)}
                      </select>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
