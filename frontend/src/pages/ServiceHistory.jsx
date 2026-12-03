import { useEffect, useState } from 'react';
import CrudPage from '../components/CrudPage';
import { Badge, ItemActions } from '../components/ui';
import api from '../services/api';
import { daysFrom, fmtDate, fmtMoney, relDays } from '../utils/dates';

export default function ServiceHistory() {
  const [appliances, setAppliances] = useState(null);
  useEffect(() => {
    api.get('/appliances').then((r) => setAppliances(r.data.data)).catch(() => setAppliances([]));
  }, []);

  const fields = [
    { name: 'appliance_id', label: 'Appliance', type: 'select', required: true, options: (appliances || []).map((a) => ({ value: a.id, label: a.name })) },
    { name: 'service_date', label: 'Service date', type: 'date', required: true, half: true },
    { name: 'next_service_date', label: 'Next service date', type: 'date', half: true },
    { name: 'cost', label: 'Cost (₹)', type: 'number' },
    { name: 'description', label: 'Service description', type: 'textarea', rows: 3, placeholder: 'What was done?' }
  ];

  return (
    <CrudPage
      endpoint="/maintenance" noun="service record" plural="service records" icon="wrench" fields={fields} layout="list"
      defaults={{ cost: 0 }} searchKeys={['appliance_name', 'description']} addLabel="Add service record"
      blockAdd={appliances && appliances.length === 0 ? 'Add an appliance first (Appliances tab), then log its services here.' : ''}
      validate={(f) => (f.service_date && f.next_service_date && f.next_service_date < f.service_date ? 'Next service date cannot be before the service date.' : '')}
      emptyHint="Log services to build a maintenance history."
      renderItem={(m, a) => {
        const d = m.next_service_date ? daysFrom(m.next_service_date) : null;
        return (
          <div className="record">
            <div className="grow">
              <h3>{m.appliance_name}</h3>
              <p className="muted clamp">{m.description || 'No description'}</p>
              <div className="meta">
                <Badge icon="calendar">Serviced {fmtDate(m.service_date)}</Badge>
                <Badge>{fmtMoney(m.cost)}</Badge>
                {d !== null && <Badge tone={d < 0 ? 'danger' : d <= 30 ? 'warn' : 'good'} icon="clock">Next {relDays(d)}</Badge>}
              </div>
            </div>
            <ItemActions a={a} />
          </div>
        );
      }}
    />
  );
}
