import CrudPage from '../components/CrudPage';
import { Badge, ItemActions } from '../components/ui';
import { Icon } from '../components/Icons';
import { daysFrom, fmtDate } from '../utils/dates';

const FIELDS = [
  { name: 'title', label: 'Title', required: true, maxLength: 150, placeholder: 'e.g. Pay electricity bill' },
  { name: 'description', label: 'Description', type: 'textarea', rows: 3, placeholder: 'Optional details' },
  { name: 'due_date', label: 'Due date', type: 'date', half: true },
  { name: 'priority', label: 'Priority', type: 'jelly', options: ['Low', 'Medium', 'High'], half: true }
];
const TONE = { High: 'danger', Medium: 'warn', Low: 'good' };

export default function Tasks({ onChange }) {
  return (
    <CrudPage
      endpoint="/tasks" noun="task" icon="check" fields={FIELDS} defaults={{ priority: 'Medium' }}
      searchKeys={['title', 'description']} onChange={onChange}
      filter={{
        label: 'Task status', initial: 'all',
        items: [{ value: 'all', label: 'All' }, { value: 'pending', label: 'Pending' }, { value: 'done', label: 'Completed' }],
        test: (t, v) => v === 'all' || (v === 'done' ? !!t.is_completed : !t.is_completed)
      }}
      emptyHint="Add a task with a due date and priority to plan your day."
      renderItem={(t, a) => {
        const done = !!t.is_completed;
        const late = !done && t.due_date && daysFrom(t.due_date) < 0;
        return (
          <div className={`task ${done ? 'is-done' : ''}`}>
            <button type="button" className={`check ${done ? 'on' : ''}`} aria-pressed={done}
              aria-label={done ? 'Mark as pending' : 'Mark as completed'} onClick={() => a.patch({ is_completed: !done })}>
              <Icon name="check" size={16} />
            </button>
            <div className="grow">
              <h3>{t.title}</h3>
              {t.description && <p className="muted clamp">{t.description}</p>}
              <div className="meta">
                <Badge tone={TONE[t.priority]}>{t.priority}</Badge>
                {t.due_date && <Badge tone={late ? 'danger' : 'neutral'} icon="calendar">{late ? 'Overdue · ' : 'Due '}{fmtDate(t.due_date)}</Badge>}
              </div>
            </div>
            <ItemActions a={a} />
          </div>
        );
      }}
    />
  );
}
