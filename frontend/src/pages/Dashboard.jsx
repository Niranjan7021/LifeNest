import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import ParticleText from '../components/ParticleText';
import { Icon } from '../components/Icons';
import { ListCard, Loader } from '../components/ui';
import { daysFrom, fmtDate, fmtDateTime, fmtQty, parseDate, relDays, timeAgo } from '../utils/dates';

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

function Ring({ done, total }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="ring" role="img" aria-label={`${pct}% of tasks completed`}>
      <svg viewBox="0 0 128 128" width="150" height="150">
        <defs><linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#42e695" /><stop offset="1" stopColor="#00e5ff" /></linearGradient></defs>
        <circle cx="64" cy="64" r={r} className="ring-bg" />
        <circle cx="64" cy="64" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} transform="rotate(-90 64 64)" />
      </svg>
      <div className="ring-text"><b>{pct}%</b><span>tasks done</span></div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/dashboard');
      setData(res.data.data);
      setFailed(false);
    } catch (err) {
      setFailed(true);
      toast.error(errorMessage(err));
    }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const completeTask = async (id) => {
    try { await api.put(`/tasks/${id}`, { is_completed: true }); toast.success('Task completed.'); load(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  if (!data) return failed ? <p className="form-error">Could not load the dashboard. <button className="btn btn-ghost" onClick={load}>Try again</button></p> : <Loader />;
  const s = data.stats;
  const first = user.full_name.split(' ')[0];
  const attention = s.low_stock + s.expired_items + s.overdue_maintenance + s.overdue_reminders;

  const stats = [
    { icon: 'list', label: 'Total tasks', value: s.total_tasks, tone: 'green', to: '/organizer?tab=tasks' },
    { icon: 'check', label: 'Completed tasks', value: s.completed_tasks, tone: 'green', to: '/organizer?tab=tasks' },
    { icon: 'clock', label: 'Pending tasks', value: s.pending_tasks, tone: 'amber', to: '/organizer?tab=tasks' },
    { icon: 'box', label: 'Inventory items', value: s.inventory_items, tone: 'cyan', to: '/inventory?tab=stock' },
    { icon: 'alert', label: 'Low stock items', value: s.low_stock, tone: 'red', to: '/inventory?tab=stock' },
    { icon: 'bell', label: 'Upcoming reminders', value: s.upcoming_reminders, hint: s.overdue_reminders ? `${s.overdue_reminders} overdue` : null, tone: 'violet', to: '/organizer?tab=reminders' },
    { icon: 'wrench', label: 'Total appliances', value: s.appliances, tone: 'cyan', to: '/maintenance?tab=appliances' },
    { icon: 'calendar', label: 'Upcoming maintenance', value: s.upcoming_maintenance, hint: s.overdue_maintenance ? `${s.overdue_maintenance} overdue` : null, tone: 'amber', to: '/maintenance?tab=alerts' }
  ];

  return (
    <div className="dash">
      <section className="card hero">
        <div className="hero-text">
          <span className="eyebrow"><Icon name="sparkle" size={14} /> {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>{greeting()}, {first}</h1>
          <p className="muted">
            {s.pending_tasks} pending {s.pending_tasks === 1 ? 'task' : 'tasks'}
            {attention > 0 ? ` and ${attention} ${attention === 1 ? 'thing needs' : 'things need'} your attention.` : ' — your home is running smoothly.'}
          </p>
          <div className="chips">
            <Link to="/organizer?tab=tasks" className="chip">Plan my day</Link>
            <Link to="/inventory?tab=shopping" className="chip">Shopping list</Link>
            <Link to="/maintenance?tab=alerts" className="chip">Maintenance alerts</Link>
          </div>
        </div>
        <div className="hero-art" style={{ fontFamily: 'Outfit, sans-serif' }}>
          <ParticleText text="LifeNest" color="#42e695" highlightColor="#00e5ff" intro="gather" particleSize={2} density={5}
            pointerRepel={40} repelRadius={100} idleDrift={0.5} fontSize="clamp(2.4rem, 5vw, 4rem)" fontWeight={800} fontFamily="inherit" glow style={{ minHeight: 150 }} />
        </div>
      </section>

      <div className="stats-row">
        <section className="card ring-card"><Ring done={s.completed_tasks} total={s.total_tasks} /><div><h2>Today’s focus</h2><p className="muted small">{s.completed_tasks} of {s.total_tasks} tasks completed</p></div></section>
        <div className="stats">{stats.map((st, i) => <StatCard key={st.label} index={i} {...st} />)}</div>
      </div>

      <div className="grid-3">
        <ListCard title="Today’s tasks" icon="check" items={data.today_tasks.map((t) => ({
          id: t.id, primary: t.title, secondary: daysFrom(t.due_date) < 0 ? `Overdue since ${fmtDate(t.due_date)}` : `Due today · ${t.priority} priority`,
          right: <button type="button" className="check sm" aria-label={`Complete ${t.title}`} onClick={() => completeTask(t.id)}><Icon name="check" size={14} /></button>,
          badge: daysFrom(t.due_date) < 0 ? { tone: 'danger', text: 'Overdue' } : null
        }))} empty="Nothing due today. Enjoy the calm." action={<Link className="link" to="/organizer?tab=tasks">All</Link>} />
        <ListCard title="Upcoming reminders" icon="bell" tone="violet" items={data.reminders.map((r) => {
          const late = parseDate(r.remind_at) < new Date();
          return { id: r.id, primary: r.title, secondary: fmtDateTime(r.remind_at), badge: late ? { tone: 'danger', text: 'Overdue' } : null };
        })} empty="No pending reminders." action={<Link className="link" to="/organizer?tab=reminders">All</Link>} />
        <ListCard title="Low-stock alerts" icon="alert" tone="red" items={data.low_stock.map((p) => ({
          id: p.id, primary: p.name, secondary: `Min ${fmtQty(p.min_stock)} ${p.unit}`, badge: { tone: 'warn', text: `${fmtQty(p.quantity)} ${p.unit} left` }
        }))} empty="All products are well stocked." action={<Link className="link" to="/inventory?tab=stock">Stock</Link>} />
        <ListCard title="Expiry alerts" icon="clock" tone="amber" items={data.expiry.map((p) => {
          const d = daysFrom(p.expiry_date);
          return { id: p.id, primary: p.name, secondary: fmtDate(p.expiry_date), badge: { tone: d < 0 ? 'danger' : 'warn', text: d < 0 ? 'Expired' : relDays(d) } };
        })} empty="Nothing is close to expiring." />
        <ListCard title="Upcoming maintenance" icon="wrench" tone="cyan" items={[
          ...data.maintenance.map((m) => { const d = daysFrom(m.next_service_date); return { id: `m${m.id}`, primary: m.appliance_name, secondary: `Service due ${fmtDate(m.next_service_date)}`, badge: { tone: d < 0 ? 'danger' : 'info', text: d < 0 ? 'Overdue' : relDays(d) } }; }),
          ...data.warranty.map((w) => ({ id: `w${w.id}`, primary: w.name, secondary: `Warranty ${fmtDate(w.warranty_expiry)}`, badge: { tone: 'warn', text: 'Warranty' } }))
        ]} empty="No maintenance due soon." action={<Link className="link" to="/maintenance?tab=alerts">Alerts</Link>} />
        <section className="card panel">
          <div className="panel-head"><h2><Icon name="sparkle" size={18} /> Recent activity</h2></div>
          {data.recent.length === 0 ? <p className="panel-empty">Your activity will appear here.</p> : (
            <ul className="timeline">{data.recent.map((a) => (
              <li key={a.id}><span className="dot" /><div><strong>{a.action} {a.entity}</strong>{a.details && <span className="muted small"> · {a.details}</span>}<div className="muted small">{timeAgo(a.created_at)}</div></div></li>
            ))}</ul>
          )}
        </section>
      </div>
    </div>
  );
}
