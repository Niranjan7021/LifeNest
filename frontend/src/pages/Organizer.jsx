import ModuleTabs from '../components/ModuleTabs';
import Tasks from './Tasks';
import Notes from './Notes';
import Reminders from './Reminders';

export default function Organizer() {
  return (
    <ModuleTabs
      title="Daily Organizer" icon="check" subtitle="Tasks, notes and reminders — everything for today in one place."
      tabs={[
        { value: 'tasks', label: 'Tasks', element: <Tasks /> },
        { value: 'notes', label: 'Notes', element: <Notes /> },
        { value: 'reminders', label: 'Reminders', element: <Reminders /> }
      ]}
    />
  );
}
