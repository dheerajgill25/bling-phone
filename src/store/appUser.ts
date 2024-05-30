import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { _, boolean } from "ts-pattern/dist/patterns";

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
  isHold: boolean;
  channel: any;
  planEndDate: Date | any
  queueDialog: boolean;
  callDisconnect: boolean;
  digits: string
}
const initialState: IInitialState = {
  appUser: {} as IappUser,
  callReceipt: {} as ICallReceipt,
  isHold: false,
  channel: null,
  planEndDate: "",
  queueDialog: false,
  callDisconnect: false,
  digits: ""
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
    setCallHold(state, action: PayloadAction<boolean>) {
      state.isHold = action.payload;
    },
    setChannel(state, action: PayloadAction<any>) {
      state.channel = action.payload;
    },
    setPlanEndDate(state, action: PayloadAction<any>) {
      state.planEndDate = action.payload;
    },
    setQueueDialog(state, action: PayloadAction<boolean>) {
      state.queueDialog = action.payload;
    },
    setCallDisConnect(state, action: PayloadAction<boolean>) {
      state.callDisconnect = action.payload;
    },
    setDigits(state, action: PayloadAction<string>) {
      let _digits = state.digits.concat(action.payload);
      state.digits = _digits;
    },
  },
});
export const { setAppUserToken, setCallReceipt, setCallHold, setChannel, setPlanEndDate, setQueueDialog, setDigits, setCallDisConnect } =
  appUserSlice.actions;
export const appUserSliceName = appUserSlice.name;

export { appUserSlice };
