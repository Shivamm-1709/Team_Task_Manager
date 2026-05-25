import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useOutletContext } from 'react-router-dom';
import { FiGrid, FiFolder, FiCheckSquare, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/helpers';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: FiGrid, label: 'Dashboard' },
    { to: '/projects', icon: FiFolder, label: 'Projects' },
    { to: '/tasks', icon: FiCheckSquare, label: 'Tasks' },
  ];

  return (
    <div className="app-layout">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <h1>
            <span className="brand-icon">✓</span>
            TaskFlow
          </h1>
          <span>Team Task Manager</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div className="user-info">
              <strong>{user?.name}</strong>
              <small>{user?.role}</small>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ width: '100%', marginTop: '0.75rem', justifyContent: 'flex-start' }} onClick={handleLogout}>
            <FiLogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet context={{ setSidebarOpen, closeSidebar: () => setSidebarOpen(false) }} />
      </main>
    </div>
  );
};

export const PageShell = ({ title, subtitle, actions, children }) => {
  const { setSidebarOpen } = useOutletContext?.() || {};

  return (
    <>
      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="mobile-toggle" onClick={() => setSidebarOpen?.(true)}>
            <FiMenu />
          </button>
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
        </div>
        {actions && <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>{actions}</div>}
      </header>
      <div className="page-body">{children}</div>
    </>
  );
};

export default Layout;
