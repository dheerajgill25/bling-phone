import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface FeaturesState {
  data: any | null;
  error: string | null;
}

const initialState: FeaturesState = {
  data: null,
  error: null,
};

export const featuresSlice = createSlice({
  name: "features",
  initialState,
  reducers: {
    setFeaturesSuccess(state, action: PayloadAction<any>) {
      state.data = action.payload;
    },
    setFeaturesError(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
  },
});

export const { setFeaturesSuccess, setFeaturesError } = featuresSlice.actions;
