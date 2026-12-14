import { useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight, ChevronDown, ChevronRight, Copy, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { ColorInput, Field, ImageInput, Segmented, Toggle } from '../ui/ui.jsx';
import { ICONS } from '../blocks/Blocks.jsx';
import { ICON_OPTIONS } from '../blocks/registry.js';

/** Renders one schema field. `data` = sibling values (for `show` conditions). */
export function FieldInput({ f, value, onChange, data, env }) {
  if (f.show && !f.show(data)) return null;
  const set = onChange;
  switch (f.type) {
    case 'text':
      return <Field label={f.label} hint={f.hint}><input className="input" value={value ?? ''} onChange={(e) => set(e.target.value)} /></Field>;
    case 'textarea':
      return <Field label={f.label} hint={f.hint}><textarea className="textarea" rows={f.rows || 3} value={value ?? ''} onChange={(e) => set(e.target.value)} /></Field>;
    case 'link':
      return (
        <Field label={f.label} hint={f.hint}>
          <input className="input" list="sooupify-links" value={value ?? ''} placeholder="/products, /p/… o https://…" onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'datetime':
      return <Field label={f.label} hint="Vacío = 3 días desde ahora"><input className="input" type="datetime-local" value={value ?? ''} onChange={(e) => set(e.target.value)} /></Field>;
    case 'select':
      return (
        <Field label={f.label} hint={f.hint}>
          <select className="select" value={value ?? ''} onChange={(e) => set(e.target.value)}>
            {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
      );
    case 'segmented':
      return <Field label={f.label}><Segmented value={value} options={f.options} onChange={(v) => set(typeof f.options[0][0] === 'number' ? Number(v) : v)} /></Field>;
    case 'align':
      return (
        <Field label={f.label}>
          <Segmented value={value} onChange={set} options={[['left', <AlignLeft key="l" size={15} />], ['center', <AlignCenter key="c" size={15} />], ['right', <AlignRight key="r" size={15} />]]} />
        </Field>
      );
    case 'range':
      return (
        <Field label={f.label}>
          <div className="range-row">
            <input type="range" min={f.min} max={f.max} step={f.step || 1} value={value ?? f.min} onChange={(e) => set(Number(e.target.value))} />
            <input className="input" type="number" min={f.min} max={f.max} value={value ?? ''} onChange={(e) => set(Number(e.target.value))} />
          </div>
        </Field>
      );
    case 'toggle':
      return <div className="toggle-row"><span className="label">{f.label}</span><Toggle checked={value} onChange={set} label={f.label} /></div>;
    case 'color':
      return <Field label={f.label}><ColorInput value={value} onChange={set} allowEmpty={f.allowEmpty} /></Field>;
    case 'image':
      return <Field label={f.label}><ImageInput value={value} onChange={set} /></Field>;
    case 'product':
      return (
        <Field label={f.label}>
          <select className="select" value={value ?? ''} onChange={(e) => set(e.target.value)}>
            <option value="">Primer producto</option>
            {(env.products || []).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </Field>
      );
    case 'category': {
      const cats = [...new Set((env.products || []).map((p) => p.category).filter(Boolean))];
      return (
        <Field label={f.label}>
          <select className="select" value={value ?? ''} onChange={(e) => set(e.target.value)}>
            <option value="">Selecciona…</option>
            {cats.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
      );
    }
    case 'icon':
      return (
        <Field label={f.label}>
          <div className="icon-pick">
            {ICON_OPTIONS.map((k) => {
              const I = ICONS[k];
              return <button type="button" key={k} title={k} className={value === k ? 'on' : ''} onClick={() => set(k)}><I size={15} /></button>;
            })}
          </div>
        </Field>
      );
    case 'list':
      return <ListField f={f} value={value || []} onChange={set} env={env} />;
    default:
      return null;
  }
}

function ListField({ f, value, onChange, env }) {
  const [open, setOpen] = useState(0);
  const update = (i, k, v) => onChange(value.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const n = [...value];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n); setOpen(j);
  };
  return (
    <div className="field">
      <span>{f.label}</span>
      <div className="list-field">
        {value.map((it, i) => (
          <div className="list-item" key={i}>
            <div className="list-item-head" onClick={() => setOpen(open === i ? -1 : i)}>
              {open === i ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <span className="truncate">{f.itemLabel ? f.itemLabel(it, i) : `Elemento ${i + 1}`}</span>
              <div className="acts" onClick={(e) => e.stopPropagation()}>
                <button className="btn btn-ghost btn-icon btn-sm" title="Subir" onClick={() => move(i, -1)}><ArrowUp size={13} /></button>
                <button className="btn btn-ghost btn-icon btn-sm" title="Bajar" onClick={() => move(i, 1)}><ArrowDown size={13} /></button>
                <button className="btn btn-ghost btn-icon btn-sm" title="Duplicar" onClick={() => onChange([...value.slice(0, i + 1), structuredClone(it), ...value.slice(i + 1)])}><Copy size={13} /></button>
                <button className="btn btn-ghost btn-icon btn-sm" title="Eliminar" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 size={13} /></button>
              </div>
            </div>
            {open === i && (
              <div className="list-item-body">
                {f.fields.map((sf) => <FieldInput key={sf.key} f={sf} value={it[sf.key]} data={it} env={env} onChange={(v) => update(i, sf.key, v)} />)}
              </div>
            )}
          </div>
        ))}
        <button className="btn btn-sm" onClick={() => { onChange([...value, structuredClone(f.newItem || {})]); setOpen(value.length); }}><Plus size={14} />Añadir</button>
      </div>
    </div>
  );
}
