import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "chatListSlice" as const;
interface PersonChatData {
  personChatList: any[];
  totalRows?: number;
  currentPage?: number;
}
interface IInitialState {
  chatListSlice: any;
  personChatData: PersonChatData;
  isChatLoader: boolean;
  headerData: any;
}
interface ChatMessage {
  id: number;
  clientId: number;
  customerNumber: string;
  message: string;
  textType: "SMS" | "MMS";
  status: "incoming" | "outgoing";
  createdDate: string;
  updateddate: string;
  newMessage: boolean;
  count: number;
}
const initialState: IInitialState = {
  chatListSlice: [],
  personChatData: {
    personChatList: [],
    totalRows: 0,
    currentPage: 0,
  },
  isChatLoader: false,
  headerData: null,
};
const chatListSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setChatList(state, action: PayloadAction<any>) {
      const _data = [...state.chatListSlice, ...action.payload]?.sort(
        (a: any, b: any) =>
          (new Date(a.date) as any) - (new Date(b.date) as any)
      );
      state.chatListSlice = _data;
    },
    setPersonChatList(state, action: PayloadAction<PersonChatData>) {
      const {
        personChatList = [],
        currentPage = state.personChatData.currentPage ?? 0,
        totalRows = state.personChatData.totalRows ?? 0,
      } = action.payload;
      if (currentPage == 0) {
        state.personChatData.personChatList = personChatList;
      } else {
        state.personChatData.personChatList = [
          ...state.personChatData.personChatList,
          ...personChatList,
        ];
      }
      state.personChatData.currentPage = currentPage;
      state.personChatData.totalRows = totalRows - 1;
    },
    upDateChatList(state, action: PayloadAction<any>) {
      const idx = state.chatListSlice.findIndex(
        (chat: any) => chat?.profileIds == action?.payload?.profileIds
      );
      if (idx !== -1) {
        state.chatListSlice[idx] = action.payload;
      }
    },
    // updatePersonChatList(state, action: PayloadAction<PersonChatData>) {
    //   const {
    //     personChatList = [],
    //     currentPage = state.personChatData.currentPage ?? 0,
    //     totalRows = state.personChatData.totalRows ?? 0,
    //   } = action.payload;
    //   if (currentPage == 0) {
    //     state.personChatData.personChatList = personChatList;
    //   } else {
    //     state.personChatData.personChatList = [
    //       ...state.personChatData.personChatList,
    //       ...personChatList,
    //     ];
    //   }
    //   state.personChatData.currentPage = currentPage;
    //   state.personChatData.totalRows = totalRows - 1;
    // },
    updatePersonChatList(
      state,
      action: PayloadAction<{ personChatList: ChatMessage }>
    ) {
      const newMessage = action.payload.personChatList;

      const clientExists = state.personChatData.personChatList.some(
        (msg) => msg.clientId === newMessage.clientId
      );

      if (clientExists) {
        state.personChatData.personChatList = [
          newMessage,
          ...state.personChatData.personChatList,
        ];
      }
    },
    chatloader(state, action: PayloadAction<boolean>) {
      state.isChatLoader = action.payload;
    },
    setHeaderData(state, action: PayloadAction<any>) {
      state.headerData = action.payload;
    },
  },
});
export const {
  setChatList,
  setPersonChatList,
  chatloader,
  setHeaderData,
  upDateChatList,
  updatePersonChatList,
} = chatListSlice.actions;
export const chatListSliceName = chatListSlice.name;

export { chatListSlice };
