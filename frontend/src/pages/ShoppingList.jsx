import CrudPage from '../components/CrudPage';
import { ItemActions } from '../components/ui';
import { Icon } from '../components/Icons';
import { fmtQty } from '../utils/dates';

const FIELDS = [
  { name: 'item_name', label: 'Item name', required: true, maxLength: 120, placeholder: 'e.g. Milk' },
  { name: 'quantity', label: 'Quantity', type: 'number', half: true, min: 0 },
  { name: 'unit', label: 'Unit', half: true, maxLength: 20, placeholder: 'pcs, kg, litre…' }
];

export default function ShoppingList() {
  return (
    <CrudPage
      endpoint="/shopping" noun="item" plural="shopping items" icon="cart" fields={FIELDS} layout="list"
      defaults={{ quantity: 1, unit: 'pcs' }} searchKeys={['item_name']} addLabel="Add item"
      filter={{
        label: 'Shopping filter', initial: 'pending',
        items: [{ value: 'pending', label: 'To buy' }, { value: 'done', label: 'Purchased' }, { value: 'all', label: 'All' }],
        test: (s, v) => v === 'all' || (v === 'done' ? !!s.is_purchased : !s.is_purchased)
      }}
      emptyHint="Add what you need to buy — or use “Add to shopping list” on a low-stock product."
      renderItem={(s, a) => {
        const done = !!s.is_purchased;
        return (
          <div className={`task ${done ? 'is-done' : ''}`}>
            <button type="button" className={`check ${done ? 'on' : ''}`} aria-pressed={done}
              aria-label={done ? 'Mark as not purchased' : 'Mark as purchased'} onClick={() => a.patch({ is_purchased: !done })}>
              <Icon name="check" size={16} />
            </button>
            <div className="grow"><h3>{s.item_name}</h3></div>
            <span className="qty-pill">{fmtQty(s.quantity)} {s.unit}</span>
            <ItemActions a={a} />
          </div>
        );
      }}
    />
  );
}
