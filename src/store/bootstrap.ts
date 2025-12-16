import { miniSerializeError, type SerializedError } from "@reduxjs/toolkit";
import {
  Voice,
  Call as TwilioCall,
  CallInvite as TwilioCallInvite,
} from "@twilio/voice-react-native-sdk";
import { createTypedAsyncThunk, generateThunkActionTypes } from "./common";
import { handleCall } from "./voice/call/activeCall";
import { receiveCallInvite, removeCallInvite } from "./voice/call/callInvite";
import { getNavigate } from "../util/navigation";
import { settlePromise } from "../util/settlePromise";
import { voice } from "../util/voice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "../util/auth";
import { login, UserStoreData } from "./user";
import { useSelector } from "react-redux";
import { State } from "./app";
import inAppMessaging from '@react-native-firebase/in-app-messaging';

// Type Definitions
export type BootstrapUserRejectValue =
  | { reason: "CHECK_LOGIN_STATUS_REJECTED" }
  | { reason: "GET_ACCESS_TOKEN_REJECTED" }
  | { reason: "REGISTER_REJECTED" };

export type BootstrapUserFulfillValue = "NOT_LOGGED_IN" | "LOGGED_IN";

export const bootstrapUserActionTypes =
  generateThunkActionTypes("bootstrap/user");

export const bootstrapUser = createTypedAsyncThunk<
  BootstrapUserFulfillValue,
  void,
  { rejectValue: BootstrapUserRejectValue }
>(bootstrapUserActionTypes.prefix, async (_, { dispatch, rejectWithValue }) => {
  try {
    const user = await AsyncStorage.getItem("loggedInUser");
    const _user: UserStoreData | null = JSON.parse(user || "null");
    if (_user) {
      const loginResponse = {
        email: _user.email ?? "",
        name: _user.name ?? "",
        worker: _user.worker ?? "",
        userId: _user.userId ?? "",
      };

      const requestId = String(new Date().getTime());
      const originalArgs = { username: _user.email ?? "" };

      dispatch(
        login.fulfilled(loginResponse, requestId, {
          ...originalArgs,
          password: "",
        })
      );
      // Allow user to receive messages now setup is complete
      await inAppMessaging().setMessagesDisplaySuppressed(false);
      // if (_user.userId) {
      //   const getAccessTokenResult = await dispatch(getAccessToken());
      //   if (getAccessToken.rejected.match(getAccessTokenResult)) {
      //     return rejectWithValue({ reason: "GET_ACCESS_TOKEN_REJECTED" });
      //   }
      // }
      return "LOGGED_IN";
    }

    return "NOT_LOGGED_IN";
  } catch (error) {
    return rejectWithValue({ reason: "CHECK_LOGIN_STATUS_REJECTED" });
  } finally {
  }
});

// Action for Bootstrapping Call Invites
export type BootstrapCallInvitesRejectValue = {
  reason: "NATIVE_MODULE_REJECTED";
  error: SerializedError;
};

export const bootstrapCallInvitesActionTypes = generateThunkActionTypes(
  "bootstrap/callInvites"
);

export const bootstrapCallInvites = createTypedAsyncThunk<
  void,
  void,
  { rejectValue: BootstrapCallInvitesRejectValue }
