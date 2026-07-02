import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export interface Policy {
  id: string;
  name: string;
  description: string | null;
  wallpaperUrl: string | null;
  passcodeMinLength: number;
  cameraDisabled: boolean;
  lockScreenMessage: string | null;
  blockedApps: string; // JSON string array
  allowedApps: string; // JSON string array
  createdAt: string;
  updatedAt: string;
  groups?: Array<{
    id: string;
    name: string;
  }>;
}

interface PolicyState {
  list: Policy[];
  loading: boolean;
  error: string | null;
}

const initialState: PolicyState = {
  list: [],
  loading: false,
  error: null,
};

const API_URL = 'http://localhost:8080/api/policies';

export const fetchPolicies = createAsyncThunk('policies/fetchPolicies', async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Failed to fetch policies');
  return (await response.json()) as Policy[];
});

export const createPolicy = createAsyncThunk(
  'policies/createPolicy',
  async (policyData: Omit<Policy, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(policyData),
    });
    if (!response.ok) throw new Error('Failed to create policy');
    return (await response.json()) as Policy;
  }
);

export const updatePolicy = createAsyncThunk(
  'policies/updatePolicy',
  async ({ id, policyData }: { id: string; policyData: Partial<Omit<Policy, 'id' | 'createdAt' | 'updatedAt'>> }) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(policyData),
    });
    if (!response.ok) throw new Error('Failed to update policy');
    return (await response.json()) as Policy;
  }
);

export const deletePolicy = createAsyncThunk('policies/deletePolicy', async (id: string) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete policy');
  return id;
});

const policySlice = createSlice({
  name: 'policies',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch policies
      .addCase(fetchPolicies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPolicies.fulfilled, (state, action) => {
        state.list = action.payload;
        state.loading = false;
      })
      .addCase(fetchPolicies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch policies';
      })
      // Create policy
      .addCase(createPolicy.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      // Update policy
      .addCase(updatePolicy.fulfilled, (state, action) => {
        const idx = state.list.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) {
          state.list[idx] = action.payload;
        }
      })
      // Delete policy
      .addCase(deletePolicy.fulfilled, (state, action) => {
        state.list = state.list.filter((p) => p.id !== action.payload);
      });
  },
});

export default policySlice.reducer;
