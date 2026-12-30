import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getPickupHistory, approvePickup, rejectPickup } from '../services/pickupService';

export const fetchPickupHistory = createAsyncThunk(
  'pickup/fetchHistory',
  async (params, { rejectWithValue }) => {
    try {
      const res = await getPickupHistory(params);
      return res;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const approvePickupThunk = createAsyncThunk(
  'pickup/approve',
  async ({ id, remarks }, { rejectWithValue }) => {
    try {
      const res = await approvePickup(id, remarks);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const rejectPickupThunk = createAsyncThunk(
  'pickup/reject',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      const res = await rejectPickup(id, reason);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const pickupSlice = createSlice({
  name: 'pickup',
  initialState: {
    history: [],
    total: 0,
    loading: false,
    error: null,
    currentPickup: null,
  },
  reducers: {
    setCurrentPickup: (state, action) => { state.currentPickup = action.payload; },
    clearCurrentPickup: (state) => { state.currentPickup = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPickupHistory.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPickupHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.history = action.payload.data || [];
        state.total = action.payload.pagination?.total || 0;
      })
      .addCase(fetchPickupHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setCurrentPickup, clearCurrentPickup } = pickupSlice.actions;
export default pickupSlice.reducer;
