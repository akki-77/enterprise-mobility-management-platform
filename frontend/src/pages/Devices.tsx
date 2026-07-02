import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchDevices, fetchDeviceDetails, sendDeviceCommand } from '../features/deviceSlice';

const Devices: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { list: devices, selectedDevice } = useSelector((state: RootState) => state.devices);

  const [searchTerm, setSearchTerm] = useState('');
  const [osFilter, setOsFilter] = useState('ALL');
  const [complianceFilter, setComplianceFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commandSending, setCommandSending] = useState(false);

  useEffect(() => {
    dispatch(fetchDevices());
  }, [dispatch]);

  const handleRowClick = async (id: string) => {
    setIsModalOpen(true);
    await dispatch(fetchDeviceDetails(id));
  };

  const handleSendCommand = async (id: string, command: 'LOCK' | 'WIPE' | 'REBOOT') => {
    if (window.confirm(`Are you sure you want to send a remote ${command} command to this device?`)) {
      setCommandSending(true);
      await dispatch(sendDeviceCommand({ id, command }));
      // Reload details to show command audit log
      dispatch(fetchDeviceDetails(id));
      setCommandSending(false);
    }
  };

  // Filter logic
  const filteredDevices = devices.filter((d) => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          d.serialNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesOS = osFilter === 'ALL' || d.os === osFilter;
    const matchesCompliance = complianceFilter === 'ALL' || d.complianceStatus === complianceFilter;
    return matchesSearch && matchesOS && matchesCompliance;
  });

  return (
    <div>
      {/* Filtering Header Row */}
      <div className="panel" style={{ marginBottom: '24px' }}>
        <div className="panel-body" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          <div style={{ flexGrow: 1, minWidth: '240px' }}>
            <input 
              type="text" 
              placeholder="Search by device name or serial number..." 
              className="form-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ width: '150px' }}>
            <select 
              className="form-input"
              value={osFilter}
              onChange={(e) => setOsFilter(e.target.value)}
            >
              <option value="ALL">All OS Platforms</option>
              <option value="ANDROID">Android</option>
              <option value="CHROMEOS">ChromeOS</option>
            </select>
          </div>

          <div style={{ width: '180px' }}>
            <select 
              className="form-input"
              value={complianceFilter}
              onChange={(e) => setComplianceFilter(e.target.value)}
            >
              <option value="ALL">All Compliance States</option>
              <option value="COMPLIANT">Compliant</option>
              <option value="NON_COMPLIANT">Non-Compliant</option>
            </select>
          </div>
        </div>
      </div>

      {/* Devices Table Panel */}
      <div className="panel">
        <div className="panel-header">
          <h2>Active Fleet Directory ({filteredDevices.length} items)</h2>
        </div>
        <div className="panel-body" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Device Name</th>
                  <th>Serial Number</th>
                  <th>OS Platform</th>
                  <th>Status</th>
                  <th>Battery</th>
                  <th>Network</th>
                  <th>Compliance</th>
                  <th>Group</th>
                </tr>
              </thead>
              <tbody>
                {filteredDevices.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '30px' }}>
                      No devices match the specified filters.
                    </td>
                  </tr>
                ) : (
                  filteredDevices.map((d) => (
                    <tr key={d.id} onClick={() => handleRowClick(d.id)} style={{ cursor: 'pointer' }}>
                      <td><strong style={{ color: 'var(--text-primary)' }}>{d.name}</strong></td>
                      <td><code>{d.serialNumber}</code></td>
                      <td>
                        <span className={`badge ${d.os.toLowerCase()}`}>
                          {d.os === 'ANDROID' ? '🤖 Android' : '💻 ChromeOS'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${d.status.toLowerCase()}`}>
                          {d.status}
                        </span>
                      </td>
                      <td>
                        <span style={{ 
                          color: d.battery > 50 ? 'var(--color-success)' : d.battery > 15 ? 'var(--color-warning)' : 'var(--color-danger)',
                          fontWeight: 'bold' 
                        }}>
                          {d.battery}% {d.batteryStatus === 'CHARGING' ? '⚡' : ''}
                        </span>
                      </td>
                      <td>{d.networkName}</td>
                      <td>
                        <span className={`badge ${d.complianceStatus.toLowerCase().replace('_', '-')}`}>
                          {d.complianceStatus === 'COMPLIANT' ? '✔ Compliant' : '⚠ Violation'}
                        </span>
                      </td>
                      <td>{d.groupName || d.group?.name || 'Unassigned'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Device Details Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" style={{ width: '680px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Device Telemetry Details</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            
            <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              {!selectedDevice ? (
                <div style={{ textAlign: 'center', padding: '30px' }}>Loading device specifications...</div>
              ) : (
                <div>
                  {/* Grid details */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Device Hostname</span>
                      <strong style={{ fontSize: '16px', color: 'var(--text-primary)', fontWeight: 700 }}>{selectedDevice.name}</strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Serial Key</span>
                      <code>{selectedDevice.serialNumber}</code>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Operating System</span>
                      <span className={`badge ${selectedDevice.os.toLowerCase()}`}>{selectedDevice.os}</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Applied Policy Map</span>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 500 }}>
                        {selectedDevice.group?.policies?.[0]?.name || 'No Policy Applied'}
                      </span>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Network Attachment</span>
                      <span>📶 {selectedDevice.networkName}</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Battery Power Capacity</span>
                      <span>{selectedDevice.battery}% ({selectedDevice.batteryStatus})</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Device Owner Assignment</span>
                      <span>{selectedDevice.user?.name || 'Unassigned'} ({selectedDevice.user?.email || 'N/A'})</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Location Telemetry</span>
                      <span>
                        {selectedDevice.locationLat && selectedDevice.locationLng 
                          ? `📍 Lat: ${selectedDevice.locationLat.toFixed(4)}, Lng: ${selectedDevice.locationLng.toFixed(4)}` 
                          : 'Location Unavailable'}
                      </span>
                    </div>
                  </div>

                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '20px 0' }} />

                  {/* Remote control console */}
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '14px', marginBottom: '12px', fontWeight: 600 }}>Remote Executive Actions</h4>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ flexGrow: 1 }}
                        disabled={commandSending || selectedDevice.status === 'WIPED'}
                        onClick={() => handleSendCommand(selectedDevice.id, 'LOCK')}
                      >
                        🔒 Lock Screen
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        style={{ flexGrow: 1 }}
                        disabled={commandSending || selectedDevice.status === 'WIPED'}
                        onClick={() => handleSendCommand(selectedDevice.id, 'REBOOT')}
                      >
                        🔄 Restart System
                      </button>
                      <button 
                        className="btn btn-danger" 
                        style={{ flexGrow: 1 }}
                        disabled={commandSending || selectedDevice.status === 'WIPED'}
                        onClick={() => handleSendCommand(selectedDevice.id, 'WIPE')}
                      >
                        💥 Corporate Wipe
                      </button>
                    </div>
                  </div>

                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '20px 0' }} />

                  {/* Device local audit logs */}
                  <div>
                    <h4 style={{ fontSize: '14px', marginBottom: '12px', fontWeight: 600 }}>Device Event Auditing</h4>
                    <div className="logs-list" style={{ maxHeight: '160px', overflowY: 'auto' }}>
                      {selectedDevice.auditLogs?.length === 0 ? (
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>No logs recorded for this unit.</div>
                      ) : (
                        selectedDevice.auditLogs?.map((log) => (
                          <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '12px' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{log.message}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Close View</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Devices;
