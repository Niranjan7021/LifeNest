import { NavLink, useNavigate } from 'react-router-dom';
import { Icon, NestLogo } from './Icons';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'home', end: true },
  { to: '/organizer', label: 'Daily Organizer', icon: 'check' },
  { to: '/inventory', label: 'Household Inventory', icon: 'box' },
  { to: '/maintenance', label: 'Household Maintenance', icon: 'wrench' },
  { to: '/settings', label: 'Settings', icon: 'gear' }
];

export default function Sidebar() {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const onLogout = async () => {
    await logout().catch(() => {});
    toast.info('You have been logged out.');
    navigate('/login');
  };
  return (
    <aside className="sidebar">
      <div className="brand">
        <NestLogo size={38} />
        <span className="brand-name">LifeNest</span>
      </div>
      <nav className="nav" aria-label="Main">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className="nav-link">
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </NavLink>
        ))}
        <button type="button" className="nav-link nav-logout" onClick={onLogout}>
          <Icon name="logout" />
          <span>Logout</span>
        </button>
      </nav>
      <p className="sidebar-foot">Your Life. Your Home. One Place.</p>
    </aside>
  );
}
