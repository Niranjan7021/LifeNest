import CrudPage from '../components/CrudPage';
import { Badge, ItemActions } from '../components/ui';
import { Icon } from '../components/Icons';
import { daysFrom, fmtDate, relDays } from '../utils/dates';

const FIELDS = [
  { name: 'name', label: 'Appliance name', required: true, maxLength: 120, placeholder: 'e.g. Air Conditioner' },
  { name: 'brand', label: 'Brand', half: true, maxLength: 80 },
  { name: 'location', label: 'Location', half: true, maxLength: 80, placeholder: 'e.g. Kitchen' },
  { name: 'purchase_date', label: 'Purchase date', type: 'date', half: true },
  { name: 'warranty_expiry', label: 'Warranty expiry', type: 'date', half: true }
];

export default function Appliances({ onChange }) {
  return (
    <CrudPage
      endpoint="/appliances" noun="appliance" icon="wrench" fields={FIELDS} searchKeys={['name', 'brand', 'location']} onChange={onChange}
      validate={(f) => (f.purchase_date && f.warranty_expiry && f.warranty_expiry < f.purchase_date ? 'Warranty expiry cannot be before the purchase date.' : '')}
      emptyHint="Add your appliances to track warranties and service."
      renderItem={(p, a) => {
        const d = p.warranty_expiry ? daysFrom(p.warranty_expiry) : null;
        return (
          <div className="product">
            <div className="between">
              <div>
                <h3>{p.name}</h3>
                <span className="muted small">{p.brand || 'Brand not set'}</span>
              </div>
              <ItemActions a={a} />
            </div>
            <div className="meta">
              {p.location && <Badge icon="pin">{p.location}</Badge>}
              {p.purchase_date && <Badge icon="calendar">Bought {fmtDate(p.purchase_date)}</Badge>}
            </div>
            <div className="warranty">
              <Icon name="shield" size={18} />
              {d === null ? <span className="muted">No warranty date</span> : d < 0 ? <Badge tone="danger">Warranty expired {relDays(d)}</Badge>
                : d <= 60 ? <Badge tone="warn">Warranty ends {relDays(d)}</Badge> : <Badge tone="good">Under warranty until {fmtDate(p.warranty_expiry)}</Badge>}
            </div>
          </div>
        );
      }}
    />
  );
}
