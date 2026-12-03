import CrudPage from '../components/CrudPage';
import { Badge, ItemActions } from '../components/ui';
import { Icon } from '../components/Icons';
import { fmtDateTime, parseDate } from '../utils/dates';

const FIELDS = [
  { name: 'title', label: 'Title', required: true, maxLength: 150, placeholder: 'e.g. Renew internet plan' },
  { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
  { name: 'remind_at', label: 'Date and time', type: 'datetime-local', required: true }
];
const state = (r) => (r.is_completed ? 'done' : parseDate(r.remind_at) < new Date() ? 'overdue' : 'upcoming');

export default function Reminders({ onChange }) {
  return (
    <CrudPage
      endpoint="/reminders" noun="reminder" icon="bell" fields={FIELDS} searchKeys={['title', 'description']} onChange={onChange}
      filter={{
        label: 'Reminder status', initial: 'all',
        items: [{ value: 'all', label: 'All' }, { value: 'upcoming', label: 'Upcoming' }, { value: 'overdue', label: 'Overdue' }, { value: 'done', label: 'Done' }],
        test: (r, v) => v === 'all' || state(r) === v
      }}
      emptyHint="Set a date and time and never miss it."
      renderItem={(r, a) => {
        const s = state(r);
        return (
          <div className={`task ${s === 'done' ? 'is-done' : ''}`}>
            <button type="button" className={`check ${s === 'done' ? 'on' : ''}`} aria-pressed={s === 'done'}
              aria-label={s === 'done' ? 'Mark as not done' : 'Mark as done'} onClick={() => a.patch({ is_completed: s !== 'done' })}>
              <Icon name="check" size={16} />
            </button>
            <div className="grow">
              <h3>{r.title}</h3>
              {r.description && <p className="muted clamp">{r.description}</p>}
              <div className="meta">
                <Badge tone={s === 'overdue' ? 'danger' : s === 'done' ? 'good' : 'info'} icon="clock">{fmtDateTime(r.remind_at)}</Badge>
                <Badge tone={s === 'overdue' ? 'danger' : s === 'done' ? 'good' : 'neutral'}>{s === 'overdue' ? 'Overdue' : s === 'done' ? 'Completed' : 'Upcoming'}</Badge>
              </div>
            </div>
            <ItemActions a={a} />
          </div>
        );
      }}
    />
  );
}
