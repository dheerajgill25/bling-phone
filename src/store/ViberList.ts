import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "viberListSlice" as const;
interface PersonViberData {
  personViberList: any[];
  totalRows?: number;
  currentPage?: number;
}
interface IInitialState {
  viberListSlice: any;
  personViberData: PersonViberData;
  isViberLoader: boolean;
  viberHeaderData: any;
}
interface ViberMessage {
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
  viberListSlice: [],
  personViberData: {
    personViberList: [],
    totalRows: 0,
    currentPage: 0,
  },
  isViberLoader: false,
  viberHeaderData: null,
};
const viberListSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    // setViberList(state, action: PayloadAction<any>) {
    //   const _data = [...state.viberListSlice, ...action.payload].sort(
    //     (a: any, b: any) =>
    //       new Date(b.date).getTime() - new Date(a.date).getTime()
    //   );
    //   state.viberListSlice = _data;
    // },

    setViberList(state, action: PayloadAction<any[]>) {
      const updatedMap = new Map<string, any>();

      action.payload.forEach((incoming) => {
        if (incoming?.profileIds) {
          updatedMap.set(incoming.profileIds, incoming); // No condition on date
        }
      });

      state.viberListSlice = Array.from(updatedMap.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    },
    upDateViberList(state, action: PayloadAction<any>) {
      const idx = state.viberListSlice.findIndex(
        (viber) => viber?.profileIds === action?.payload?.profileIds
      );
      if (idx !== -1) {
        state.viberListSlice[idx] = action.payload;
      } else {
        state.viberListSlice.push(action.payload);
      }

      // Optional: re-sort if needed
      state.viberListSlice.sort(
        (a, b) => getLatestTimestamp(b) - getLatestTimestamp(a)
      );
    },
    setPersonViberList(state, action: PayloadAction<PersonViberData>) {
      const {
        personViberList = [],
        currentPage = state.personViberData.currentPage ?? 0,
        totalRows = state.personViberData.totalRows ?? 0,
      } = action.payload;
      if (currentPage == 0) {
        state.personViberData.personViberList = personViberList;
      } else {
        state.personViberData.personViberList = [
          ...state.personViberData.personViberList,
          ...personViberList,
        ];
      }
      state.personViberData.currentPage = currentPage;
      state.personViberData.totalRows = totalRows - 1;
    },
    updatePersonViberList(
      state,
      action: PayloadAction<{ personViberList: ViberMessage }>
    ) {
      const newMessage = action.payload.personViberList;
      const clientExists = state.personViberData.personViberList.some(
        (msg) => msg.customerNumber === newMessage.customerNumber
      );

      if (clientExists) {
        state.personViberData.personViberList = [
          newMessage,
          ...state.personViberData.personViberList,
        ];
      }
    },
    viberloader(state, action: PayloadAction<boolean>) {
      state.isViberLoader = action.payload;
    },
    setViberHeaderData(state, action: PayloadAction<any>) {
      state.viberHeaderData = action.payload;
    },
  },
});
function getLatestTimestamp(viber: any): number {
  return new Date(
    viber.messageTime || viber.updatedDate || viber.createdDate || 0
  ).getTime();
}
export const {
  setViberList,
  setPersonViberList,
  viberloader,
  setViberHeaderData,
  upDateViberList,
  updatePersonViberList,
} = viberListSlice.actions;
export const viberListSliceName = viberListSlice.name;

export { viberListSlice };
