import { generateThunkActionTypes, createTypedAsyncThunk } from "./common";
import {
  SerializedError,
  miniSerializeError,
  createSlice,
  createAction,
} from "@reduxjs/toolkit";
import { settlePromise } from "../util/settlePromise";
import { auth } from "../util/auth";
import { AsyncStoreSlice } from "./app";
import AsyncStorage from "@react-native-async-storage/async-storage";
import OneSignal from "react-native-onesignal";
const sliceName = "profile" as const;
import { receiveCallInvite, removeCallInvite } from "./voice/call/callInvite";
import { CallInvite } from "@twilio/voice-react-native-sdk";
import SoundRepo from "../repo/SoundRepo";
import { setCallHold, setCallReceipt, setQueueDialog } from "./appUser";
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
    const clientId = profileResult.value.clientId;
    const profileImage = profileResult.value.image;

    const phoneNumberResult = await settlePromise(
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
      | undefined;
    if (!playerId) {
      const deviceState = await OneSignal.getDeviceState();
      playerId = deviceState?.userId;
      const verifyDevice = await settlePromise(
        auth.verifyPlayerId(playerId, userId)
      );
      AsyncStorage.setItem("oneSignalId", playerId || "");
    }

    OneSignal.promptForPushNotificationsWithUserResponse();
    OneSignal.setNotificationWillShowInForegroundHandler(
      async (notificationReceivedEvent) => {
        let notification = notificationReceivedEvent.getNotification();
        console.log('notification', notification);
        const body: any = notification.body;
        const meta: any = notification.additionalData;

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
        if (callType === "incoming") {
          dispatch(setConfId(meta?.confId));
          let _timeStamp: any = new Date(meta?.timestamp);
          const currentDate = moment(new Date());
          let duration = moment.duration(
            moment(currentDate).diff(moment(_timeStamp))
          );
          let seconds = duration.asSeconds();

          if (Math.round(seconds) < 60) {
            SoundRepo.play();
            await dispatch(receiveCallInvite(callInvite));
            dispatch(
              setCallReceipt({
                phoneNumber: String(meta?.customerNumber),
                name: "",
              })
            );
            OneSignal.removeNotification(
              Number(notification.androidNotificationId)
            );
          } else {
            showAlert({ message: "Call ended" });
          }
        }

        if (callType === "missed") {
          SoundRepo.stop();
          dispatch(setConfId(""));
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
        }
        if (meta && meta?.name === "TEXT_MESSAGE") {
          auth.getChat(user?.userId);
        }
        if (meta && meta?.type === "queue") {
          showAlert({
            message: 'Call in progess Do you want Accept? if you Accept active call will be disconnect',
            buttons: [
              {
                title: 'Accept',
                onPress: async () => {
                  dispatch(
                    setCallReceipt({
                      phoneNumber: String(meta?.customerNumber),
                      name: "",
                    })
                  );
                  dispatch(setConfId(meta?.confId));
                  await dispatch(receiveCallInvite(callInvite));
                }
              },
              {
                title: 'Dismiss',
                onPress: () => console.log('check')
              },
            ]
          })
        }
        if (meta && meta?.type === "pullback") {
          if (user.status !== undefined) {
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
            dispatch(showToast({ message: "The call has been picked up from Panel", visible: true }))
            dispatch(removeCallInvite(callInviteEntity.id));
            SoundRepo.stop();
          }
        }
        notificationReceivedEvent.complete(notification);
      }
    );

    OneSignal.setNotificationOpenedHandler((notification) => {
      const body: any = notification.notification.body;
      const meta: any = notification.notification.additionalData;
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

      if (callType === "incoming") {
        dispatch(setConfId(meta?.confId));
        let _timeStamp: any = new Date(meta?.timestamp);
        const currentDate = moment(new Date());
        let duration = moment.duration(
          moment(currentDate).diff(moment(_timeStamp))
        );
        let seconds = duration.asSeconds();
        if (Math.round(seconds) < 60) {
          dispatch(receiveCallInvite(callInvite));
          dispatch(
            setCallReceipt({
              phoneNumber: String(meta?.customerNumber),
              name: "",
            })
          );
        } else {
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
          showAlert({ message: "Call ended" });
        }
        SoundRepo.stop();
      } else if (meta && meta?.name === "TEXT_MESSAGE") {
        auth.getChat(user?.userId as string);
        setTimeout(() => {
          navigationRef.current?.navigate("ChatSupport", {
            data: meta?.chat,
          });
          SoundRepo.stop();
        }, 5000);
      } else if (meta && meta?.type === "pullback") {
        setTimeout(() => {
          if (user.status !== undefined) {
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
            dispatch(setConfId(""));
            dispatch(setCallHold(false));
            dispatch(removeCallInvite(callInviteEntity.id));
            dispatch(showToast({ message: "The call has been picked up from Panel", visible: true }))
            SoundRepo.stop();
          }
        }, 5000);
      } else if (meta && meta?.type === "queue") {
        showAlert({
          message: 'Call in progess Do you want Accept? if you Accept active call will be disconnect',
          buttons: [
            {
              title: 'Accept',
              onPress: async () => {
                dispatch(
                  setCallReceipt({
                    phoneNumber: String(meta?.customerNumber),
                    name: "",
                  })
                );
                dispatch(setConfId(meta?.confId));
                await dispatch(receiveCallInvite(callInvite));
              }
            },
            {
              title: 'Dismiss',
              onPress: () => console.log('check')
            },
          ]
        })
      } else {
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
      }
      return "Call";
    });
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
