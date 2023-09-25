import { miniSerializeError, type SerializedError } from "@reduxjs/toolkit";
import {
  Voice,
  Call as TwilioCall,
  CallInvite as TwilioCallInvite,
  CallInvite,
} from "@twilio/voice-react-native-sdk";
import { createTypedAsyncThunk, generateThunkActionTypes } from "./common";
import { handleCall } from "./voice/call/activeCall";
import { receiveCallInvite, removeCallInvite } from "./voice/call/callInvite";
import { getNavigate, navigationRef } from "../util/navigation";
import { settlePromise } from "../util/settlePromise";
import { voice } from "../util/voice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loginAndRegister } from "./loginAndRegister";
import OneSignal from "react-native-onesignal";
import Sound from "react-native-sound";
import { auth } from "../util/auth";
/**
 * Bootstrap user action. Gets the login-state of the user, and if logged in
 * get an access token and register the user for incoming calls.
 */
export type BootstrapUserRejectValue =
  | {
      reason: "CHECK_LOGIN_STATUS_REJECTED";
    }
  | {
      reason: "GET_ACCESS_TOKEN_REJECTED";
    }
  | {
      reason: "REGISTER_REJECTED";
    };
export type BootstrapUserFulfillValue = "NOT_LOGGED_IN" | "LOGGED_IN";
export const bootstrapUserActionTypes = generateThunkActionTypes("bootstrap/user");
export const bootstrapUser = createTypedAsyncThunk<
  BootstrapUserFulfillValue,
  void,
  { rejectValue: BootstrapUserRejectValue }
>(bootstrapUserActionTypes.prefix, async (_, { dispatch, rejectWithValue }) => {
  const storedParam = await AsyncStorage.getItem("user");

  if (!storedParam) {
    return rejectWithValue({ reason: "CHECK_LOGIN_STATUS_REJECTED" });
  }
  const param = JSON.parse(storedParam || "") as {
    username: string;
    password: string;
  };
  const checkLoginStatusResult = await dispatch(loginAndRegister(param));

  if (loginAndRegister.rejected.match(checkLoginStatusResult)) {
    return rejectWithValue({ reason: "CHECK_LOGIN_STATUS_REJECTED" });
  }

  // const getAccessTokenResult = await dispatch(getAccessToken());
  // if (getAccessToken.rejected.match(getAccessTokenResult)) {
  //   return rejectWithValue({ reason: "GET_ACCESS_TOKEN_REJECTED" });
  // }

  // const registerResult = await dispatch(register());
  // if (register.rejected.match(registerResult)) {
  //   return rejectWithValue({ reason: "REGISTER_REJECTED" });
  // }

  return "LOGGED_IN";
});

/**
 * Bootstrap call invites. Retreives all existing call invites.
 */
export type BootstrapCallInvitesRejectValue = {
  reason: "NATIVE_MODULE_REJECTED";
  error: SerializedError;
};
export const bootstrapCallInvitesActionTypes = generateThunkActionTypes("bootstrap/callInvites");
export const bootstrapCallInvites = createTypedAsyncThunk<
  void,
  void,
  { rejectValue: BootstrapCallInvitesRejectValue }
>(bootstrapCallInvitesActionTypes.prefix, async (_, { dispatch, getState, rejectWithValue }) => {
  /**
   * Handle an incoming, pending, call invite.
   */
  const handlePendingCallInvite = async (callInvite: TwilioCallInvite) => {
    console.log("handle-----", callInvite);
    await dispatch(receiveCallInvite(callInvite));
  };
  voice.on(Voice.Event.CallInvite, handlePendingCallInvite);

  /**
   * Handle the settling of a pending call invite.
   */
  const handleSettledCallInvite = (callInvite: TwilioCallInvite) => {
    const callSid = callInvite.getCallSid();

    const callInviteEntities = getState().voice.call.callInvite.entities;
    const callInviteEntity = Object.values(callInviteEntities).find((entity) => {
      if (typeof entity === "undefined") {
        return false;
      }
      return entity.info.callSid === callSid;
    });
    if (typeof callInviteEntity === "undefined") {
      return;
    }

    dispatch(removeCallInvite(callInviteEntity.id));
  };

  voice.on(Voice.Event.CallInviteAccepted, (callInvite: TwilioCallInvite, call: TwilioCall) => {
    // dispatch the new call
    dispatch(handleCall({ call }));
    handleSettledCallInvite(callInvite);

    const navigate = getNavigate();
    if (!navigate) {
      return;
    }
    const callSid = callInvite.getCallSid();
    navigate("Call", { callSid });
  });

  voice.on(Voice.Event.CallInviteRejected, (callInvite: TwilioCallInvite) => {
    callInvite.reject();
    handleSettledCallInvite(callInvite);
  });

  voice.on(Voice.Event.CancelledCallInvite, (callInvite: TwilioCallInvite) => {
    callInvite.reject();
    handleSettledCallInvite(callInvite);
  });

  /**
   * Handle existing pending call invites.
   */
  const callInvitesResult = await settlePromise(voice.getCallInvites());
  if (callInvitesResult.status === "rejected") {
    return rejectWithValue({
      reason: "NATIVE_MODULE_REJECTED",
      error: miniSerializeError(callInvitesResult.reason),
    });
  }

  const callInvites = callInvitesResult.value;
  console.log("callInvites000000", callInvites);
  for (const callInvite of callInvites.values()) {
    handlePendingCallInvite(callInvite);
  }
});

