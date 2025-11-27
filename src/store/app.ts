import { configureStore, type Middleware } from "@reduxjs/toolkit";
import { voiceReducer } from "./voice";
import { userSlice } from "./user";
import { loginAndRegisterSlice } from "./loginAndRegister";
import { profileSlice } from "./profile";
import { toastSlice, toastSliceName } from "./toast";
import { loaderSlice, loaderSliceName } from "./loader";
import { appUserSlice, appUserSliceName } from "./appUser";
import { callHistorySlice, callHistorySliceName } from "./callHistory";
import { chatListSlice, chatListSliceName } from "./ChatList";
import { viberListSlice, viberListSliceName } from "./ViberList";
import { transferListSlice, transferListSliceName } from "./transfer";
import { ticketSlice, sliceName } from "./ticket";

export const logActionType: Middleware = () => (next) => (action) => {
  return next(action);
};

export const createStore = (...middlewares: Middleware[]) =>
  configureStore({
    reducer: {
      [userSlice.name]: userSlice.reducer,
      [loginAndRegisterSlice.name]: loginAndRegisterSlice.reducer,
      voice: voiceReducer,
      [profileSlice.name]: profileSlice.reducer,
      [toastSliceName]: toastSlice.reducer,
      [loaderSliceName]: loaderSlice.reducer,
      [appUserSliceName]: appUserSlice.reducer,
      [callHistorySliceName]: callHistorySlice.reducer,
      [chatListSliceName]: chatListSlice.reducer,
      [viberListSliceName]: viberListSlice.reducer,
      [transferListSliceName]: transferListSlice.reducer,
      [sliceName]: ticketSlice.reducer,
    },
    middleware(getDefaultMiddleware) {
      return getDefaultMiddleware().concat(...middlewares);
    },
  });

export const defaultStore = createStore(logActionType);

export type Store = ReturnType<typeof createStore>;

export type State = ReturnType<Store["getState"]>;

export type Dispatch = Store["dispatch"];
export const appDispatch: Dispatch = defaultStore.dispatch;
export type AsyncStoreSlice<R = {}, S = {}, T = {}, U = {}> =
  | ({ status: "fulfilled" } & R)
  | ({ status: "rejected" } & S)
  | ({ status: "pending" } & T)
  | ({ status: "idle" } & U);
