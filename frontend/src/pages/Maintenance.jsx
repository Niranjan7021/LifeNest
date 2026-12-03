import ModuleTabs from '../components/ModuleTabs';
import Appliances from './Appliances';
import ServiceHistory from './ServiceHistory';
import MaintenanceAlerts from './MaintenanceAlerts';

export default function Maintenance() {
  return (
    <ModuleTabs
      title="Household Maintenance" icon="wrench" subtitle="Appliances, service history and the reminders that keep them running."
      tabs={[
        { value: 'appliances', label: 'Appliances', element: <Appliances /> },
        { value: 'history', label: 'Service history', element: <ServiceHistory /> },
        { value: 'alerts', label: 'Alerts', element: <MaintenanceAlerts /> }
      ]}
    />
  );
}
