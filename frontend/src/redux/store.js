import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import pickupReducer from './pickupSlice';
import dashboardReducer from './dashboardSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    pickup: pickupReducer,
    dashboard: dashboardReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});
