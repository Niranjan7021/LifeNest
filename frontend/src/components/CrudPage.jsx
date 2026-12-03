import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Icon } from './Icons';
import { Choice, ConfirmDialog, EmptyState, Loader, Modal } from './ui';

const toInput = (f, v) => {
  if (v == null) return f.type === 'checkbox' ? false : '';
  if (f.type === 'date') return String(v).slice(0, 10);
  if (f.type === 'datetime-local') return String(v).slice(0, 16);
  return v;
};

/**
 * One reusable list + add/edit/delete screen. Each page (Tasks, Notes, ...) only describes
 * its fields and how a row looks; this component does loading, search, filter, forms,
 * validation, confirmation and toasts.
 */
export default function CrudPage({
  endpoint, noun, plural, icon, fields, defaults = {}, renderItem, searchKeys, filter,
  layout = 'grid', summary, toolbarExtra, blockAdd, validate, addLabel, emptyHint, onChange, reloadKey
}) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filterVal, setFilterVal] = useState(filter?.initial ?? 'all');
  const [modal, setModal] = useState(null); // { item|null }
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get(endpoint);
      setItems(res.data.data);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [endpoint, toast]);

  useEffect(() => { load(); }, [load, reloadKey]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (filter && !filter.test(it, filterVal)) return false;
      if (q && searchKeys) return searchKeys.some((k) => String(it[k] ?? '').toLowerCase().includes(q));
      return true;
    });
  }, [items, query, filterVal, filter, searchKeys]);

  const openForm = (item) => {
    const start = {};
    fields.forEach((f) => { start[f.name] = item ? toInput(f, item[f.name]) : (defaults[f.name] ?? (f.type === 'checkbox' ? false : '')); });
    setForm(start);
    setError('');
    setModal({ item });
  };

  const payload = () => {
    const out = {};
    fields.forEach((f) => {
      const v = form[f.name];
      if (f.type === 'checkbox') out[f.name] = !!v;
      else if (f.type === 'number') out[f.name] = v === '' || v == null ? null : Number(v);
      else out[f.name] = typeof v === 'string' ? (v.trim() === '' ? null : v.trim()) : v;
    });
    return out;
  };

  const submit = async (e) => {
    e.preventDefault();
    for (const f of fields) {
      const v = form[f.name];
      if (f.required && (v === '' || v == null)) return setError(`${f.label} is required.`);
      if (f.type === 'number' && v !== '' && v != null && (Number.isNaN(Number(v)) || Number(v) < (f.min ?? 0)))
        return setError(`${f.label} must be a number ${f.min ?? 0} or more.`);
    }
    const msg = validate?.(form);
    if (msg) return setError(msg);
    setSaving(true);
    try {
      const body = payload();
      const res = modal.item ? await api.put(`${endpoint}/${modal.item.id}`, body) : await api.post(endpoint, body);
      toast.success(res.data.message);
      setModal(null);
      await load();
      onChange?.();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const patch = async (item, changes) => {
    try {
      await api.put(`${endpoint}/${item.id}`, changes);
      await load();
      onChange?.();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const doDelete = async () => {
    setSaving(true);
    try {
      const res = await api.delete(`${endpoint}/${confirm.id}`);
      toast.success(res.data.message);
      setConfirm(null);
      await load();
      onChange?.();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const actionsFor = (item) => ({
    edit: () => openForm(item),
    remove: () => setConfirm(item),
    patch: (changes) => patch(item, changes),
    reload: load
  });

  const renderField = (f) => {
    const id = `f-${f.name}`;
    const common = { id, value: form[f.name] ?? '', onChange: (e) => setField(f.name, e.target.value), required: f.required };
    let input;
    if (f.type === 'textarea') input = <textarea rows={f.rows || 4} maxLength={5000} placeholder={f.placeholder} {...common} />;
    else if (f.type === 'select')
      input = (
        <select {...common}>
          <option value="">Select…</option>
          {(f.options || []).map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
        </select>
      );
    else if (f.type === 'jelly')
      input = <Choice label={f.label} items={f.options} value={form[f.name] || f.options[0]} onChange={(v) => setField(f.name, v)} />;
    else if (f.type === 'checkbox')
      input = (
        <label className="check-line">
          <input type="checkbox" checked={!!form[f.name]} onChange={(e) => setField(f.name, e.target.checked)} /> {f.checkLabel || f.label}
        </label>
      );
    else
      
      input = (
        <input
          type={f.type || 'text'}
    step={f.type === 'number' ? 'any' : undefined}
    min={f.type === 'number' ? (f.min ?? 0) : undefined}
    maxLength={f.maxLength > 1 ? f.maxLength : 150}
    placeholder={f.placeholder}
          {...common}
       />
      );

    return (
      <div key={f.name} className={`field ${f.half ? 'half' : ''}`}>
        {f.type !== 'checkbox' && <label htmlFor={id}>{f.label}{f.required && <span className="req"> *</span>}</label>}
        {input}
      </div>
    );
  };

  const filtering = query || (filter && filterVal !== (filter.initial ?? 'all'));
  const title = plural || `${noun}s`;

  return (
    <section>
      {summary && !loading && summary(items)}
      <div className="toolbar">
        {searchKeys && (
          <div className="search">
            <Icon name="search" size={18} />
            <input type="search" placeholder={`Search ${title}…`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label={`Search ${title}`} />
          </div>
        )}
        {filter && <Choice label={filter.label} items={filter.items} value={filterVal} onChange={setFilterVal} size="sm" />}
        <div className="toolbar-end">
          {toolbarExtra}
          <button type="button" className="btn btn-primary" onClick={() => openForm(null)} disabled={!!blockAdd}>
            <Icon name="plus" size={18} /> {addLabel || `Add ${noun}`}
          </button>
        </div>
      </div>
      {blockAdd && <p className="hint">{blockAdd}</p>}

      {loading ? (
        <Loader />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={icon}
          title={filtering ? `No ${title} match` : `No ${title} yet`}
          hint={filtering ? 'Try a different search or filter.' : emptyHint || `Add your first ${noun} to get started.`}
        />
      ) : (
        <div className={`items items-${layout}`}>
          {visible.map((it, i) => (
            <article key={it.id} className="card item" style={{ '--i': Math.min(i, 12) }}>
              {renderItem(it, actionsFor(it))}
            </article>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal.item ? `Edit ${noun}` : `Add ${noun}`} onClose={() => setModal(null)}>
          <form onSubmit={submit} noValidate className="form">
            <div className="fields">{fields.map(renderField)}</div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : modal.item ? 'Save changes' : `Add ${noun}`}</button>
            </div>
          </form>
        </Modal>
      )}
      {confirm && (
        <ConfirmDialog
          title={`Delete ${noun}?`} busy={saving} onCancel={() => setConfirm(null)} onConfirm={doDelete}
          message={`“${confirm.title ?? confirm.name ?? confirm.item_name ?? confirm.appliance_name ?? noun}” will be permanently deleted. This cannot be undone.`}
        />
      )}
    </section>
  );
}
