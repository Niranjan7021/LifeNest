import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TITLES = {
  '/': 'Dashboard',
  '/organizer': 'Daily Organizer',
  '/inventory': 'Household Inventory',
  '/maintenance': 'Household Maintenance',
  '/settings': 'Settings'
};

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div className="topbar">
      <div>
        <span className="topbar-title">{TITLES[pathname] || 'LifeNest'}</span>
        <span className="topbar-date">{today}</span>
      </div>
      <div className="user-chip" title={user?.email}>
        <span className="avatar">{user?.full_name?.[0]?.toUpperCase()}</span>
        <span className="user-name">{user?.full_name}</span>
      </div>
    </div>
  );
}
