import {
  createSlice,
  miniSerializeError,
  type SerializedError,
} from "@reduxjs/toolkit";
import { match } from "ts-pattern";
import { defaultStore, type AsyncStoreSlice } from "./app";
import { createTypedAsyncThunk, generateThunkActionTypes } from "./common";
import { auth, loginResponse } from "../util/auth";
import { settlePromise } from "../util/settlePromise";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAppUserToken, setFirstTimeLoad, setUserData } from "./appUser";
import { navigationRef } from "../util/navigation";
import { setTimeout } from "../util/setTimeout";
import { showToast } from "./toast";
import { resetCallLogs } from "./callLogs";
import { getProfile, resetProfile } from "./profile";
import { OneSignal } from "react-native-onesignal";

export const sliceName = "user" as const;

/**
 * Reusable type for all actions.
 */
export type RejectValue = {
  reason: "AUTH_REJECTED";
  error: SerializedError;
};

/**
 * Login action.
 */

export const loginActionTypes = generateThunkActionTypes(`${sliceName}/login`);
export const signupActionTypes = generateThunkActionTypes(
  `${sliceName}/signup`
);
export const login = createTypedAsyncThunk<
  loginResponse,
  { username: string; password: string },
  { rejectValue: RejectValue }
>(loginActionTypes.prefix, async (params, { rejectWithValue, dispatch }) => {
  const loginResult = await settlePromise(auth.login(params));
  if (loginResult.status === "rejected") {
    dispatch(
      showToast({ message: String(loginResult?.reason), visible: true })
    );
    return rejectWithValue({
      reason: "AUTH_REJECTED",
      error: miniSerializeError(loginResult.reason),
    });
  }
  if (loginResult.value) {
    await AsyncStorage.setItem(
      "user",
      JSON.stringify({ username: params.username, password: params.password })
    );
    console.log("login data", params);
    await AsyncStorage.setItem(
      "loggedInUser",
      JSON.stringify(loginResult.value)
    );
    await defaultStore.dispatch(getProfile());
    let playerId: any = await AsyncStorage.getItem("oneSignalId");
    if (!playerId) {
      const deviceState = await OneSignal.User.pushSubscription.getTokenAsync();
      playerId = deviceState;
      const verifyDevice = await settlePromise(
        auth.verifyPlayerId(playerId, loginResult?.value?.userId)
      );
      AsyncStorage.setItem("oneSignalId", playerId || "");
    }
    dispatch(setFirstTimeLoad(true));
  }
  return loginResult.value;
});

export const signup = createTypedAsyncThunk<
  loginResponse,
  {
    fullname: string;
    password: string;
    referredBy: string;
    email: string;
    phoneNumber: string;
  },
  { rejectValue: RejectValue }
>(signupActionTypes.prefix, async (params, { dispatch, rejectWithValue }) => {
  const signUpResult = await settlePromise(auth.signup(params));
  if (signUpResult.status === "rejected") {
    dispatch(
      showToast({ message: String(signUpResult?.reason), visible: true })
    );
    return rejectWithValue({
      reason: "AUTH_REJECTED",
      error: miniSerializeError(signUpResult.reason),
    });
  }
  await AsyncStorage.setItem(
    "loggedInUser",
    JSON.stringify(signUpResult.value)
  );
  return signUpResult.value;
});

/**
 * Logout action.
 */
export const logoutActionTypes = generateThunkActionTypes(
  `${sliceName}/logout`
);
export const logout = createTypedAsyncThunk<
  void,
  void,
  { rejectValue: RejectValue }
