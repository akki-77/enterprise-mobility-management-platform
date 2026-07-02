import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchGroups, fetchUsers, createGroup } from '../features/groupSlice';
import { fetchPolicies } from '../features/policySlice';

const Groups: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { groups, users } = useSelector((state: RootState) => state.groups);
  const { list: policies } = useSelector((state: RootState) => state.policies);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPolicyId, setSelectedPolicyId] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');

  useEffect(() => {
    dispatch(fetchGroups());
    dispatch(fetchUsers());
    dispatch(fetchPolicies());
  }, [dispatch]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const groupData = {
      name,
      description,
      policyIds: selectedPolicyId ? [selectedPolicyId] : [],
      userIds: selectedUserId ? [selectedUserId] : [],
    };

    await dispatch(createGroup(groupData));
    setIsModalOpen(false);
    dispatch(fetchGroups()); // Refresh list
  };

  const openCreateModal = () => {
    setName('');
    setDescription('');
    setSelectedPolicyId('');
    setSelectedUserId('');
    setIsModalOpen(true);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Organize devices and employees into Groups or Organizational Units (OUs) to assign security policy maps in bulk.
        </p>
        <button className="btn btn-primary" onClick={openCreateModal}>
          ➕ Add Group / OU
        </button>
      </div>

      {/* Grid container splitting Groups vs Users directory */}
      <div className="dashboard-layout" style={{ gridTemplateColumns: '1.8fr 1.2fr' }}>
        
        {/* Left Side: Groups list */}
        <div className="panel">
          <div className="panel-header">
            <h2>Organizational Groups ({groups.length})</h2>
          </div>
          <div className="panel-body" style={{ padding: 0 }}>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Group Name</th>
                    <th>Description</th>
                    <th>Linked Policy</th>
                    <th>Devices</th>
                    <th>Users</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '30px' }}>
                        No organizational groups defined.
                      </td>
                    </tr>
                  ) : (
                    groups.map((g) => (
                      <tr key={g.id}>
                        <td><strong style={{ color: 'var(--text-primary)' }}>{g.name}</strong></td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{g.description || 'N/A'}</td>
                        <td>
                          <span style={{ color: 'var(--color-primary)', fontWeight: 500 }}>
                            {g.policies?.[0]?.name || 'None'}
                          </span>
                        </td>
                        <td>
                          <span className="badge" style={{ backgroundColor: 'var(--color-primary-subtle)', color: 'var(--color-primary)', border: '1px solid var(--color-primary-light)' }}>
                            {g.devices?.length || 0} Units
                          </span>
                        </td>
                        <td>{g.users?.map((u) => u.name).join(', ') || 'None'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Side: Users listing */}
        <div className="panel">
          <div className="panel-header">
            <h2>User Directory ({users.length})</h2>
          </div>
          <div className="panel-body" style={{ padding: 0 }}>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>User Profile</th>
                    <th>Access Role</th>
                    <th>Department</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '30px' }}>
                        No users registered in system directory.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <strong style={{ color: 'var(--text-primary)' }}>{u.name}</strong>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{u.email}</span>
                          </div>
                        </td>
                        <td>
                          <span className="badge" style={{ 
                            backgroundColor: u.role === 'ADMIN' ? 'rgba(239, 68, 68, 0.12)' : 'var(--bg-hover)',
                            color: u.role === 'ADMIN' ? 'var(--color-danger)' : 'var(--text-secondary)',
                            border: `1px solid ${u.role === 'ADMIN' ? 'rgba(220,38,38,0.15)' : 'var(--border-color)'}`
                          }}>
                            {u.role}
                          </span>
                        </td>
                        <td>
                          {u.groups?.[0]?.name || 'Unassigned'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

      {/* Create Group Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Organizational Group</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Group / Department Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    required 
                    placeholder="e.g. Outbound Logistics"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Brief scope description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Assign Compliance Policy</label>
                  <select 
                    className="form-input"
                    value={selectedPolicyId}
                    onChange={(e) => setSelectedPolicyId(e.target.value)}
                  >
                    <option value="">-- No Policy Mapping --</option>
                    {policies.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Link Primary User</label>
                  <select 
                    className="form-input"
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                  >
                    <option value="">-- Select Employee Profile --</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Group</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;
