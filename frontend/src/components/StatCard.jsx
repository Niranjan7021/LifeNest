import { Link } from 'react-router-dom';
import { Icon } from './Icons';

export default function StatCard({ icon, label, value, hint, tone = 'green', to, index = 0 }) {
  const body = (
    <>
      <div className={`stat-icon tone-${tone}`}>
        <Icon name={icon} size={20} />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
    </>
  );
  return to ? (
    <Link to={to} className="card stat" style={{ '--i': index }}>{body}</Link>
  ) : (
    <div className="card stat" style={{ '--i': index }}>{body}</div>
  );
}
