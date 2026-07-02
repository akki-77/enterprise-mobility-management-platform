import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Device {
  id: string;
  name: string;
  serialNumber: string;
  os: 'ANDROID' | 'CHROMEOS';
  status: 'ACTIVE' | 'INACTIVE' | 'WIPED' | 'LOCKED';
  battery: number;
  batteryStatus: 'CHARGING' | 'DISCHARGING' | 'FULL';
  lastSeen: string;
  locationLat: number | null;
  locationLng: number | null;
  networkName: string;
  complianceStatus: 'COMPLIANT' | 'NON_COMPLIANT';
  groupId: string | null;
  userId: string | null;
  groupName?: string;
  group?: {
    name: string;
    policies?: Array<{
      name: string;
    }>;
  } | null;
  user?: {
    name: string;
    email: string;
  } | null;
  auditLogs?: Array<{
    id: string;
    action: string;
    message: string;
    status: string;
    timestamp: string;
  }>;
}

interface DeviceState {
  list: Device[];
  selectedDevice: Device | null;
  loading: boolean;
  error: string | null;
}

const initialState: DeviceState = {
  list: [],
  selectedDevice: null,
  loading: false,
  error: null,
};

// API Base URL (can be swapped in environment config)
const API_URL = 'http://localhost:8080/api/devices';

export const fetchDevices = createAsyncThunk('devices/fetchDevices', async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Failed to fetch devices');
  return (await response.json()) as Device[];
});

export const fetchDeviceDetails = createAsyncThunk('devices/fetchDeviceDetails', async (id: string) => {
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok) throw new Error('Failed to fetch device details');
  return (await response.json()) as Device;
});

export const sendDeviceCommand = createAsyncThunk(
  'devices/sendDeviceCommand',
  async ({ id, command }: { id: string; command: 'LOCK' | 'WIPE' | 'REBOOT' }) => {
    const response = await fetch(`${API_URL}/${id}/command`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ command }),
    });
    if (!response.ok) throw new Error(`Failed to send command ${command}`);
    const data = await response.json();
    return { id, command, device: data.device as Device };
  }
);

const deviceSlice = createSlice({
  name: 'devices',
  initialState,
  reducers: {
    updateDeviceTelemetry: (
      state,
      action: PayloadAction<{
        id: string;
        status: 'ACTIVE' | 'INACTIVE' | 'WIPED' | 'LOCKED';
        battery: number;
        batteryStatus: 'CHARGING' | 'DISCHARGING' | 'FULL';
        lastSeen: string;
        locationLat: number | null;
        locationLng: number | null;
        networkName: string;
        complianceStatus: 'COMPLIANT' | 'NON_COMPLIANT';
        groupName?: string;
      }>
    ) => {
      const idx = state.list.findIndex((d) => d.id === action.payload.id);
      if (idx !== -1) {
        state.list[idx] = {
          ...state.list[idx],
          ...action.payload,
        };
      }

      if (state.selectedDevice && state.selectedDevice.id === action.payload.id) {
        state.selectedDevice = {
          ...state.selectedDevice,
          ...action.payload,
        };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch devices
      .addCase(fetchDevices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDevices.fulfilled, (state, action) => {
        state.list = action.payload;
        state.loading = false;
      })
      .addCase(fetchDevices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch devices';
      })
      // Fetch device details
      .addCase(fetchDeviceDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDeviceDetails.fulfilled, (state, action) => {
        state.selectedDevice = action.payload;
        state.loading = false;
      })
      .addCase(fetchDeviceDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch device details';
      })
      // Send command
      .addCase(sendDeviceCommand.fulfilled, (state, action) => {
        const { id, device } = action.payload;
        const idx = state.list.findIndex((d) => d.id === id);
        if (idx !== -1) {
          state.list[idx].status = device.status;
        }
        if (state.selectedDevice && state.selectedDevice.id === id) {
          state.selectedDevice.status = device.status;
        }
      });
  },
});

export const { updateDeviceTelemetry } = deviceSlice.actions;
export default deviceSlice.reducer;
