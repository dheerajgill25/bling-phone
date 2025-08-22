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
  isHold: boolean;
  isMute: boolean;
  channel: any;
  planEndDate: Date | any;
  queueDialog: boolean;
  callDisconnect: boolean;
  digits: string;
  hasAccept: boolean;
  incomingCount: number;
  callInvites: any[];
  uuid: string;
  requestId: string;
  firstTimeLoad: boolean;
  timestamp: number;
  messageModal: {
    show: boolean;
    customerNo: string;
  };
  userData: any;
  outgoingNumber: string;
  conferenceId: string;
}
const initialState: IInitialState = {
  appUser: {} as IappUser,
  callReceipt: {} as ICallReceipt,
  isHold: false,
  isMute: false,
  channel: null,
  planEndDate: "",
  queueDialog: false,
  callDisconnect: false,
  digits: "",
  hasAccept: false,
  incomingCount: 0,
  callInvites: [],
  uuid: "",
  requestId: "",
  firstTimeLoad: false,
  timestamp: 0,
  messageModal: {
    show: false,
    customerNo: "",
  },
  userData: null,
  outgoingNumber: "",
  conferenceId: "",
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
    setMuteCall(state, action: PayloadAction<boolean>) {
      state.isMute = action.payload;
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
    resetDigits(state) {
      state.digits = "";
    },
    setHasAccept(state, action: PayloadAction<boolean>) {
      state.hasAccept = action.payload;
    },
    setIncomingCount(state, action: PayloadAction<number>) {
      let _count = state.incomingCount + action.payload;
      state.incomingCount = _count;
    },
    setDescreseIncomingCount(state, action: PayloadAction<number>) {
      let _count = state.incomingCount - action.payload;
      state.incomingCount = _count;
    },
    setMultipleCallInvity(state, action: PayloadAction<any[]>) {
      let _calls = state.callInvites.concat(action.payload);
      state.callInvites = Array.from(new Set(_calls));
    },
    setRemoveMultipleCallInvity(state, action: PayloadAction<string>) {
      let _calls = state.callInvites.filter(
        (element) => element.customerNumber !== action.payload
      );
      state.callInvites = _calls;
    },
    setUUId(state, action: PayloadAction<string>) {
      state.uuid = action.payload;
    },
    setRequestId(state, action: PayloadAction<string>) {
      state.requestId = action.payload;
    },
    setFirstTimeLoad(state, action: PayloadAction<boolean>) {
      state.firstTimeLoad = action.payload;
    },
    setTimeStamp(state, action: PayloadAction<number>) {
      state.timestamp = action.payload;
    },
    setMessageModal(
      state,
      action: PayloadAction<{
        show: boolean;
        customerNo: string;
      }>
    ) {
      state.messageModal = action.payload;
    },
    setUserData(state, action: PayloadAction<{ userData: any }>) {
      state.userData = action.payload;
    },
    setOutgoingNumber(state, action: PayloadAction<string>) {
      state.outgoingNumber = action.payload;
    },
    setConferenceId(state, action: PayloadAction<string>) {
      state.conferenceId = action.payload;
    },
  },
});
export const {
  setAppUserToken,
  setCallReceipt,
  setCallHold,
  setChannel,
  setPlanEndDate,
  setQueueDialog,
  setDigits,
  setCallDisConnect,
  setHasAccept,
  setIncomingCount,
  setDescreseIncomingCount,
  setMultipleCallInvity,
  setRemoveMultipleCallInvity,
  setUUId,
  setRequestId,
  resetDigits,
  setMuteCall,
  setFirstTimeLoad,
  setTimeStamp,
  setMessageModal,
  setUserData,
  setOutgoingNumber,
  setConferenceId,
} = appUserSlice.actions;
export const appUserSliceName = appUserSlice.name;

export { appUserSlice };
