import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchDashboardStats } from '../features/dashboardSlice';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { metrics, recentLogs, loading, error } = useSelector((state: RootState) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  if (loading && !metrics) {
    return <div className="loading-state">Loading dashboard analytics...</div>;
  }

  if (error) {
    return <div className="error-state">Error loading statistics: {error}</div>;
  }

  // Fallback structures if metrics are still loading
  const stats = metrics || {
    totalDevices: 0,
    totalUsers: 0,
    totalGroups: 0,
    totalPolicies: 0,
    compliance: { compliant: 0, nonCompliant: 0 },
    osBreakdown: { android: 0, chromeos: 0 },
    statusBreakdown: { active: 0, locked: 0, wiped: 0, inactive: 0 }
  };

  // Recharts Data mapping
  const complianceData = [
    { name: 'Compliant', value: stats.compliance.compliant, color: '#10b981' },
    { name: 'Non-Compliant', value: stats.compliance.nonCompliant, color: '#ef4444' },
  ].filter(item => item.value > 0);

  // If no data, supply fallback just to show chart structure
  if (complianceData.length === 0) {
    complianceData.push({ name: 'No Devices', value: 1, color: '#4b5563' });
  }

  const osData = [
    { name: 'Android', Devices: stats.osBreakdown.android },
    { name: 'ChromeOS', Devices: stats.osBreakdown.chromeos },
  ];

  const statusData = [
    { name: 'Active', count: stats.statusBreakdown.active, color: '#10b981' },
    { name: 'Locked', count: stats.statusBreakdown.locked, color: '#f59e0b' },
    { name: 'Wiped', count: stats.statusBreakdown.wiped, color: '#ef4444' },
    { name: 'Inactive', count: stats.statusBreakdown.inactive, color: '#6b7280' },
  ];

  const getLogStatusClass = (status: string) => {
    switch (status) {
      case 'SUCCESS': return 'success';
      case 'WARNING': return 'warning';
      case 'FAILED': return 'failed';
      default: return '';
    }
  };

  return (
    <div>
      {/* Top Cards Panel */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span>Enrolled Devices</span>
            <span className="icon">📱</span>
          </div>
          <div className="stat-value">{stats.totalDevices}</div>
          <div className="stat-sub">Active fleet units</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Security Policies</span>
            <span className="icon">📜</span>
          </div>
          <div className="stat-value">{stats.totalPolicies}</div>
          <div className="stat-sub">Global configuration maps</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Users Managed</span>
            <span className="icon">👤</span>
          </div>
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-sub">Registered employees</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Groups/OUs</span>
            <span className="icon">🏢</span>
          </div>
          <div className="stat-value">{stats.totalGroups}</div>
          <div className="stat-sub">Organizational departments</div>
        </div>
      </div>

      {/* Main split dashboard section */}
      <div className="dashboard-layout">
        {/* Left Side: Graphs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Compliance & OS Chart Panel */}
          <div className="panel" style={{ minHeight: '320px' }}>
            <div className="panel-header">
              <h2>Security & Compliance Breakdown</h2>
            </div>
            <div className="panel-body" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'space-around', alignItems: 'center' }}>
              
              {/* Pie Chart */}
              <div style={{ width: '220px', height: '220px', textAlign: 'center' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Compliance Status</span>
                <ResponsiveContainer width="100%" height="90%">
                  <PieChart>
                    <Pie
                      data={complianceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {complianceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)', borderRadius: '8px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', fontSize: '12px', marginTop: '-10px' }}>
                  <span style={{ color: '#10b981' }}>● Compliant ({stats.compliance.compliant})</span>
                  <span style={{ color: '#ef4444' }}>● Violations ({stats.compliance.nonCompliant})</span>
                </div>
              </div>

              {/* Bar Chart */}
              <div style={{ width: '250px', height: '220px', textAlign: 'center' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>OS Platform Distribution</span>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={osData}>
                    <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--text-secondary)" fontSize={11} width={20} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'var(--bg-hover)' }} contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)', borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="Devices" radius={[4, 4, 0, 0]}>
                      <Cell fill="#06b6d4" />
                      <Cell fill="#8b5cf6" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

            </div>
          </div>

          {/* Status Breakdown Panel */}
          <div className="panel" style={{ minHeight: '260px' }}>
            <div className="panel-header">
              <h2>Device Status Metrics</h2>
            </div>
            <div className="panel-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', textAlign: 'center' }}>
                {statusData.map((item, idx) => (
                  <div key={idx} style={{ padding: '16px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: item.color, marginBottom: '4px' }}>{item.count}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{item.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Real-Time Webhook Logs Ticker */}
        <div className="panel" style={{ height: '600px' }}>
          <div className="panel-header">
            <h2>Real-time Compliance & Activity Logs</h2>
            <span style={{ fontSize: '11px', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', backgroundColor: 'currentColor', borderRadius: '50%', animation: 'pulse 1.5s infinite' }}></span>
              Live Feed
            </span>
          </div>
          <div className="panel-body" style={{ padding: '16px 20px' }}>
            <div className="logs-list">
              {recentLogs.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '40px 0' }}>No activity logged yet.</div>
              ) : (
                recentLogs.map((log) => (
                  <div key={log.id} className={`log-item ${getLogStatusClass(log.status)}`}>
                    <div className="log-header">
                      <span className="log-action">{log.action.replace('_', ' ')}</span>
                      <span className="log-time">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="log-message">
                      <strong style={{ color: 'var(--text-primary)', fontSize: '12px' }}>{log.deviceName}: </strong>
                      {log.message}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
