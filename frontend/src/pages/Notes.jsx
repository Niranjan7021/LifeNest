import CrudPage from '../components/CrudPage';
import { ItemActions } from '../components/ui';
import { fmtDateTime } from '../utils/dates';

const FIELDS = [
  { name: 'title', label: 'Title', required: true, maxLength: 150, placeholder: 'Note title' },
  { name: 'content', label: 'Note', type: 'textarea', rows: 7, required: true, placeholder: 'Write something worth remembering…' }
];

export default function Notes({ onChange }) {
  return (
    <CrudPage
      endpoint="/notes" noun="note" icon="note" fields={FIELDS} searchKeys={['title', 'content']} onChange={onChange}
      emptyHint="Jot down lists, ideas and house details."
      renderItem={(n, a) => (
        <div className="note">
          <div className="between">
            <h3>{n.title}</h3>
            <ItemActions a={a} />
          </div>
          <p className="muted clamp-6 pre">{n.content}</p>
          <div className="meta small muted">
            Created {fmtDateTime(n.created_at)}
            {n.updated_at !== n.created_at && <> · Updated {fmtDateTime(n.updated_at)}</>}
          </div>
        </div>
      )}
    />
  );
}
