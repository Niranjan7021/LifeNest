import { useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ListCard, Loader } from '../components/ui';
import { daysFrom, fmtDate, relDays } from '../utils/dates';

export default function MaintenanceAlerts() {
  const toast = useToast();
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get('/maintenance/alerts').then((r) => setData(r.data.data)).catch((e) => toast.error(errorMessage(e)));
  }, [toast]);
  if (!data) return <Loader />;
  const svc = (m, tone) => ({ id: m.id, primary: m.appliance_name, secondary: `Due ${fmtDate(m.next_service_date)}`, badge: { tone, text: relDays(daysFrom(m.next_service_date)) } });
  const war = (w) => {
    const d = daysFrom(w.warranty_expiry);
    return { id: w.id, primary: w.name, secondary: `${w.brand || 'Warranty'} · ${fmtDate(w.warranty_expiry)}`, badge: { tone: d < 0 ? 'danger' : 'warn', text: d < 0 ? 'Expired' : relDays(d) } };
  };
  return (
    <div className="grid-3">
      <ListCard title="Overdue maintenance" icon="alert" tone="red" items={data.overdue.map((m) => svc(m, 'danger'))} empty="Nothing overdue. Great job!" />
      <ListCard title="Upcoming (30 days)" icon="clock" tone="cyan" items={data.upcoming.map((m) => svc(m, 'info'))} empty="No services due in the next 30 days." />
      <ListCard title="Warranty alerts" icon="shield" tone="amber" items={data.warranty.map(war)} empty="No warranties expiring soon." />
    </div>
  );
}
