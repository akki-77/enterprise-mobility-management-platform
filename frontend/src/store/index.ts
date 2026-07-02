import { configureStore } from '@reduxjs/toolkit';
import deviceReducer from '../features/deviceSlice';
import policyReducer from '../features/policySlice';
import groupReducer from '../features/groupSlice';
import dashboardReducer from '../features/dashboardSlice';

export const store = configureStore({
  reducer: {
    devices: deviceReducer,
    policies: policyReducer,
    groups: groupReducer,
    dashboard: dashboardReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
