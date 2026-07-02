import type { AppDispatch } from '../store';
import { updateDeviceTelemetry } from '../features/deviceSlice';
import { addAuditLog } from '../features/dashboardSlice';

let socket: WebSocket | null = null;

export const initSocket = (dispatch: AppDispatch) => {
  if (socket) return socket;

  console.log('📡 Connecting to WebSocket server...');
  socket = new WebSocket('ws://localhost:8080/ws');

  socket.onopen = () => {
    console.log('✅ Connected to EMM WebSocket server');
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.event === 'device_telemetry_update') {
        dispatch(updateDeviceTelemetry(data.data));
      } else if (data.event === 'new_audit_log') {
        dispatch(addAuditLog(data.data));
      }
    } catch (e) {
      console.error('Failed to parse websocket message', e);
    }
  };

  socket.onclose = () => {
    console.log('❌ Disconnected from EMM WebSocket server');
  };

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.close();
    socket = null;
    console.log('🔌 Disconnected and cleaned up WebSocket client');
  }
};