>(
  logoutActionTypes.prefix,
  async (_, { rejectWithValue, dispatch, getState }) => {
    const _user = await AsyncStorage.getItem("loggedInUser");
    const userData = JSON.parse(String(_user));
    const userId = userData?.userId as string;
    const allKeys = await AsyncStorage.getAllKeys();
    const callRecordKeys = allKeys.filter(key =>
      key.startsWith('call_record_'),
    );
    console.log("callRecordKeys", callRecordKeys);
    await settlePromise(auth.verifyPlayerIdLogout());
    await AsyncStorage.removeItem("user");
    await AsyncStorage.removeItem("accessToken");
    await AsyncStorage.removeItem("loggedInUser");
    await AsyncStorage.removeItem("oneSignalId");
    await AsyncStorage.removeItem("profileData");
    await AsyncStorage.removeItem("completeUserData");
    await AsyncStorage.removeItem("payload");
    await AsyncStorage.multiRemove(callRecordKeys);
    await AsyncStorage.clear;
    dispatch(setAppUserToken(undefined));
    console.log("e");
    dispatch(setUserData(undefined));
    dispatch(resetProfile());
    dispatch(resetCallLogs());
    setTimeout(() => navigationRef.current?.navigate("SignIn"), 1000);
    const clearSessionResult = await settlePromise(auth.logout());
    if (clearSessionResult.status === "rejected") {
      return rejectWithValue({
        reason: "AUTH_REJECTED",
        error: miniSerializeError(clearSessionResult.reason),
      });
    }
  }
);

/**
 * User slice configuration.
 */
type UserRejectState = RejectValue | { error: SerializedError };

export interface UserStoreData {
  name?: string;
  userId?: string;
  phone?: string;
  email?: string;
  worker?: string;
}

export type UserState = {
  action: "checkLoginStatus" | "signup" | "login" | "logout" | "callLogs";
} & AsyncStoreSlice<UserStoreData, UserRejectState>;

export const userSlice = createSlice({
  name: "user",
  initialState: { status: "idle" } as UserState,
  reducers: {},
  extraReducers: (builder) => {
    /**
     * Check login action handling.
     */

    builder.addCase(signup.pending, () => {
      return { action: "signup", status: "pending" };
    });

    builder.addCase(signup.fulfilled, (state, action) => {
      return {
        action: "signup",
        status: "fulfilled",
        email: action.payload.email,
        name: action.payload.name,
        worker: action.payload.worker,
        userId: action.payload.userId,
      };
    });

    builder.addCase(signup.rejected, (_, action) => {
      const actionType = "signup" as const;

      const { requestStatus } = action.meta;

      return match(action.payload)
        .with({ reason: "AUTH_REJECTED" }, ({ reason, error }) => ({
          action: actionType,
          status: requestStatus,
          reason,
          error,
        }))
        .with(undefined, () => ({
          action: actionType,
          status: requestStatus,
          error: action.error,
        }))
        .exhaustive();
    });
    /**
     * Login action handling.
     */
    builder.addCase(login.pending, () => {
      return { action: "login", status: "pending" };
    });

    builder.addCase(login.fulfilled, (state, action) => {
      auth.doPostError({
        message: `SIGIN_SUCCESS With ${action.payload.email} ${action.payload.name}`,
      });
      return {
        action: "login",
        status: "fulfilled",
        email: action.payload.email,
        name: action.payload.name,
        worker: action.payload.worker,
        userId: action.payload.userId,
      };
    });

    builder.addCase(login.rejected, (_, action) => {
      const actionType = "login" as const;

      const { requestStatus } = action.meta;

      return match(action.payload)
        .with({ reason: "AUTH_REJECTED" }, ({ reason, error }) => ({
          action: actionType,
          status: requestStatus,
          reason,
          error,
        }))
        .with(undefined, () => ({
          action: actionType,
          status: requestStatus,
          error: action.error,
        }))
        .exhaustive();
    });

    /**
     * Signup action handling
     */
    //builder.addCase()

    /**
     * Logout action handling.
     */
    builder.addCase(logout.pending, () => {
      return { action: "logout", status: "pending" };
    });
    builder.addCase(logout.fulfilled, () => {
      return {
        action: "logout",
        status: "idle",
        email: "",
      };
    });
    // builder.addCase(profile.fulfilled, (state, action) => {
    //   return {
    //     ...state,
    //     action: "profile",
    //     status: "fulfilled",
    //     phone: action.payload.phone,
    //   };
    // });
    builder.addCase(logout.rejected, (_, action) => {
      const actionType = "logout" as const;

      const { requestStatus } = action.meta;

      return match(action.payload)
        .with({ reason: "AUTH_REJECTED" }, ({ reason, error }) => ({
          action: actionType,
          status: requestStatus,
          reason,
          error,
        }))
        .with(undefined, () => ({
          action: actionType,
          status: requestStatus,
          error: action.error,
        }))
        .exhaustive();
    });
  },
});
