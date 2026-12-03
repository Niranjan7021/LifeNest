import { Outlet, useLocation } from 'react-router-dom';
import Backdrop from './Backdrop';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <div className="shell">
      <Backdrop />
      <div className="shell-content">
        <Sidebar />
        <div className="main-col">
          <Navbar />
          <main key={pathname} className="page">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
