import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchPolicies, createPolicy, updatePolicy, deletePolicy } from '../features/policySlice';
import type { Policy } from '../features/policySlice';

const Policies: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { list: policies, loading } = useSelector((state: RootState) => state.policies);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [wallpaperUrl, setWallpaperUrl] = useState('');
  const [passcodeMinLength, setPasscodeMinLength] = useState(4);
  const [cameraDisabled, setCameraDisabled] = useState(false);
  const [lockScreenMessage, setLockScreenMessage] = useState('');
  const [blockedApps, setBlockedApps] = useState('');
  const [allowedApps, setAllowedApps] = useState('');

  useEffect(() => {
    dispatch(fetchPolicies());
  }, [dispatch]);

  const openCreateModal = () => {
    setEditingPolicy(null);
    setName('');
    setDescription('');
    setWallpaperUrl('');
    setPasscodeMinLength(4);
    setCameraDisabled(false);
    setLockScreenMessage('');
    setBlockedApps('');
    setAllowedApps('');
    setIsModalOpen(true);
  };

  const openEditModal = (policy: Policy) => {
    setEditingPolicy(policy);
    setName(policy.name);
    setDescription(policy.description || '');
    setWallpaperUrl(policy.wallpaperUrl || '');
    setPasscodeMinLength(policy.passcodeMinLength);
    setCameraDisabled(policy.cameraDisabled);
    setLockScreenMessage(policy.lockScreenMessage || '');

    // Parse apps arrays
    try {
      const blocked = JSON.parse(policy.blockedApps);
      setBlockedApps(Array.isArray(blocked) ? blocked.join(', ') : '');
    } catch {
      setBlockedApps('');
    }

    try {
      const allowed = JSON.parse(policy.allowedApps);
      setAllowedApps(Array.isArray(allowed) ? allowed.join(', ') : '');
    } catch {
      setAllowedApps('');
    }

    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // Convert comma strings to string arrays
    const blockedAppsArray = blockedApps.split(',').map((app) => app.trim()).filter(Boolean);
    const allowedAppsArray = allowedApps.split(',').map((app) => app.trim()).filter(Boolean);

    const policyData = {
      name,
      description,
      wallpaperUrl: wallpaperUrl || null,
      passcodeMinLength,
      cameraDisabled,
      lockScreenMessage: lockScreenMessage || null,
      blockedApps: JSON.stringify(blockedAppsArray),
      allowedApps: JSON.stringify(allowedAppsArray),
    };

    if (editingPolicy) {
      await dispatch(updatePolicy({ id: editingPolicy.id, policyData }));
    } else {
      await dispatch(createPolicy(policyData));
    }

    setIsModalOpen(false);
    dispatch(fetchPolicies()); // Refresh
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to permanently delete the security policy '${name}'?`)) {
      await dispatch(deletePolicy(id));
      dispatch(fetchPolicies()); // Refresh
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Define system compliance baselines and security rules to apply to devices.
        </p>
        <button className="btn btn-primary" onClick={openCreateModal}>
          ➕ Create Security Policy
        </button>
      </div>

      {loading && policies.length === 0 ? (
        <div className="loading-state">Loading policies...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {policies.map((policy) => (
            <div key={policy.id} className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div className="panel-header" style={{ borderBottom: 'none', paddingBottom: '8px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{policy.name}</h3>
                <span className="badge" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--color-primary)' }}>
                  {policy.groups?.length || 0} Groups Assigned
                </span>
              </div>
              
              <div className="panel-body" style={{ paddingTop: '8px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <p style={{ color: 'var(--text-secondary)', minHeight: '36px' }}>{policy.description || 'No description provided.'}</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: 'var(--bg-surface)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                  <div>🛡 Min Passcode: <strong>{policy.passcodeMinLength} chars</strong></div>
                  <div>📷 Camera Access: <strong>{policy.cameraDisabled ? '🚫 Blocked' : '✔ Allowed'}</strong></div>
                  <div>📱 Custom Wallpaper: <strong>{policy.wallpaperUrl ? '✔ Configured' : '❌ Default'}</strong></div>
                  <div>📳 Lock Message: <strong style={{ textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', display: 'inline-block', maxWidth: '160px', verticalAlign: 'bottom' }}>{policy.lockScreenMessage || 'None'}</strong></div>
                </div>

                <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-muted)' }}>
                  <span>Blocked Apps: {JSON.parse(policy.blockedApps || '[]').length}</span>
                  <span>|</span>
                  <span>Allowed Apps: {JSON.parse(policy.allowedApps || '[]').length}</span>
                </div>
              </div>

              <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px' }}>
                <button 
                  className="btn btn-secondary" 
                  style={{ flexGrow: 1, padding: '8px 12px', fontSize: '13px' }}
                  onClick={() => openEditModal(policy)}
                >
                  ✏ Edit Policy
                </button>
                <button 
                  className="btn btn-danger" 
                  style={{ padding: '8px 12px', fontSize: '13px' }}
                  onClick={() => handleDelete(policy.id, policy.name)}
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal Form */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingPolicy ? 'Update Security Policy' : 'Create Security Policy'}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                <div className="form-group">
                  <label>Policy Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required 
                    placeholder="e.g. Sales Team Config"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Brief description of the policy scope"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Wallpaper URL</label>
                  <input 
                    type="url" 
                    className="form-input" 
                    placeholder="https://images.unsplash.com/..."
                    value={wallpaperUrl}
                    onChange={(e) => setWallpaperUrl(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label>Min Password Length</label>
                    <input 
                      type="number" 
                      min="4" 
                      max="16" 
                      className="form-input" 
                      value={passcodeMinLength}
                      onChange={(e) => setPasscodeMinLength(parseInt(e.target.value))}
                    />
                  </div>

                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', marginTop: '28px' }}>
                    <label className="form-checkbox">
                      <input 
                        type="checkbox" 
                        checked={cameraDisabled}
                        onChange={(e) => setCameraDisabled(e.target.checked)}
                      />
                      <span>Disable Camera</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Custom Lock Screen Message</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Message displayed on locked device screens"
                    value={lockScreenMessage}
                    onChange={(e) => setLockScreenMessage(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>App Whitelist (Allowed Package IDs, comma separated)</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="com.slack, com.google.android.apps.docs"
                    value={allowedApps}
                    onChange={(e) => setAllowedApps(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>App Blacklist (Blocked Package IDs, comma separated)</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="com.facebook.katana, com.zhiliaoapp.musically"
                    value={blockedApps}
                    onChange={(e) => setBlockedApps(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Policy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Policies;
