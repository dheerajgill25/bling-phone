import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "transferListSlice" as const;
export interface ITransferlist {
  id: number;
  fromNumber: string | null;
  toNumber: string | null;
  personName: string;
  clientId: number;
  createdDate: Date;
  updatedDate: Date;
}
interface IInitialState {
  transferList: ITransferlist[];
  activeTransferCall?: boolean;
  transferCallInfo: any[];
  showConfirmation: boolean;
  callFromTable: boolean;
  outgoing: boolean;
  callSid?: string;
  ownNumberPushed?: boolean;
}
const initialState: IInitialState = {
  transferList: [],
  activeTransferCall: false,
  transferCallInfo: [],
  showConfirmation: false,
  callFromTable: false,
  outgoing: false,
  callSid: "",
  ownNumberPushed: false,
};
const transferListSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setTransferList(state, action: PayloadAction<ITransferlist[]>) {
      state.transferList = action.payload;
    },

    setActiveTransferCall(state, action: PayloadAction<boolean>) {
      state.activeTransferCall = action.payload;
    },
    setTransferCallInfo(state, action: PayloadAction<any>) {
      state.transferCallInfo = [...state.transferCallInfo, action.payload];
    },
    removeTransferCallInfo(state, action: PayloadAction<string>) {
      const data = state?.transferCallInfo?.filter(
        (element) => element?.response?.uuid !== action?.payload
      );
      state.transferCallInfo = data;
    },
    setConfirmationModal(state, action: PayloadAction<boolean>) {
      state.showConfirmation = action.payload;
    },
    setCallFromTable(state, action: PayloadAction<boolean>) {
      state.callFromTable = action.payload;
    },
    setOutgoing(state, action: PayloadAction<boolean>) {
      state.outgoing = action.payload;
    },
    setCallSid(state, action: PayloadAction<string>) {
      state.callSid = action.payload;
    },
    setOwnNumberPushed(state, action: PayloadAction<boolean>) {
      state.ownNumberPushed = action.payload;
    },
  },
});
export const {
  setTransferList,
  setActiveTransferCall,
  setTransferCallInfo,
  removeTransferCallInfo,
  setConfirmationModal,
  setCallFromTable,
  setOutgoing,
  setCallSid,
  setOwnNumberPushed,
} = transferListSlice.actions;
export const transferListSliceName = transferListSlice.name;

export { transferListSlice };
