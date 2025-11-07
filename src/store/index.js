import { configureStore } from '@reduxjs/toolkit';
import surveyReducer from './surveySlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    survey: surveyReducer,
    ui: uiReducer,
  },
});
