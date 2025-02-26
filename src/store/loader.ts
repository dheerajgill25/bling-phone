import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "loader" as const;

interface IInitialState {
  isLoading: boolean;
}

const initialState: IInitialState = {
  isLoading: false,
};

const loaderSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    showloader(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    hideLoader(state, action: PayloadAction<boolean>) {
      state.isLoading = false;
    },
  },
});

export const { showloader, hideLoader } = loaderSlice.actions;
export const loaderSliceName = loaderSlice.name;

export { loaderSlice };

export default loaderSlice;
