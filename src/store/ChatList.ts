import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "chatListSlice" as const;

interface PersonChatData {
  personChatList: any[];
  totalRows: number;
  currentPage: number;
}

interface IInitialState {
  chatListSlice: any;
  personChatData: PersonChatData;
  isChatLoader: boolean;
}

const initialState: IInitialState = {
  chatListSlice: [],
  personChatData: {
    personChatList: [],
    totalRows: 0,
    currentPage: 0,
  },
  isChatLoader: false,
};

const chatListSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setChatList(state, action: PayloadAction<any>) {
      const _data = action.payload?.sort(
        (a: any, b: any) =>
          (new Date(a.date) as any) - (new Date(b.date) as any)
      );
      state.chatListSlice = _data;
    },
    setPersonChatList(state, action: PayloadAction<PersonChatData>) {
      const { personChatList, currentPage, totalRows } = action.payload;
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
    chatloader(state, action: PayloadAction<boolean>) {
      state.isChatLoader = action.payload;
    },
  },
});

export const { setChatList, setPersonChatList, chatloader } =
  chatListSlice.actions;

export const chatListSliceName = chatListSlice.name;

export { chatListSlice };

export default chatListSlice;
