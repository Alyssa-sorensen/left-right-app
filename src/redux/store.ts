import { configureStore } from '@reduxjs/toolkit';
import promptReducer from './promptSlice';
import scoreReducer from './scoreSlice';

export const store = configureStore({
  reducer: {
    prompt: promptReducer,
    score: scoreReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
