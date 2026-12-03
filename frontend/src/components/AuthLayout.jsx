import Backdrop from './Backdrop';
import ParticleText from './ParticleText';
import { Icon } from './Icons';

const ROOMS = [
  { icon: 'check', title: 'Daily Organizer', text: 'Tasks, notes and reminders' },
  { icon: 'box', title: 'Household Inventory', text: 'Stock, expiry and shopping' },
  { icon: 'wrench', title: 'Household Maintenance', text: 'Appliances, service and warranty' }
];

export default function AuthLayout({ children }) {
  return (
    <div className="shell auth-shell">
      <Backdrop />
      <div className="auth-scroll">
        <div className="auth-grid">
          <section className="auth-brand">
            <div className="brand-particles" style={{ fontFamily: 'Outfit, sans-serif' }}>
              <ParticleText
                text="LifeNest" color="#42e695" highlightColor="#00e5ff" highlightMode="motion" intro="gather"
                particleSize={2} density={4} pointerRepel={45} repelRadius={110} idleDrift={0.6}
                fontSize="clamp(3rem, 9vw, 6.2rem)" fontWeight={800} fontFamily="inherit" glow
                style={{ minHeight: 170 }}
              />
            </div>
            <p className="tagline">Your Life. Your Home. One Place.</p>
            <ul className="rooms">
              {ROOMS.map((r) => (
                <li key={r.title}>
                  <span className="room-icon"><Icon name={r.icon} size={18} /></span>
                  <span><strong>{r.title}</strong><small>{r.text}</small></span>
                </li>
              ))}
            </ul>
          </section>
          <section className="auth-card card">{children}</section>
        </div>
      </div>
    </div>
  );
}
