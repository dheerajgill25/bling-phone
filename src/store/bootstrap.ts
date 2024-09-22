import { miniSerializeError, type SerializedError } from "@reduxjs/toolkit";
import {
  Voice,
  Call as TwilioCall,
  CallInvite as TwilioCallInvite,
  CallInvite,
} from "@twilio/voice-react-native-sdk";
import { createTypedAsyncThunk, generateThunkActionTypes } from "./common";
import { handleCall, setConfId } from "./voice/call/activeCall";
import { receiveCallInvite, receiveMultipleCallInvite, receiveQueueCallInvite, removeCallInvite } from "./voice/call/callInvite";
import { getNavigate, navigationRef } from "../util/navigation";
import { settlePromise } from "../util/settlePromise";
import { voice } from "../util/voice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OneSignal } from "react-native-onesignal";
import { auth } from "../util/auth";
import { login, UserStoreData } from "./user";
import { showloader } from "./loader";
import { getAccessToken } from "./voice/accessToken";
import SoundRepo from "../repo/SoundRepo";
import { setCallDisConnect, setCallReceipt, setDescreseIncomingCount, setHasAccept, setIncomingCount, setMultipleCallInvity, setRemoveMultipleCallInvity } from "./appUser";
import moment from "moment";
import { showAlert } from "../components/Alert";
import { showToast } from "./toast";
import { defaultStore } from "./app";
import RNCallKeep from "react-native-callkeep";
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
export const bootstrapUserActionTypes =
  generateThunkActionTypes("bootstrap/user");
export const bootstrapUser = createTypedAsyncThunk<
  BootstrapUserFulfillValue,
  void,
  { rejectValue: BootstrapUserRejectValue }
>(bootstrapUserActionTypes.prefix, async (_, { dispatch, rejectWithValue }) => {
  dispatch(showloader(true));
  const user = await AsyncStorage.getItem("loggedInUser");
  const _user: UserStoreData = JSON.parse(String(user));
  if (_user)
    dispatch(
      //@ts-ignore
      login.fulfilled({
        email: _user?.email,
        name: _user?.name,
        worker: _user?.worker,
        userId: _user?.userId,

      })
    );

  if (_user?.userId) {
    const getAccessTokenResult = await dispatch(getAccessToken());
    if (getAccessToken.rejected.match(getAccessTokenResult)) {
      return rejectWithValue({ reason: "GET_ACCESS_TOKEN_REJECTED" });
    }
  }
  dispatch(showloader(false));
  return "LOGGED_IN";
});

/**
 * Bootstrap call invites. Retreives all existing call invites.
 */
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
    /**
     * Handle an incoming, pending, call invite.
     */
    const handlePendingCallInvite = async (callInvite: TwilioCallInvite) => {
      // const from = callInvite.getFrom();
      // callInvite.updateCallerHandle(from)
      await dispatch(receiveCallInvite(callInvite));
    };
    voice.on(Voice.Event.CallInvite, handlePendingCallInvite)

    /**
     * Handle the settling of a pending call invite.
     */
    const handleSettledCallInvite = (callInvite: TwilioCallInvite) => {
      const callSid = callInvite.getCallSid();

      const callInviteEntities = getState().voice.call.callInvite.entities;
      const callInviteEntity = Object.values(callInviteEntities).find(
        (entity) => {
          if (typeof entity === "undefined") {
            return false;
          }
          return entity.info.callSid === callSid;
        }
      );
      if (typeof callInviteEntity === "undefined") {
        return;
      }

      dispatch(removeCallInvite(callInviteEntity.id));
    };

    voice.on(
      //@ts-ignore
      Voice.Event.CallInviteAccepted,
      (callInvite: TwilioCallInvite, call: TwilioCall) => {
        // dispatch the new call
        dispatch(handleCall({ call }));
        handleSettledCallInvite(callInvite);

        const navigate = getNavigate();
        if (!navigate) {
          return;
        }
        const callSid = callInvite.getCallSid();
        navigate("Call", { callSid });
      }
    );
    //@ts-ignore
    voice.on(Voice.Event.CallInviteRejected, (callInvite: TwilioCallInvite) => {
      callInvite.reject();
      handleSettledCallInvite(callInvite);
    });

    voice.on(
      //@ts-ignore
      Voice.Event.CancelledCallInvite,
      (callInvite: TwilioCallInvite) => {
        callInvite.reject();
        handleSettledCallInvite(callInvite);
      }
    );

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
    for (const callInvite of callInvites.values()) {
      handlePendingCallInvite(callInvite);
    }
  }
);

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
export const bootstrapCallsActionTypes =
  generateThunkActionTypes("bootstrap/call");
export const bootstrapCalls = createTypedAsyncThunk<
  void,
  void,
  { rejectValue: BootstrapCallsRejectValue }
