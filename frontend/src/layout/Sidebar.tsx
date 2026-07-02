import React from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/',         label: 'Dashboard',     icon: '⊞',  end: true },
  { to: '/devices',  label: 'Devices',       icon: '📱'            },
  { to: '/policies', label: 'Policies',      icon: '🛡️'            },
  { to: '/groups',   label: 'Groups & Users',icon: '👥'            },
];

const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-header">
        <div className="logo-icon">E</div>
        <div>
          <div className="logo-text">EMM Portal</div>
          <div className="logo-sub">Enterprise Mobility</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {navItems.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="icon">{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="sidebar-footer">
        <div className="user-avatar">SC</div>
        <div>
          <span className="user-name">Sarah Connor</span>
          <span className="user-role">System Administrator</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
