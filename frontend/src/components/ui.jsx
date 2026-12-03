import { useEffect, useRef } from 'react';
import { Icon } from './Icons';
import JellyRadio from './JellyRadio';

export const jellyTheme = {
  chipColor: 'rgba(255,255,255,0.07)',
  activeColor: '#42e695',
  textColor: '#d8f5e7',
  activeTextColor: '#052117'
};

/** JellyRadio wrapped with the LifeNest green theme. */
export function Choice({ label, items, value, onChange, size = 'md' }) {
  return (
    <div className="choice">
      <JellyRadio items={items} value={value} onChange={(v) => onChange(v)} ariaLabel={label} size={size} {...jellyTheme} />
    </div>
  );
}

export function Loader({ label = 'Loading…' }) {
  return (
    <div className="loader" role="status">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ icon = 'sparkle', title, hint, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon name={icon} size={28} />
      </div>
      <h3>{title}</h3>
      {hint && <p>{hint}</p>}
      {action}
    </div>
  );
}

export function Badge({ tone = 'neutral', icon, children }) {
  return (
    <span className={`badge badge-${tone}`}>
      {icon && <Icon name={icon} size={13} />}
      {children}
    </span>
  );
}

export function IconBtn({ icon, label, onClick, tone }) {
  return (
    <button type="button" className={`icon-btn ${tone || ''}`} onClick={onClick} aria-label={label} title={label}>
      <Icon name={icon} size={17} />
    </button>
  );
}

export function ItemActions({ a }) {
  return (
    <div className="item-actions">
      <IconBtn icon="edit" label="Edit" onClick={a.edit} />
      <IconBtn icon="trash" label="Delete" tone="danger" onClick={a.remove} />
    </div>
  );
}

export function PageHeader({ title, subtitle, icon }) {
  return (
    <header className="page-header">
      {icon && (
        <div className="page-header-icon">
          <Icon name={icon} size={22} />
        </div>
      )}
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </header>
  );
}

export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector('input, textarea, select, button')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal card ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="modal-head">
          <h2>{title}</h2>
          <IconBtn icon="close" label="Close" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onCancel, busy }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="muted">{message}</p>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

/** A dashboard-style card with a list of rows. items: {id, primary, secondary, badge:{tone,text}} */
export function ListCard({ title, icon, items, empty, tone = 'green', action }) {
  return (
    <section className={`card panel tone-${tone}`}>
      <div className="panel-head">
        <h2>
          <Icon name={icon} size={18} /> {title}
        </h2>
        {action}
      </div>
      {items.length === 0 ? (
        <p className="panel-empty">{empty}</p>
      ) : (
        <ul className="rows">
          {items.map((it) => (
            <li key={it.id} className="row">
              <div className="grow">
                <strong>{it.primary}</strong>
                {it.secondary && <span className="muted small">{it.secondary}</span>}
              </div>
              {it.right}
              {it.badge && <Badge tone={it.badge.tone}>{it.badge.text}</Badge>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
