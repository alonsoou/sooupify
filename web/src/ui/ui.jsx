import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ImagePlus, Loader2, Trash2, Upload, X } from 'lucide-react';
import { uploadImage } from '../lib/api.js';

/* ---------- Toasts ---------- */
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = useCallback((msg, type = 'ok') => {
    const id = Math.random();
    setList((l) => [...l, { id, msg, type }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 2800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts">
        {list.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}{t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

/* ---------- Modal ---------- */
export function Modal({ title, subtitle, onClose, children, footer, width }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={width ? { maxWidth: width } : undefined} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div><h3>{title}</h3>{subtitle && <p className="muted" style={{ margin: '4px 0 0' }}>{subtitle}</p>}</div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- Inputs ---------- */
export function Toggle({ checked, onChange, label }) {
  return (
    <label className="toggle" aria-label={label}>
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span />
    </label>
  );
}

export function Segmented({ value, options, onChange }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, l]) => (
        <button type="button" key={String(v)} className={String(value) === String(v) ? 'on' : ''} onClick={() => onChange(v)} role="radio" aria-checked={String(value) === String(v)}>{l}</button>
      ))}
    </div>
  );
}

export function ColorInput({ value, onChange, allowEmpty }) {
  return (
    <div className="color-field">
      <label className={`color-swatch ${!value ? 'is-empty' : ''}`} style={value ? { background: value } : undefined}>
        <input type="color" value={value || '#000000'} onChange={(e) => onChange(e.target.value)} />
      </label>
      <input className="input" value={value || ''} placeholder={allowEmpty ? 'Heredado del tema' : '#000000'} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
      {allowEmpty && value && <button className="btn btn-ghost btn-icon" onClick={() => onChange('')} title="Restablecer"><X size={15} /></button>}
    </div>
  );
}

export function useUpload() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const upload = useCallback(async (file) => {
    setBusy(true);
    try { return await uploadImage(file); } catch (e) { toast(e.message, 'error'); return null; } finally { setBusy(false); }
  }, [toast]);
  return [upload, busy];
}

export function ImageInput({ value, onChange }) {
  const ref = useRef();
  const [upload, busy] = useUpload();
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) { const url = await upload(f); if (url) onChange(url); }
  };
  return (
    <div className="img-field">
      <input ref={ref} type="file" accept="image/*" hidden onChange={pick} />
      {value ? (
        <div className="img-field-prev" style={{ backgroundImage: `url("${encodeURI(value)}")` }}>
          <div className="acts">
            <button className="btn btn-sm" onClick={() => ref.current.click()}><Upload size={14} />Cambiar</button>
            <button className="btn btn-sm btn-icon" onClick={() => onChange('')} title="Quitar"><Trash2 size={14} /></button>
          </div>
        </div>
      ) : (
        <button className="img-add" style={{ aspectRatio: 'auto', height: 96 }} onClick={() => ref.current.click()} disabled={busy}>
          {busy ? <Loader2 size={20} className="spin" style={{ animation: 'spin .8s linear infinite' }} /> : <ImagePlus size={20} />}
          <span>{busy ? 'Subiendo…' : 'Subir imagen'}</span>
        </button>
      )}
      <input className="input" placeholder="…o pega una URL" value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <div className="field">
      {label && <span>{label}</span>}
      {children}
      {hint && <small className="hint">{hint}</small>}
    </div>
  );
}
