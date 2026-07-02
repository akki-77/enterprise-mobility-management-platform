import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface AuditLog {
  id: string;
  deviceId: string | null;
  deviceName: string;
  action: string;
  message: string;
  status: 'SUCCESS' | 'FAILED' | 'WARNING';
  timestamp: string;
}

interface DashboardMetrics {
  totalDevices: number;
  totalUsers: number;
  totalGroups: number;
  totalPolicies: number;
  compliance: {
    compliant: number;
    nonCompliant: number;
  };
  osBreakdown: {
    android: number;
    chromeos: number;
  };
  statusBreakdown: {
    active: number;
    locked: number;
    wiped: number;
    inactive: number;
  };
}

interface DashboardState {
  metrics: DashboardMetrics | null;
  recentLogs: AuditLog[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  metrics: null,
  recentLogs: [],
  loading: false,
  error: null,
};

const API_URL = 'http://localhost:8080/api/dashboard/stats';

export const fetchDashboardStats = createAsyncThunk('dashboard/fetchStats', async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Failed to fetch dashboard stats');
  return (await response.json()) as { metrics: DashboardMetrics; recentLogs: AuditLog[] };
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    addAuditLog: (state, action: PayloadAction<AuditLog>) => {
      // Prepend the new log to the list
      state.recentLogs.unshift(action.payload);
      // Keep only the most recent 15 logs
      if (state.recentLogs.length > 15) {
        state.recentLogs.pop();
      }

      // If we have metrics, increment counters depending on the log action/status
      if (state.metrics) {
        if (action.payload.action === 'DEVICE_ENROLLED') {
          state.metrics.totalDevices += 1;
          state.metrics.statusBreakdown.active += 1;
          state.metrics.compliance.compliant += 1;
        } else if (action.payload.action === 'COMMAND_LOCK') {
          // Adjust status counts
          state.metrics.statusBreakdown.active = Math.max(0, state.metrics.statusBreakdown.active - 1);
          state.metrics.statusBreakdown.locked += 1;
        } else if (action.payload.action === 'COMMAND_WIPE') {
          state.metrics.statusBreakdown.active = Math.max(0, state.metrics.statusBreakdown.active - 1);
          state.metrics.statusBreakdown.wiped += 1;
        }
      }
    },
    // Recalculate metrics based on dynamic device changes
    syncDashboardMetrics: (state, action: PayloadAction<{
      devices: Array<{ os: string; status: string; complianceStatus: string }>;
    }>) => {
      if (state.metrics) {
        const devices = action.payload.devices;
        state.metrics.totalDevices = devices.length;
        
        state.metrics.compliance.compliant = devices.filter(d => d.complianceStatus === 'COMPLIANT').length;
        state.metrics.compliance.nonCompliant = devices.filter(d => d.complianceStatus === 'NON_COMPLIANT').length;

        state.metrics.osBreakdown.android = devices.filter(d => d.os === 'ANDROID').length;
        state.metrics.osBreakdown.chromeos = devices.filter(d => d.os === 'CHROMEOS').length;

        state.metrics.statusBreakdown.active = devices.filter(d => d.status === 'ACTIVE').length;
        state.metrics.statusBreakdown.locked = devices.filter(d => d.status === 'LOCKED').length;
        state.metrics.statusBreakdown.wiped = devices.filter(d => d.status === 'WIPED').length;
        state.metrics.statusBreakdown.inactive = devices.filter(d => d.status === 'INACTIVE').length;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.metrics = action.payload.metrics;
        state.recentLogs = action.payload.recentLogs;
        state.loading = false;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch metrics';
      });
  },
});

export const { addAuditLog, syncDashboardMetrics } = dashboardSlice.actions;
export default dashboardSlice.reducer;