/**
 * Bootstrap calls. Retrieves all existing calls.
 *
 * TODO(mhuynh):
 * Re-evaluate the "active calls" map that we use on the native layer. There
 * really only should be one active call, the Android/iOS SDKs do not support
 * multiple active calls.
 */
export type BootstrapCallsRejectValue = {
  reason: "NATIVE_MODULE_REJECTED";
  error: SerializedError;
};
export const bootstrapCallsActionTypes = generateThunkActionTypes("bootstrap/call");
export const bootstrapCalls = createTypedAsyncThunk<
  void,
  void,
  { rejectValue: BootstrapCallsRejectValue }
>(bootstrapCallsActionTypes.prefix, async (_, { dispatch, rejectWithValue }) => {
  const callsResult = await settlePromise(voice.getCalls());
  if (callsResult.status === "rejected") {
    return rejectWithValue({
      reason: "NATIVE_MODULE_REJECTED",
      error: miniSerializeError(callsResult.reason),
    });
  }
  console.log("handling calls", callsResult);
  const calls = callsResult.value;
  for (const call of calls.values()) {
    await dispatch(handleCall({ call }));
  }
});

/**
 * Bootstrap proper screen. Navigate to the proper screen depending on
 * application state.
 *
 * For example, navigate to the call invite screen when there are call invites.
 */
export const bootstrapNavigationActionTypes = generateThunkActionTypes("bootstrap/navigation");
export const bootstrapNavigation = createTypedAsyncThunk(
  bootstrapNavigationActionTypes.prefix,
  (_, { getState }) => {
    const state = getState();

    const navigate = getNavigate();
    if (typeof navigate === "undefined") {
      return;
    }

    if (state.voice.call.activeCall.ids.length) {
      navigate("Call", {});
      return "Call";
    }
  }
);

export const bootstarapOneSignalType = generateThunkActionTypes("bootstrap/oneSignal");
export const bootstrapOneSignal = createTypedAsyncThunk(
  bootstarapOneSignalType.prefix,
  async (_, { getState, dispatch, rejectWithValue }) => {
    const user = getState().user;
    const profile = getState().profile;
    if (user.status !== "fulfilled") {
      return rejectWithValue({
        reason: "PROFILE_ERROR",
        error: miniSerializeError("User Not Exist"),
      });
    }
    const userId = user.userId as string;
    const profileResult = await settlePromise(auth.getProfile(userId));
    if (profileResult.status === "rejected") {
      return rejectWithValue({
        reason: "PROFILE_ERROR",
        error: miniSerializeError(profileResult.reason),
      });
    }
    const clientId = profileResult.value.clientId;
    const profileImage = profileResult.value.image;
    //@ts-ignore
    const phoneNumberResult = await settlePromise(auth.getPhone(clientId, userId));
    if (phoneNumberResult.status === "rejected") {
      return rejectWithValue({
        reason: "PROFILE_ERROR",
        error: miniSerializeError(phoneNumberResult.reason),
      });
    }
    const phoneNumber = phoneNumberResult.value.blingPhoneNumber;

    let playerId = (await AsyncStorage.getItem("oneSignalId")) as string | undefined;
    if (!playerId) {
      const deviceState = await OneSignal.getDeviceState();
      playerId = deviceState?.userId;
      const verifyDevice = await settlePromise(auth.verifyPlayerId(playerId, userId));
      AsyncStorage.setItem("oneSignalId", playerId || "");
    }
    OneSignal.setAppId("861eca4f-c15f-429a-ae70-63a9b18e161f");

    OneSignal.setLogLevel(6, 0);
    var whoosh: any;
    OneSignal.promptForPushNotificationsWithUserResponse();
    OneSignal.setNotificationWillShowInForegroundHandler(async (notificationReceivedEvent) => {
      let notification = notificationReceivedEvent.getNotification();
      const data = notification.body;
      console.log("body of the notification: ", data, notification);

      if (data === "incoming_call") {
        Sound.setCategory("Playback");
        whoosh = new Sound("ringg.wav", Sound.MAIN_BUNDLE, (error) => {
          if (error) {
            console.log("failed to load the sound", error);
            return;
          }
          whoosh.play((success: any) => {
            if (success) {
              console.log("successfully finished playing");
            } else {
              console.log("playback failed due to audio decoding errors");
            }
          });
        });
        whoosh.setVolume(0.5);
        whoosh.setPan(1);
        whoosh.setNumberOfLoops(-1);
        console.log("volume: " + whoosh.getVolume());
        console.log("pan: " + whoosh.getPan());
        console.log("loops: " + whoosh.getNumberOfLoops());
        whoosh.setCurrentTime(2.5);
        whoosh.getCurrentTime((seconds: string) => console.log("at " + seconds));
        whoosh.pause();
        whoosh.stop(() => {
          whoosh.play();
        });
      }
      notificationReceivedEvent.complete(notification);
      whoosh?.release();
    });

    OneSignal.setNotificationOpenedHandler(async (notification) => {
      const _notification = notification.notification;
      const body: any = _notification.body;
      const meta: any = _notification.additionalData;
      const callType = (body.split(" ")[0] || "").toLowerCase();
      const callInvite = new CallInvite(
        {
          uuid: meta?.confId || "",
          callSid: meta?.confId || "",
          from: meta?.customerNumber || "",
          to: phoneNumber,
        },
        "pending" as any
      );

      if (callType == "incoming") {
        await dispatch(receiveCallInvite(callInvite));
        setTimeout(() => {
          //@ts-ignore
          navigationRef.current?.navigate("Incoming Call");
          whoosh?.stop();
        }, 5000);
      }
    });
  }
);