>(
  bootstrapCallInvitesActionTypes.prefix,
  async (_, { dispatch, getState, rejectWithValue }) => {
    try {
      const handlePendingCallInvite = async (callInvite: TwilioCallInvite) => {
        await dispatch(receiveCallInvite(callInvite));
      };

      voice.on(Voice.Event.CallInvite, handlePendingCallInvite);

      const handleSettledCallInvite = (callInvite: TwilioCallInvite) => {
        const callSid = callInvite.getCallSid();
        const callInviteEntities = getState().voice.call.callInvite.entities;
        const callInviteEntity = Object.values(callInviteEntities).find(
          (entity) => entity?.info.callSid === callSid
        );

        if (callInviteEntity) {
          dispatch(removeCallInvite(callInviteEntity.id));
        }
      };

      voice.on(
        Voice.Event.CallInvite,
        (callInvite: TwilioCallInvite, call: TwilioCall) => {
          dispatch(handleCall({ call }));
          handleSettledCallInvite(callInvite);

          const navigate = getNavigate();
          if (navigate) {
            const callSid = callInvite.getCallSid();
            navigate("Call", { callSid });
          }
        }
      );

      // Handle existing pending call invites
      const callInvitesResult = await settlePromise(voice.getCallInvites());
      if (callInvitesResult.status === "rejected") {
        return rejectWithValue({
          reason: "NATIVE_MODULE_REJECTED",
          error: miniSerializeError(callInvitesResult.reason),
        });
      }

      for (const callInvite of callInvitesResult.value.values()) {
        await handlePendingCallInvite(callInvite);
      }
    } catch (error) {
      return rejectWithValue({
        reason: "NATIVE_MODULE_REJECTED",
        error: miniSerializeError(error),
      });
    } finally {
    }
  }
);

// Action for Bootstrapping Calls
export type BootstrapCallsRejectValue = {
  reason: "NATIVE_MODULE_REJECTED";
  error: SerializedError;
};

export const bootstrapCallsActionTypes =
  generateThunkActionTypes("bootstrap/call");

export const bootstrapCalls = createTypedAsyncThunk<
  void,
  void,
  { rejectValue: BootstrapCallsRejectValue }
>(
  bootstrapCallsActionTypes.prefix,
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const callsResult = await settlePromise(voice.getCalls());
      if (callsResult.status === "rejected") {
        return rejectWithValue({
          reason: "NATIVE_MODULE_REJECTED",
          error: miniSerializeError(callsResult.reason),
        });
      }

      for (const call of callsResult.value.values()) {
        await dispatch(handleCall({ call }));
      }
    } catch (error) {
      return rejectWithValue({
        reason: "NATIVE_MODULE_REJECTED",
        error: miniSerializeError(error),
      });
    } finally {
    }
  }
);

// Action for Bootstrapping Navigation
export const bootstrapNavigationActionTypes = generateThunkActionTypes(
  "bootstrap/navigation"
);

export const bootstrapNavigation = createTypedAsyncThunk(
  bootstrapNavigationActionTypes.prefix,
  (_, { getState }) => {
    const state = getState();
    const navigate = getNavigate();

    if (navigate && state.voice.call.activeCall.ids.length) {
      navigate("Call", {});
    }
  }
);

// Action for Bootstrapping OneSignal
export const bootstarapOneSignalType = generateThunkActionTypes(
  "bootstrap/oneSignal"
);

export const bootstrapOneSignal = createTypedAsyncThunk(
  bootstarapOneSignalType.prefix,
  async (_, { getState, dispatch, rejectWithValue }) => {
    const userData = useSelector((state: State) => state.appUser.userData);
    try {
      const user = getState().user;

      if (user.status !== "fulfilled") {
        return rejectWithValue({
          reason: "PROFILE_ERROR",
          error: miniSerializeError("User Not Exist"),
        });
      }

      const userId = userData.client.id as string;
      const profileResult = await settlePromise(auth.getProfile(userId));

      if (profileResult.status === "rejected") {
        return rejectWithValue({
          reason: "PROFILE_ERROR",
          error: miniSerializeError(profileResult.reason),
        });
      }
      if (!profileResult.value) {
        throw new Error("Phone number data is undefined");
      }
      const phoneNumberResult = await settlePromise(auth.getPhone(userId));

      if (phoneNumberResult.status === "rejected") {
        return rejectWithValue({
          reason: "PROFILE_ERROR",
          error: miniSerializeError(phoneNumberResult.reason),
        });
      }
    } catch (error) {
      return rejectWithValue({
        reason: "ONE_SIGNAL_ERROR",
        error: miniSerializeError(error),
      });
    } finally {
    }
  }
);
