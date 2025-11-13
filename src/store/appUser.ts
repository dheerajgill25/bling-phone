import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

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
    customerNo: "";
  };
  userData: any;
  originalUserData: any; // New field to store original login data
  outgoingNumber: string;
  conferenceId: string;
  businessList: any[]; // Initialize as empty array
  currentBusinessId: any; // Track current business
  countryCode: string; // Track current business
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
  originalUserData: null, // Initialize as null
  outgoingNumber: "",
  conferenceId: "",
  businessList: [], // Initialize as empty array
  currentBusinessId: null, // Initialize as null
  countryCode: "",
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
      const _digits = state.digits.concat(action.payload);
      state.digits = _digits;
    },
    resetDigits(state) {
      state.digits = "";
    },
    setHasAccept(state, action: PayloadAction<boolean>) {
      state.hasAccept = action.payload;
    },
    setIncomingCount(state, action: PayloadAction<number>) {
      const _count = state.incomingCount + action.payload;
      state.incomingCount = _count;
    },
    setDescreseIncomingCount(state, action: PayloadAction<number>) {
      const _count = state.incomingCount - action.payload;
      state.incomingCount = _count;
    },
    setMultipleCallInvity(state, action: PayloadAction<any[]>) {
      const _calls = state.callInvites.concat(action.payload);
      state.callInvites = Array.from(new Set(_calls));
    },
    setRemoveMultipleCallInvity(state, action: PayloadAction<string>) {
      const _calls = state.callInvites.filter(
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
        customerNo: "";
      }>
    ) {
      state.messageModal = action.payload;
    },
    // Modified to handle both userData and originalUserData on login
    setUserData(state, action: PayloadAction<any>) {
      console.log("1");
      state.userData = action.payload;
    },

    // New action to set original user data explicitly
    setProfileUserData(state, action: PayloadAction<any>) {
      console.log("2");

      state.userData = {
        ...state.userData,
        ...action.payload,
      };
    },
    setStoredUserData(state, action: PayloadAction<any>) {
      console.log("3");
      state.userData = action.payload;
    },
    setOriginalUserData(state, action: PayloadAction<any>) {
      if (action.payload.agentId && !action.payload.client) {
        state.originalUserData = action.payload;
      }
      if (!action.payload.agentId && action.payload.client) {
        state.originalUserData = {
          ...state.originalUserData,
          ...action.payload,
        };
      }
    },
    // Modified to handle client data replacement during business switch
    // setUserClientData(state, action: PayloadAction<any>) {
    //   state.userData = action.payload;
    // },

    // New action to append dialer data to userData
    appendDialerDataToUser(state, action: PayloadAction<any>) {
      console.log("4");
      console.log("action.payload", action.payload);

      state.userData.client = {
        ...state.userData.client,
        ...action.payload,
        id: state.userData.client.id,
        clientId: action.payload.clientId,
      };
    },
    // New action to set business list
    setBusinessList(state, action: PayloadAction<any[]>) {
      state.businessList = action.payload; // Changed from businessList to usersList
    },
    // New action to set current business ID
    setCurrentBusinessId(state, action: PayloadAction<string | null>) {
      state.currentBusinessId = action.payload; // Changed from currentBusinessId to currentAgentId
    },
    // New action to reset to original user data
    resetToOriginalUser(state) {
      if (state.originalUserData) {
        console.log("5");
        state.userData = { ...state.originalUserData };
        state.currentBusinessId = null;
      }
    },
    clearOriginalUserData(state) {
      state.originalUserData = null;
      state.currentBusinessId = null;
      state.businessList = [];
    },
    setOutgoingNumber(state, action: PayloadAction<string>) {
      state.outgoingNumber = action.payload;
    },
    setConferenceId(state, action: PayloadAction<string>) {
      state.conferenceId = action.payload;
    },
    setCountryCode(state, action: PayloadAction<string>) {
      state.countryCode = action.payload;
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
  setProfileUserData,
  setStoredUserData,
  setOriginalUserData,
  // setUserClientData,
  appendDialerDataToUser,
  setBusinessList,
  setCurrentBusinessId,
  resetToOriginalUser,
  clearOriginalUserData,
  setOutgoingNumber,
  setConferenceId,
  setCountryCode
} = appUserSlice.actions;

export const appUserSliceName = appUserSlice.name;
export { appUserSlice };
