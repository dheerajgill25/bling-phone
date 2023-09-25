import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "appUser" as const;
export interface IappUser {
  token: string | undefined;
  isLoggedIn: boolean;
}
interface IInitialState {
  appUser: IappUser;
}
const initialState: IInitialState = {
  appUser: {} as IappUser,
};
const appUserSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setAppUserToken(state, action: PayloadAction<string | undefined>) {
      state.appUser.token = action.payload;
    },
  },
});
export const { setAppUserToken } = appUserSlice.actions;
export const appUserSliceName = appUserSlice.name;

export { appUserSlice };
