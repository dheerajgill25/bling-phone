import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const sliceName = "ticketSlice" as const;
export interface ITicketStatus {
  id: number;
  clientId: number;
  title: string;
  description: string;
  sequence: number;
  createdDate: Date | string;
  updatedDate: Date | string;
  dueDate: Date | string;
  ticketStatus: string;
  assignee: string;
  priority: string;
  isArchive: boolean;
}
export interface ICategory {
  id: number;
  clientId: number;
  name: string;
  description: string;
  createdDate: string;
  updatedDate: string;
  isActive: boolean;
}
export interface IUser {
  id: number;
  clientId: number;
  fullName: string;
  email: string;
  username: string;
  subClientId: number;
  roleType: "SUPERVISOR" | "USER" | "ADMIN";
  createdDate: string;
  updateddate: string;
  isDeleted: boolean;
  deletedDate: string;
  paymentStatus: boolean;
  paymentId: string | null;
  extension: string | null;
  deleted: boolean;
}
export interface ITicket {
  id: number;
  clientId: number;
  assigneeId: number;
  crmId: number | null;
  ticketStatus: string;
  title: string;
  description: string;
  createdBy: string;
  priority: string;
  assignee: string;
  dueDate: string;
  startDate: string;
  createdDate: string;
  updatedDate: string;
  createdById: number;
  isArchive: boolean;
  ticketCategoryIds: string;
  isAiCsTicket: boolean | null;
  aiCsTicket: boolean;
}

interface IInitialState {
  ticketStatus: ITicketStatus[];
  categories: ICategory[];
  archiveTickets: ITicket[];
  showArchiveModal: boolean;
  isUpdate: boolean;
  selectedTicketId: number;
  createdTicket: ITicket;
  newTicketCreated: boolean;
}
const initialState: IInitialState = {
  ticketStatus: [],
  categories: [],
  archiveTickets: [],
  showArchiveModal: false,
  isUpdate: false,
  selectedTicketId: -1,
  createdTicket: {} as ITicket,
  newTicketCreated: false,
};
const ticketSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setTicketStatuses(state, action: PayloadAction<ITicketStatus[]>) {
      state.ticketStatus = action.payload;
    },
    setCategories(state, action: PayloadAction<ICategory[]>) {
      state.categories = action.payload;
    },
    setArchiveTickets(state, action: PayloadAction<ITicket[]>) {
      state.archiveTickets = action.payload;
    },
    setShowArchiveModal(state, action: PayloadAction<boolean>) {
      state.showArchiveModal = action.payload;
    },
    setSelectedTicketId(state, action: PayloadAction<number>) {
      state.selectedTicketId = action.payload;
    },
    setCreatedTicket(state, action: PayloadAction<ITicket>) {
      state.createdTicket = action.payload;
    },
    setIsUpdate(state, action: PayloadAction<boolean>) {
      state.isUpdate = action.payload;
    },
    setNewTicketCreated(state, action: PayloadAction<boolean>) {
      state.newTicketCreated = action.payload;
    },
  },
});
export const {
  setTicketStatuses,
  setCategories,
  setArchiveTickets,
  setShowArchiveModal,
  setSelectedTicketId,
  setCreatedTicket,
  setIsUpdate,
  setNewTicketCreated,
} = ticketSlice.actions;
export const transferListSliceName = ticketSlice.name;

export { ticketSlice };
