import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export interface Group {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  devices?: Array<{
    id: string;
    name: string;
    os: string;
    status: string;
  }>;
  policies?: Array<{
    id: string;
    name: string;
  }>;
  users?: Array<{
    id: string;
    name: string;
    email: string;
  }>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  devices?: Array<{ id: string; name: string }>;
  groups?: Array<{ id: string; name: string }>;
}

interface GroupState {
  groups: Group[];
  users: User[];
  loading: boolean;
  error: string | null;
}

const initialState: GroupState = {
  groups: [],
  users: [],
  loading: false,
  error: null,
};

const GROUPS_API_URL = 'http://localhost:8080/api/groups';
const USERS_API_URL = 'http://localhost:8080/api/users';

export const fetchGroups = createAsyncThunk('groups/fetchGroups', async () => {
  const response = await fetch(GROUPS_API_URL);
  if (!response.ok) throw new Error('Failed to fetch groups');
  return (await response.json()) as Group[];
});

export const createGroup = createAsyncThunk(
  'groups/createGroup',
  async (groupData: { name: string; description?: string; policyIds?: string[]; userIds?: string[] }) => {
    const response = await fetch(GROUPS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(groupData),
    });
    if (!response.ok) throw new Error('Failed to create group');
    return (await response.json()) as Group;
  }
);

export const updateGroup = createAsyncThunk(
  'groups/updateGroup',
  async ({ id, groupData }: { id: string; groupData: { name?: string; description?: string; policyIds?: string[]; userIds?: string[]; deviceIds?: string[] } }) => {
    const response = await fetch(`${GROUPS_API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(groupData),
    });
    if (!response.ok) throw new Error('Failed to update group');
    return (await response.json()) as Group;
  }
);

export const fetchUsers = createAsyncThunk('groups/fetchUsers', async () => {
  const response = await fetch(USERS_API_URL);
  if (!response.ok) throw new Error('Failed to fetch users');
  return (await response.json()) as User[];
});

const groupSlice = createSlice({
  name: 'groups',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Groups
      .addCase(fetchGroups.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.groups = action.payload;
        state.loading = false;
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch groups';
      })
      // Fetch Users
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload;
      })
      // Create Group
      .addCase(createGroup.fulfilled, (state, action) => {
        state.groups.push(action.payload);
      })
      // Update Group
      .addCase(updateGroup.fulfilled, (state, action) => {
        const idx = state.groups.findIndex((g) => g.id === action.payload.id);
        if (idx !== -1) {
          state.groups[idx] = action.payload;
        }
      });
  },
});

export default groupSlice.reducer;
