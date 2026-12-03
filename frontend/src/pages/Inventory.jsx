import CrudPage from '../components/CrudPage';
import ModuleTabs from '../components/ModuleTabs';
import ShoppingList from './ShoppingList';
import { Badge, IconBtn, ItemActions } from '../components/ui';
import { Icon } from '../components/Icons';
import api, { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { daysFrom, fmtDate, fmtQty, relDays } from '../utils/dates';

const FIELDS = [
  { name: 'name', label: 'Product name', required: true, maxLength: 120, placeholder: 'e.g. Basmati rice' },
  { name: 'category', label: 'Category', half: true, maxLength: 60, placeholder: 'e.g. Grains' },
  { name: 'unit', label: 'Unit', half: true, maxLength: 20, placeholder: 'kg, litre, pcs…' },
  { name: 'quantity', label: 'Quantity', type: 'number', required: true, half: true },
  { name: 'min_stock', label: 'Minimum stock', type: 'number', half: true },
  { name: 'expiry_date', label: 'Expiry date (optional)', type: 'date' }
];

const low = (p) => Number(p.quantity) <= Number(p.min_stock);
const expiry = (p) => (p.expiry_date ? daysFrom(p.expiry_date) : null);
const expired = (p) => expiry(p) !== null && expiry(p) < 0;
const soon = (p) => expiry(p) !== null && expiry(p) >= 0 && expiry(p) <= 7;

function Stock() {
  const toast = useToast();

  const addToList = async (p) => {
    const need = Math.max(Number(p.min_stock) * 2 - Number(p.quantity), 1);
    try {
      await api.post('/shopping', { item_name: p.name, quantity: need, unit: p.unit });
      toast.success(`${p.name} added to your shopping list.`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <CrudPage
      endpoint="/inventory" noun="product" icon="box" fields={FIELDS}
      defaults={{ category: 'General', unit: 'pcs', quantity: 1, min_stock: 1 }}
      searchKeys={['name', 'category']}
      emptyHint="Add groceries and household items to track stock and expiry."
      filter={{
        label: 'Inventory filter', initial: 'all',
        items: [{ value: 'all', label: 'All' }, { value: 'low', label: 'Low stock' }, { value: 'soon', label: 'Expiring soon' }, { value: 'expired', label: 'Expired' }],
        test: (p, v) => v === 'all' || (v === 'low' ? low(p) : v === 'soon' ? soon(p) : expired(p))
      }}
      summary={(items) => (
        <div className="mini-stats">
          <div className="mini card"><b>{items.length}</b><span>Products</span></div>
          <div className="mini card warn"><b>{items.filter(low).length}</b><span>Low stock</span></div>
          <div className="mini card warn"><b>{items.filter(soon).length}</b><span>Expiring soon</span></div>
          <div className="mini card danger"><b>{items.filter(expired).length}</b><span>Expired</span></div>
        </div>
      )}
      renderItem={(p, a) => {
        const pct = Math.min(100, (Number(p.quantity) / Math.max(Number(p.min_stock) * 2, 1)) * 100);
        const d = expiry(p);
        return (
          <div className="product">
            <div className="between">
              <div>
                <h3>{p.name}</h3>
                <span className="muted small"><Icon name="tag" size={13} /> {p.category}</span>
              </div>
              <ItemActions a={a} />
            </div>
            <div className="stepper">
              <IconBtn icon="minus" label={`Decrease ${p.name}`} onClick={() => a.patch({ quantity: Math.max(0, Number(p.quantity) - 1) })} />
              <div className="qty"><b>{fmtQty(p.quantity)}</b> <span>{p.unit}</span></div>
              <IconBtn icon="plus" label={`Increase ${p.name}`} onClick={() => a.patch({ quantity: Number(p.quantity) + 1 })} />
            </div>
            <div className={`bar ${low(p) ? 'low' : ''}`}><i style={{ width: `${pct}%` }} /></div>
            <div className="meta">
              <Badge tone="neutral">Min {fmtQty(p.min_stock)}</Badge>
              {low(p) && <Badge tone="warn" icon="alert">Low stock</Badge>}
              {expired(p) && <Badge tone="danger" icon="alert">Expired {fmtDate(p.expiry_date)}</Badge>}
              {soon(p) && <Badge tone="warn" icon="clock">Expires {relDays(d)}</Badge>}
              {d !== null && !expired(p) && !soon(p) && <Badge tone="good" icon="calendar">Exp {fmtDate(p.expiry_date)}</Badge>}
            </div>
            {low(p) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => addToList(p)}><Icon name="cart" size={16} /> Add to shopping list</button>}
          </div>
        );
      }}
    />
  );
}

export default function Inventory() {
  return (
    <ModuleTabs
      title="Household Inventory" icon="box" subtitle="Know what you have, what is running low and what is about to expire."
      tabs={[
        { value: 'stock', label: 'Stock', element: <Stock /> },
        { value: 'shopping', label: 'Shopping list', element: <ShoppingList /> }
      ]}
    />
  );
}
