import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CallLog } from "../util/auth";

export const sliceName = "chatListSlice" as const;
interface PersonChatData {
  personChatList: [];
  totalRows: number;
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
  },
  isChatLoader: false,
};
const chatListSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setChatList(state, action: PayloadAction<any>) {
      state.chatListSlice = action.payload;
    },
    setPersonChatList(state, action: PayloadAction<PersonChatData>) {
      state.personChatData = {
        personChatList: state.personChatData.personChatList
          ? action.payload.personChatList
          : [
              ...state.personChatData.personChatList,
              ...action.payload.personChatList,
            ],
        totalRows: action.payload.totalRows,
      };
     
      
    },
    chatloader(state, action: PayloadAction<boolean>) {
      state.isChatLoader = action.payload;
    },
  },
});
export const { setChatList, setPersonChatList, chatloader } = chatListSlice.actions;
export const chatListSliceName = chatListSlice.name;

export { chatListSlice };
