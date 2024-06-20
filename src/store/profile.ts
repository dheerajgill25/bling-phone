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
import OneSignal from "react-native-onesignal";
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
          dispatch(setIncomingCount(1));
          setTimeout(async () => {
            const { hasAccept, incomingCount } = defaultStore.getState().appUser

            let _timeStamp: any = new Date(meta?.timestamp);
            const currentDate = moment(new Date());
            let duration = moment.duration(
              moment(currentDate).diff(moment(_timeStamp))
            );
            let seconds = duration.asSeconds();

            if (Math.round(seconds) < 60) {
              SoundRepo.play();
              await dispatch(receiveCallInvite(callInvite));
              let _callIn = meta;
              _callIn.phoneNumber = phoneNumber
              dispatch(setMultipleCallInvity(_callIn as any));
              dispatch(
                setCallReceipt({
                  phoneNumber: String(meta?.customerNumber),
                  name: "",
                })
              );
              setTimeout(() => {
                if (!hasAccept && incomingCount > 1) {
                  navigationRef.current?.navigate("Multiple Incoming Call");
                } else {
                  navigationRef.current?.navigate("Incoming Call");
                }
              }, 500)

              OneSignal.removeNotification(
                Number(notification.androidNotificationId)
              );
            } else {
              showAlert({ message: "Call ended" });
            }
          }, 200);
        }

        if (callType === "missed") {

          dispatch(setDescreseIncomingCount(1));
          dispatch(setHasAccept(false));
          setTimeout(() => {
            const { incomingCount, } = defaultStore.getState().appUser;
            if (incomingCount == 0) {
              console.log(meta)
              const callInviteEntities = getState().voice.call.callInvite.entities;
              const callInviteEntity = Object.values(callInviteEntities).find(
                (entity) => {
                  if (typeof entity === "undefined") {
                    return false;
                  }
                  return entity.info.callSid;
                }
              );
              if (typeof callInviteEntity === "undefined") {
                return;
              }
              dispatch(removeCallInvite(callInviteEntity.id));
              dispatch(setRemoveMultipleCallInvity(meta?.customerNumber));
              navigationRef.current?.navigate("App")
            } else {
              dispatch(setRemoveMultipleCallInvity(meta?.customerNumber));
            }
          }, 500)
        }
        if (meta && meta?.name === "TEXT_MESSAGE") {
          const { chat } = meta;
          const data = navigationRef.getCurrentRoute()?.params?.data;
          if (data !== undefined) {
            if (data?.clientId === chat?.clientId && data?.profileIds == chat?.profileIds && data?.id == chat?.id) {
              auth.getChatDetails(
                chat?.clientId,
                chat?.profileIds,
                chat?.id,
                0
              );
            }
          }
          auth.getChat(user?.userId as string);


        }
        if (meta && meta?.type === "queue") {
          dispatch(receiveQueueCallInvite(callInvite));
          dispatch(setConfId(meta?.confId));
          dispatch(setIncomingCount(1));
          let _callIn = meta;
          _callIn.phoneNumber = phoneNumber
          dispatch(setMultipleCallInvity(_callIn as any));
          setTimeout(async () => {
            const { hasAccept, incomingCount } = defaultStore.getState().appUser
            setTimeout(() => {
              if (hasAccept && incomingCount >= 1) {
                navigationRef.current?.navigate("Multiple Incoming Call");
              } else {
                navigationRef.current?.navigate("Incoming Call");
              }
            }, 1000)

          }, 500)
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
                return entity.info.callSid;
              }
            );
            if (typeof callInviteEntity === "undefined") {
              return;

            }
            dispatch(
              setCallReceipt({
                phoneNumber: "",
                name: "",
              })
            );
            dispatch(showToast({ message: "The call has been picked up from Panel", visible: true }))
            dispatch(removeCallInvite(callInviteEntity.id));
            SoundRepo.stop();
          }
        }
        if (callType?.includes("person")) {
          dispatch(setRemoveMultipleCallInvity(meta?.customerNumber));
          dispatch(setCallDisConnect(true))
          SoundRepo.stop();
          dispatch(
            setCallReceipt({
              phoneNumber: "",
              name: "",
            })
          );

        }
        notificationReceivedEvent.complete(notification);
      }
    );

    OneSignal.setNotificationOpenedHandler((notification) => {
      const body: any = notification.notification.body;
      const meta: any = notification.notification.additionalData;
      const callType = (body.split(" ")[0] || "").toLowerCase();
      let seconds: number = 0;
      const callInvite = new CallInvite(
        {
          uuid: meta?.confId || "",
          callSid: meta?.confId || "",
          from: meta?.customerNumber || "",
          to: phoneNumber,
        },
        "pending" as any
      );
      if (callType === "missed") {
        console.log('calll', callType)
        dispatch(setConfId(""));
        setTimeout(() => {
          //@ts-ignore
          navigationRef.current?.navigate("Call History");
          SoundRepo.stop();
        }, 5000);
      }
      if (callType === "incoming") {
        dispatch(setConfId(meta?.confId));
        dispatch(setIncomingCount(1));

        // Use a timeout to ensure state has updated before reading it
        setTimeout(async () => {
          const { hasAccept, incomingCount } = defaultStore.getState().appUser;
          let _timeStamp: any = new Date(meta?.timestamp);
          const currentDate = moment(new Date());
          let duration = moment.duration(
            moment(currentDate).diff(moment(_timeStamp))
          );
          seconds = duration.asSeconds();

          if (Math.round(seconds) < 60) {
            await dispatch(receiveCallInvite(callInvite));
            console.log(callInvite.getCallSid())
            let _callIn = meta;
            _callIn.phoneNumber = phoneNumber
            dispatch(setMultipleCallInvity(_callIn as any));
            dispatch(
              setCallReceipt({
                phoneNumber: String(meta?.customerNumber),
                name: "",
              })
            );
            setTimeout(() => {
              if (!hasAccept && incomingCount > 1) {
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
                dispatch(receiveMultipleCallInvite(callInvite));
                navigationRef.current?.navigate("Multiple Incoming Call");
              } else {
                navigationRef.current?.navigate("Incoming Call");
              }
            }, 500);
          } else {
            showAlert({ message: "Call ended" });
          }
        }, 200);
      } else if (meta && meta?.name === "TEXT_MESSAGE") {
        setTimeout(() => {
          if (user.status !== undefined) {
            auth.getChat(user?.userId as string);
            const { chat } = meta
            console.log('navigationRef.current?.getCurrentRoute()?.name proeo', navigationRef.current?.getCurrentRoute()?.name)
            if (navigationRef.current?.getCurrentRoute()?.name == "ChatSupport") {
              const data = navigationRef.getCurrentRoute()?.params?.data;
              if (data !== undefined) {
                if (data?.clientId === chat?.clientId && data?.profileIds == chat?.profileIds && data?.id == chat?.id) {
                  auth.getChatDetails(
                    chat?.clientId,
                    chat?.profileIds,
                    chat?.id,
                    0
                  );
                }

              }
            } else {
              navigationRef.current?.navigate("ChatSupport", {
                data: meta?.chat,
              });
              SoundRepo.stop();
            }

          }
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
            dispatch(
              setCallReceipt({
                phoneNumber: "",
                name: "",
              })
            );
          }
        }, 5000);
      } else if (meta && meta?.type === "queue") {
        dispatch(receiveQueueCallInvite(callInvite));
        dispatch(setConfId(meta?.confId));
        dispatch(setIncomingCount(1));
        let _callIn = meta;
        _callIn.phoneNumber = phoneNumber
        dispatch(setMultipleCallInvity(_callIn as any));
        setTimeout(async () => {
          const { hasAccept, incomingCount } = defaultStore.getState().appUser
          console.log('incomingCount', incomingCount)
          setTimeout(() => {
            if (hasAccept && incomingCount >= 1) {
              navigationRef.current?.navigate("Multiple Incoming Call");
            } else {
              navigationRef.current?.navigate("Incoming Call");
            }
          }, 500)

        }, 4000)
      } else if (callType?.includes("person")) {
        dispatch(setCallDisConnect(true))
        SoundRepo.stop();
        dispatch(
          setCallReceipt({
            phoneNumber: "",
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
        dispatch(
          setCallReceipt({
            phoneNumber: "",
            name: "",
          })
        );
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
