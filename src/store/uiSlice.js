import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isKioskMode: false,
  idleTimeout: 60, // seconds
  isIdle: false,
  lastActivity: Date.now(),
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setKioskMode: (state, action) => {
      state.isKioskMode = action.payload;
    },
    updateActivity: (state) => {
      state.lastActivity = Date.now();
      state.isIdle = false;
    },
    setIdle: (state, action) => {
      state.isIdle = action.payload;
    },
  },
});

export const { setKioskMode, updateActivity, setIdle } = uiSlice.actions;

export default uiSlice.reducer;

// Selectors
export const selectIsKioskMode = (state) => state.ui.isKioskMode;
export const selectIsIdle = (state) => state.ui.isIdle;
export const selectIdleTimeout = (state) => state.ui.idleTimeout;
