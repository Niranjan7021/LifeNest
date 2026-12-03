import { Choice, PageHeader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { usePrefs } from '../context/PrefsContext';
import { fmtDate } from '../utils/dates';

export default function Settings() {
  const { user } = useAuth();
  const { prefs, setPref } = usePrefs();
  return (
    <>
      <PageHeader title="Settings" icon="gear" subtitle="Make LifeNest feel the way you like." />
      <div className="grid-2">
        <section className="card panel">
          <h2>Account</h2>
          <dl className="kv">
            <dt>Name</dt><dd>{user.full_name}</dd>
            <dt>Email</dt><dd>{user.email}</dd>
            <dt>Member since</dt><dd>{fmtDate(user.created_at)}</dd>
          </dl>
        </section>
        <section className="card panel">
          <h2>Dashboard display</h2>
          <p className="muted small">Choose how roomy the dashboard and lists feel.</p>
          <Choice label="Dashboard display" value={prefs.density} onChange={(v) => setPref('density', v)}
            items={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} />
          <h2 className="mt">Background effects</h2>
          <p className="muted small">“Aurora only” or “Minimal” are lighter on older laptops and batteries.</p>
          <Choice label="Background effects" value={prefs.effects} onChange={(v) => setPref('effects', v)}
            items={[{ value: 'full', label: 'Aurora + Rays' }, { value: 'aurora', label: 'Aurora only' }, { value: 'minimal', label: 'Minimal' }]} />
        </section>
      </div>
    </>
  );
}