>(
  bootstrapCallsActionTypes.prefix,
  async (_, { dispatch, rejectWithValue }) => {
    const callsResult = await settlePromise(voice.getCalls());
    if (callsResult.status === "rejected") {
      return rejectWithValue({
        reason: "NATIVE_MODULE_REJECTED",
        error: miniSerializeError(callsResult.reason),
      });
    }
    const calls = callsResult.value;
    for (const call of calls.values()) {
      await dispatch(handleCall({ call }));
    }
  }
);

/**
 * Bootstrap proper screen. Navigate to the proper screen depending on
 * application state.
 *
 * For example, navigate to the call invite screen when there are call invites.
 */
export const bootstrapNavigationActionTypes = generateThunkActionTypes(
  "bootstrap/navigation"
);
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

export const bootstarapOneSignalType = generateThunkActionTypes(
  "bootstrap/oneSignal"
);

export const bootstrapOneSignal = createTypedAsyncThunk(
  bootstarapOneSignalType.prefix,
  async (_, { getState, dispatch, rejectWithValue }) => {
    const user = getState().user;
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
    //@ts-ignore
    const clientId = profileResult.value.clientId;
    //@ts-ignore
    const phoneNumberResult = await settlePromise(
      //@ts-ignore
      auth.getPhone(clientId, userId)
    );
    if (phoneNumberResult.status === "rejected") {
      return rejectWithValue({
        reason: "PROFILE_ERROR",
        error: miniSerializeError(phoneNumberResult.reason),
      });
    }
    const phoneNumber = phoneNumberResult.value.blingPhoneNumber;

    let playerId = (await AsyncStorage.getItem("oneSignalId")) as
      | string
      | null;
    if (!playerId) {
      const deviceState = await OneSignal.User.pushSubscription.getTokenAsync();
      if (!await OneSignal.Notifications.getPermissionAsync()) {
        OneSignal.Notifications.requestPermission(true)
      }
      playerId = deviceState
      const verifyDevice = await settlePromise(
        auth.verifyPlayerId(String(playerId), userId)
      );
      AsyncStorage.setItem("oneSignalId", playerId || "");
    }

    var whoosh: any;
    // OneSignal.Notifications.addEventListener('foregroundWillDisplay', (notificationReceivedEvent) => {
    //   console.log("notification----------", notificationReceivedEvent)
    //   let notification = notificationReceivedEvent.getNotification();
    //   let seconds: number = 0;
    //   let _confId = ""
    //   if (notification && notification?.additionalData) {
    //     const body: any = notification.body;
    //     const meta: any = notification.additionalData;
    //     const callType = (body.split(" ")[0] || "").toLowerCase();
    //     const callInvite = new CallInvite(
    //       {
    //         uuid: meta?.confId || "",
    //         callSid: meta?.confId || "",
    //         from: meta?.customerNumber || "",
    //         to: phoneNumber,
    //       },
    //       "pending" as any
    //     );

    //     if (callType == "incoming") {
    //       dispatch(setConfId(meta?.confId));
    //       dispatch(setIncomingCount(1));
    //       setTimeout(async () => {
    //         _confId = meta?.confId
    //         const { hasAccept, incomingCount } = defaultStore.getState().appUser;
    //         let _timeStamp: any = new Date(meta?.timestamp);
    //         const currentDate = moment(new Date());
    //         let duration = moment.duration(
    //           moment(currentDate).diff(moment(_timeStamp))
    //         );
    //         seconds = duration.asSeconds();

    //         if (Math.round(seconds) < 60) {
    //           await dispatch(receiveCallInvite(callInvite));
    //           let _callIn = meta;
    //           _callIn.phoneNumber = phoneNumber
    //           dispatch(setMultipleCallInvity(_callIn as any));
    //           dispatch(
    //             setCallReceipt({
    //               phoneNumber: String(meta?.customerNumber),
    //               name: "",
    //             })
    //           );
    //           setTimeout(() => {
    //             if (!hasAccept && incomingCount > 1) {
    //               const callSid = callInvite.getCallSid();

    //               const callInviteEntities = getState().voice.call.callInvite.entities;
    //               const callInviteEntity = Object.values(callInviteEntities).find(
    //                 (entity) => {
    //                   if (typeof entity === "undefined") {
    //                     return false;
    //                   }
    //                   return entity.info.callSid === callSid;
    //                 }
    //               );
    //               if (typeof callInviteEntity === "undefined") {
    //                 return;
    //               }
    //               dispatch(removeCallInvite(callInviteEntity.id));
    //               dispatch(receiveMultipleCallInvite(callInvite));
    //               navigationRef.current?.navigate("Multiple Incoming Call");
    //             } else {
    //               navigationRef.current?.navigate("Incoming Call");
    //             }
    //           }, 500);
    //         } else {
    //           showAlert({ message: "Call ended" });
    //         }
    //       }, 200);
    //     } else if (meta && meta?.name === "TEXT_MESSAGE") {
    //       // Handle TEXT_MESSAGE case
    //       const { chat } = meta;

    //       auth.getChat(user?.userId as string);
    //       const data = navigationRef.getCurrentRoute()?.params?.data;
    //       if (data !== undefined) {
    //         if (data?.clientId === chat?.clientId && data?.profileIds == chat?.profileIds && data?.id == chat?.id) {
    //           auth.getChatDetails(
    //             chat?.clientId,
    //             chat?.profileIds,
    //             chat?.id,
    //             0
    //           );
    //         }

    //       }

    //     } else if (meta && meta?.type === "queue") {
    //       dispatch(receiveQueueCallInvite(callInvite));
    //       dispatch(setConfId(meta?.confId));
    //       dispatch(setIncomingCount(1));
    //       let _callIn = meta;
    //       _callIn.phoneNumber = phoneNumber
    //       dispatch(setMultipleCallInvity(_callIn as any));
    //       setTimeout(async () => {
    //         const { hasAccept, incomingCount } = defaultStore.getState().appUser
    //         setTimeout(() => {
    //           if (hasAccept && incomingCount >= 1) {
    //             navigationRef.current?.navigate("Multiple Incoming Call");
    //           } else {
    //             navigationRef.current?.navigate("Incoming Call");
    //           }
    //         }, 1000)

    //       }, 500)


    //     } else if (notification && notification?.body?.toLowerCase().includes("Missed Call"?.toLowerCase())) {

    //       dispatch(setDescreseIncomingCount(1));
    //       dispatch(setHasAccept(false));
    //       setTimeout(() => {
    //         const { incomingCount, } = defaultStore.getState().appUser;
    //         if (incomingCount == 0) {
    //           const callInviteEntities = getState().voice.call.callInvite.entities;
    //           const callInviteEntity = Object.values(callInviteEntities).find(
    //             (entity) => {
    //               if (typeof entity === "undefined") {
    //                 return false;
    //               }
    //               return entity.info.callSid;
    //             }
    //           );
    //           if (typeof callInviteEntity === "undefined") {
    //             return;
    //           }
    //           dispatch(removeCallInvite(callInviteEntity.id));
    //           dispatch(setRemoveMultipleCallInvity(meta?.customerNumber));
    //           navigationRef.current?.navigate("App")
    //         } else {
    //           dispatch(setRemoveMultipleCallInvity(meta?.customerNumber));
    //         }
    //       }, 500)
    //       SoundRepo.stop();
    //     } else if (meta && meta?.type === "pullback") {
    //       // Handle pullback case
    //       if (user.status !== undefined) {
    //         const callInviteEntities = getState().voice.call.callInvite.entities;
    //         const callInviteEntity = Object.values(callInviteEntities).find(
    //           (entity) => {
    //             if (typeof entity === "undefined") {
    //               return false;
    //             }
    //             return entity.info.callSid;
    //           }
    //         );
    //         if (typeof callInviteEntity === "undefined") {
    //           return;
    //         }
    //         dispatch(
    //           setCallReceipt({
    //             phoneNumber: "",
    //             name: "",
    //           })
    //         );
    //         dispatch(setRemoveMultipleCallInvity(meta?.customerNumber));
    //         dispatch(removeCallInvite(callInviteEntity.id));
    //         SoundRepo.stop();
    //         dispatch(showToast({ message: "The call has been picked up from Panel", visible: true }));
    //       }
    //     } else if (callType?.includes("person")) {

    //       dispatch(
    //         setCallReceipt({
    //           phoneNumber: "",
    //           name: "",
    //         })
    //       );
    //       dispatch(setRemoveMultipleCallInvity(meta?.customerNumber));
    //       dispatch(setCallDisConnect(true));
    //       SoundRepo.stop();
    //     } else {
    //       SoundRepo.stop();
    //     }
    //   }

    // })


    // OneSignal.Notifications.addEventListener("click", async (notification) => {
    //   const _notification = notification.notification;
    //   const body: any = _notification.body;
    //   const meta: any = _notification.additionalData;

    //   const callType = (body.split(" ")[0] || "").toLowerCase();
    //   const callInvite = new CallInvite(
    //     {
    //       uuid: meta?.confId || "",
    //       callSid: meta?.confId || "",
    //       from: meta?.customerNumber || "",
    //       to: phoneNumber,
    //     },
    //     "pending" as any
    //   );

    //   if (callType == "incoming") {
    //     dispatch(setConfId(meta?.confId));
    //     let _timeStamp: any = new Date(meta?.timestamp);
    //     const currentDate = moment(new Date());
    //     let duration = moment.duration(
    //       moment(currentDate).diff(moment(_timeStamp))
    //     );
    //     let seconds = duration.asSeconds();
    //     if (Math.round(seconds) < 60) {
    //       await dispatch(receiveCallInvite(callInvite));
    //       dispatch(
    //         setCallReceipt({
    //           phoneNumber: String(meta?.customerNumber),
    //           name: "",
    //         })
    //       );
    //       setTimeout(() => {
    //         //@ts-ignore
    //         navigationRef.current?.navigate("Incoming Call");
    //         SoundRepo.stop();
    //       }, 5000);
    //     } else {
    //       const callSid = callInvite.getCallSid();
    //       const callInviteEntities = getState().voice.call.callInvite.entities;
    //       const callInviteEntity = Object.values(callInviteEntities).find(
    //         (entity) => {
    //           if (typeof entity === "undefined") {
    //             return false;
    //           }
    //           return entity.info.callSid === callSid;
    //         }
    //       );
    //       if (typeof callInviteEntity === "undefined") {
    //         return;
    //       }
    //       dispatch(removeCallInvite(callInviteEntity.id));
    //       showAlert({ message: "Call ended" });
    //     }
    //   } else if (meta && meta?.name === "TEXT_MESSAGE") {
    //     setTimeout(() => {
    //       if (user.status !== undefined) {
    //         auth.getChat(user?.userId as string);
    //         const { chat } = meta
    //         console.log('navigationRef.current?.getCurrentRoute()?.name', navigationRef.current?.getCurrentRoute()?.name)
    //         if (navigationRef.current?.getCurrentRoute()?.name == "ChatSupport") {
    //           const data = navigationRef.getCurrentRoute()?.params?.data;
    //           if (data !== undefined) {
    //             if (data?.clientId === chat?.clientId && data?.profileIds == chat?.profileIds && data?.id == chat?.id) {
    //               auth.getChatDetails(
    //                 chat?.clientId,
    //                 chat?.profileIds,
    //                 chat?.id,
    //                 0
    //               );
    //             }

    //           }
    //         } else {
    //           navigationRef.current?.navigate("ChatSupport", {
    //             data: meta?.chat,
    //           });
    //           SoundRepo.stop();
    //         }

    //       }
    //     }, 5000);
    //   } else if (meta && meta?.type === "queue") {
    //     dispatch(setConfId(meta?.confId));
    //     dispatch(receiveQueueCallInvite(callInvite))
    //     dispatch(setConfId(meta?.confId));
    //     dispatch(setIncomingCount(1));
    //     let _callIn = meta;
    //     _callIn.phoneNumber = phoneNumber
    //     dispatch(setMultipleCallInvity(_callIn as any));
    //     setTimeout(async () => {
    //       const { hasAccept, incomingCount } = defaultStore.getState().appUser
    //       setTimeout(() => {
    //         if (hasAccept && incomingCount >= 1) {
    //           navigationRef.current?.navigate("Multiple Incoming Call");
    //         } else {
    //           navigationRef.current?.navigate("Incoming Call");
    //         }
    //       }, 500)

    //     }, 3000)


    //   } else if (notification && notification?.notification?.body?.toLowerCase().includes("Missed Call"?.toLowerCase())) {
    //     setTimeout(() => {
    //       //@ts-ignore
    //       navigationRef.current?.navigate("Call History");
    //       SoundRepo.stop();
    //     }, 3000);
    //     SoundRepo.stop();

    //   } else if (meta && meta?.type === "pullback") {
    //     if (user.status !== undefined) {
    //       const callSid = callInvite.getCallSid();
    //       const callInviteEntities = getState().voice.call.callInvite.entities;
    //       const callInviteEntity = Object.values(callInviteEntities).find(
    //         (entity) => {
    //           if (typeof entity === "undefined") {
    //             return false;
    //           }
    //           return entity.info.callSid === callSid;
    //         }
    //       );
    //       if (typeof callInviteEntity === "undefined") {
    //         return;
    //       }
    //       dispatch(
    //         setCallReceipt({
    //           phoneNumber: "",
    //           name: "",
    //         })
    //       );
    //       dispatch(removeCallInvite(callInviteEntity.id));
    //       SoundRepo.stop();
    //       dispatch(showToast({ message: "The call has been picked up from Panel", visible: true }))
    //     }
    //   } else if (callType?.includes("person")) {
    //     dispatch(setCallDisConnect(true))
    //     SoundRepo.stop();
    //     dispatch(
    //       setCallReceipt({
    //         phoneNumber: "",
    //         name: "",
    //       })
    //     );

    //   }
    // });
  }
);
