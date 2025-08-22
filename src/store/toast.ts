import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "toast" as const;
export interface IToast {
  visible: boolean;
  message: string;
  appName?: string;
  avatar?: string;
  senderName?: string;
  unreadCount?: number;
  timestamp?: any;
  data?: any;
}
interface IInitialState {
  toast: IToast;
}
const initialState: IInitialState = {
  toast: {} as IToast,
};
const toastSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    showToast(state, action: PayloadAction<IToast>) {
      state.toast = action.payload;
    },
  },
});
export const { showToast } = toastSlice.actions;
export const toastSliceName = toastSlice.name;

export { toastSlice };
