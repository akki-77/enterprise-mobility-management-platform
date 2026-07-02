import React from 'react';
import { useLocation } from 'react-router-dom';

const pageMeta: Record<string, { title: string; breadcrumb: string }> = {
  '/': { title: 'Dashboard Overview', breadcrumb: 'Dashboard' },
  '/devices': { title: 'Device Inventory', breadcrumb: 'Devices' },
  '/policies': { title: 'Policy Configurations', breadcrumb: 'Policies' },
  '/groups': { title: 'Groups & Users', breadcrumb: 'Groups' },
};

const Topbar: React.FC = () => {
  const location = useLocation();
  const meta = pageMeta[location.pathname] ?? {
    title: 'Enterprise Mobility Management Platform',
    breadcrumb: '...',
  };

  return (
    <header className="topbar">
      {/* Left — breadcrumb + title */}
      <div className="page-title">
        <span style={{ fontSize: 11, color: 'var(--text-light)', display: 'block', marginBottom: 2 }}>
          EMM Admin &rsaquo; {meta.breadcrumb}
        </span>
        <h1>{meta.title}</h1>
      </div>

      {/* Right — actions */}
      <div className="topbar-actions">
        <div className="mode-badge sandbox">Sandbox Mode</div>

        {/* Notification bell */}
        <button className="topbar-icon-btn" title="Notifications" aria-label="Notifications">
          🔔
        </button>

        {/* Settings */}
        <button className="topbar-icon-btn" title="Settings" aria-label="Settings">
          ⚙️
        </button>
      </div>
    </header>
  );
};

export default Topbar;
