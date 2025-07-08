import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CallLog } from "../util/auth";

export const sliceName = "callHistory" as const;

interface IInitialState {
  callHistory: CallLog[];
  phoneNumber: any;
}
const initialState: IInitialState = {
  callHistory: [],
  phoneNumber: null,
};
const callHistorySlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setCallHistory(state, action: PayloadAction<CallLog[]>) {
      state.callHistory = action.payload;
    },
    setPhoneNumber(state, action: PayloadAction<string>) {
      console.log("action.payload", action.payload);

      state.phoneNumber = action.payload;
    },
  },
});
export const { setCallHistory, setPhoneNumber } = callHistorySlice.actions;
export const callHistorySliceName = callHistorySlice.name;

export { callHistorySlice };
