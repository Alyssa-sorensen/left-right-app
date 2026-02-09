import { createSlice } from '@reduxjs/toolkit';

interface ScoreState {
  correct: number;
  incorrect: number;
  streak: number;
}

const initialState: ScoreState = {
  correct: 0,
  incorrect: 0,
  streak: 0,
};

const scoreSlice = createSlice({
  name: 'score',
  initialState,
  reducers: {
    incrementCorrect(state) {
      state.correct += 1;
      state.streak += 1;
    },
    incrementIncorrect(state) {
      state.incorrect += 1;
      state.streak = 0;
    },
    resetScore(state) {
      state.correct = 0;
      state.incorrect = 0;
      state.streak = 0;
    },
  },
});

export const { incrementCorrect, incrementIncorrect, resetScore } =
  scoreSlice.actions;
export default scoreSlice.reducer;
