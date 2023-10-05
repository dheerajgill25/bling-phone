import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "appUser" as const;
export interface ICallReceipt {
  phoneNumber: string;
  name: string;
}
export interface IappUser {
  token: string | undefined;
  isLoggedIn: boolean;
}
interface IInitialState {
  appUser: IappUser;
  callReceipt: ICallReceipt;
}
const initialState: IInitialState = {
  appUser: {} as IappUser,
  callReceipt: {} as ICallReceipt,
};
const appUserSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setAppUserToken(state, action: PayloadAction<string | undefined>) {
      state.appUser.token = action.payload;
    },
    setCallReceipt(state, action: PayloadAction<ICallReceipt>) {
      state.callReceipt = action.payload;
    },
  },
});
export const { setAppUserToken, setCallReceipt } = appUserSlice.actions;
export const appUserSliceName = appUserSlice.name;

export { appUserSlice };
