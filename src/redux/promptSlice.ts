import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type Direction = 'left' | 'right';

interface PromptState {
  currentDirection: Direction | null;
  isActive: boolean;
}

const initialState: PromptState = {
  currentDirection: null,
  isActive: false,
};

const promptSlice = createSlice({
  name: 'prompt',
  initialState,
  reducers: {
    setDirection(state, action: PayloadAction<Direction>) {
      state.currentDirection = action.payload;
      state.isActive = true;
    },
    clearPrompt(state) {
      state.currentDirection = null;
      state.isActive = false;
    },
  },
});

export const { setDirection, clearPrompt } = promptSlice.actions;
export default promptSlice.reducer;
