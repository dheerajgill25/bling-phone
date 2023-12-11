import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CallLog } from "../util/auth";

export const sliceName = "chatListSlice" as const;

interface IInitialState {
  chatListSlice:any;
  personChatList:any;
  
}
const initialState: IInitialState = {
  chatListSlice: [],
  personChatList:[],
};
const chatListSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setChatList(state, action: PayloadAction<any>) {
      state.chatListSlice = action.payload;
    },
    setPersonChatList(state, action: PayloadAction<any>) {
      state.personChatList = action.payload;
    },
  },
});
export const { setChatList, setPersonChatList } = chatListSlice.actions;
export const chatListSliceName = chatListSlice.name;

export { chatListSlice };
