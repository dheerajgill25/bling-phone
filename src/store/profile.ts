import { generateThunkActionTypes, createTypedAsyncThunk } from "./common";
import {
  SerializedError,
  miniSerializeError,
  createSlice,
  createAction,
} from "@reduxjs/toolkit";
import { settlePromise } from "../util/settlePromise";
import { auth } from "../util/auth";
import { AsyncStoreSlice, defaultStore } from "./app";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OneSignal } from "react-native-onesignal";
const sliceName = "profile" as const;
import { receiveCallInvite, receiveMultipleCallInvite, receiveQueueCallInvite, removeCallInvite } from "./voice/call/callInvite";
import { CallInvite } from "@twilio/voice-react-native-sdk";
import SoundRepo from "../repo/SoundRepo";
import { setCallDisConnect, setCallHold, setCallReceipt, setDescreseIncomingCount, setHasAccept, setIncomingCount, setMultipleCallInvity, setQueueDialog, setRemoveMultipleCallInvity } from "./appUser";
import { setConfId } from "./voice/call/activeCall";
import moment from "moment";
import { showAlert } from "../components/Alert";
import { navigationRef } from "../util/navigation";
import { showToast } from "./toast";
const profileActionTypes = generateThunkActionTypes(`${sliceName}/getProfile`);
export const resetProfile = createAction("RESET_PROFILE");
export type RejectValue = {
  reason: "PROFILE_ERROR";
  error: SerializedError;
};

export const getProfile = createTypedAsyncThunk<
  { phone: string; playerId: string; image: string; clientId: string },
  void,
  { rejectValue: RejectValue }
>(
  profileActionTypes.prefix,
  //@ts-ignore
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
    const profileImage = profileResult.value.image;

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
    //   let notification = notificationReceivedEvent.getNotification();
    //   console.log("notification----------", notification)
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
    return {
      clientId: clientId,
      phone: phoneNumber,
      image: profileImage,
      playerId: playerId,
    };
  }
);

// export const verifyDeviceActionType = generateThunkActionTypes(`${sliceName}/verifyDevice`);
// export const verifyDevice = createTypedAsyncThunk<void, void, {rejectValue: RejectValue}>(verifyDeviceActionType.prefix, async (_, {}) => {
//   const value = await AsyncStorage.getItem("oneSignalId");
//   if (value === null) {
//     // value previously stored
//     const deviceState = await OneSignal.getDeviceState();
//     const playerId: string | undefined = deviceState?.userId;
//     const
//   }

// })

interface ProfileStoreData {
  clientId: string;
  phone: string;
  image: string;
  playerId: string;
}

type ProfileInitialState = {
  action: "getProfile";
} & AsyncStoreSlice<ProfileStoreData, RejectValue>;
export const profileSlice = createSlice({
  name: sliceName,
  reducers: {},
  initialState: { status: "idle" } as ProfileInitialState,
  extraReducers: (builder) => {
    builder.addCase(getProfile.pending, (state, action) => {
      return {
        status: "pending",
        action: "getProfile",
      };
    });
    builder.addCase(resetProfile, () => {
      {
      }
    });
    builder.addCase(getProfile.fulfilled, (state, action) => {
      return {
        status: "fulfilled",
        action: "getProfile",
        ...action.payload,
      };
    });
  },
});
