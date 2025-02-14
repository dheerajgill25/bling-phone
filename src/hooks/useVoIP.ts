import { useEffect, useState } from "react";
import { Platform, NativeEventEmitter, NativeModules, PermissionsAndroid, InteractionManager, AppState } from "react-native";
import {
      NotificationWillDisplayEvent,
      OneSignal,
} from "react-native-onesignal";
import RNCallKeep from "react-native-callkeep";
import moment from "moment";
import {
      Voice,
      Call as TwilioCall,
      CallInvite as TwilioCallInvite,
      CallInvite,
} from "@twilio/voice-react-native-sdk";
import {
      setCallDisConnect,
      setCallReceipt,
      setDescreseIncomingCount,
      setDigits,
      setHasAccept,
      setIncomingCount,
      setMultipleCallInvity,
      setMuteCall,
      setRemoveMultipleCallInvity,
      setTimeStamp,
      setUUId,
} from "../store/appUser";
import {
      receiveCallFromVOIP,
      receiveCallInvite,
      receiveMultipleCallInvite,
      receiveQueueCallInvite,
      removeCallInvite,
} from "../store/voice/call/callInvite";
import { appDispatch, defaultStore, State } from "../store/app";
import { navigationRef } from "../util/navigation";
import { isRejectedWithValue, miniSerializeError } from "@reduxjs/toolkit";
import VoipPushNotification from "react-native-voip-push-notification";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateUUID } from "../util/behavior";
import { useCallInvite } from "../screens/CallInvite/hooks";
import { auth } from "../util/auth";
import { setConfId } from "../store/voice/call/activeCall";
import { showAlert } from "../components/Alert";
import SoundRepo from "../repo/SoundRepo";
import { showToast } from "../store/toast";
import { settlePromise } from "../util/settlePromise";
import { UserStoreData } from "../store/user";
import { useSelector } from "react-redux";
import { loaderService } from "../service/LoaderService";
import useUUID from "./useUUID";
import messaging from '@react-native-firebase/messaging';
import { voice } from "../util/voice";

let timeout: any;

interface NotificationMeta {
      confId?: string;
      customerNumber?: string;
      name?: string;
      timestamp?: string;
      type?: string;
      chat?: any;
}

interface NotificationData {
      body: string;
      additionalData: NotificationMeta;
}
const getUserData = async () => {
      const _user = await AsyncStorage.getItem("loggedInUser");
      return _user ? JSON.parse(_user) : null;
};
export const configureNotificationsWithCallKeep = () => {
      messaging().setBackgroundMessageHandler(async (remoteMessage) => {
            if (remoteMessage && remoteMessage.data) {
                  const _user = await AsyncStorage.getItem("loggedInUser");
                  const userData = _user ? JSON.parse(_user) : null;
                  const _uuid = generateUUID();
                  const phoneNumberResult = await settlePromise(
                        auth.getPhone(String(userData?.userId as any))
                  );
                  if (phoneNumberResult.status === "rejected") {
                        return isRejectedWithValue({
                              reason: "PROFILE_ERROR",
                              error: miniSerializeError(phoneNumberResult.reason),
                        });
                  }
                  if (remoteMessage?.data?.type == "incoming") {
                        const callDetails /* CallDetails */ = {
                              callerId: remoteMessage?.data?.customerNumber || "Unknown Caller",
                              callerName: remoteMessage?.data?.customerNumber || "Unknown Name",
                              uuid: _uuid,
                        };
                        defaultStore.dispatch(setTimeStamp(Date.now()))
                        handleIncomingCallAndroid(callDetails);
                        const { CallkeepHelperModule } = NativeModules;
                        CallkeepHelperModule.startActivity();
                        handleVoipNotificationForAndroid(remoteMessage?.data, phoneNumberResult.value.blingPhoneNumber, _uuid)

                  }


            }
      });
}
const handleIncomingCallAndroid = (callDetails: any) => {
      const { callerId, callerName, uuid } = callDetails;
      console.log('callerId, callerName, uuid', callerId, callerName, uuid)
      RNCallKeep.displayIncomingCall(uuid, callerName, callerId, "number", true);

}
const handleVoipNotificationForAndroid = async (
      payload: any,
      phoneNumber: any,
      uuid: string
) => {
      const callInvite = new CallInvite(
            {
                  uuid: payload?.confId || "",
                  callSid: payload?.confId || "",
                  from: payload?.customerNumber || "",
                  to: phoneNumber,
            },
            "pending" as any
      );
      defaultStore.dispatch(receiveCallFromVOIP(callInvite));
      defaultStore.dispatch(setCallReceipt({ phoneNumber: payload?.customerNumber, name: "" }));
      defaultStore.dispatch(setUUId(uuid));

      AsyncStorage.setItem("payload", JSON.stringify(payload));
};
const useVoIP = () => {
      const [appState, setAppState] = useState<string>(AppState.currentState);
      const { uuid } = useUUID();
      const user = defaultStore.getState().user;
      const isMute = useSelector((state: State) => state.appUser.isMute)
      const handleVoipNotification = async (
            payload: any,
            phoneNumber: any
      ) => {
            const uuid = generateUUID();
            const callInvite = new CallInvite(
                  {
                        uuid: payload?.confId || "",
                        callSid: payload?.confId || "",
                        from: payload?.customerNumber || "",
                        to: phoneNumber,
                  },
                  "pending" as any
            );
            defaultStore.dispatch(receiveCallFromVOIP(callInvite));
            defaultStore.dispatch(setCallReceipt({ phoneNumber: payload?.customerNumber, name: "" }));
            defaultStore.dispatch(setUUId(uuid));

            AsyncStorage.setItem("payload", JSON.stringify(payload));
      };

      const handleCallInvite = async (
            notification: NotificationData,
            phoneNumber: string
      ) => {
            const meta = notification.additionalData;
            const callInvite = new TwilioCallInvite(
                  {
                        uuid: meta?.confId || "",
                        callSid: meta?.confId || "",
                        from: meta?.customerNumber || "",
                        to: phoneNumber,
                  },
                  "pending" as any
            );

            const callType = (notification.body.split(" ")[0] || "").toLowerCase();

            if (callType === "incoming") {
                  handleIncomingCall(callInvite, meta, phoneNumber);
            } else if (meta && meta?.name === "TEXT_MESSAGE") {
                  handleTextMessage(meta);
            } else if (meta && meta?.type === "queue") {
                  handleQueueCall(callInvite, meta, phoneNumber);
            } else if (callType == "missed") {
                  meta.confId = "Conference" + meta?.customerNumber
                  handleMissedCall(meta);
            } else if (meta?.type === "pullback") {
                  handlePullback(meta);
            } else if (callType?.includes("person")) {
                  handlePersonCall(meta);
            }
      };

      const handleIncomingCall = async (
            callInvite: TwilioCallInvite,
            meta: NotificationMeta,
            phoneNumber: string
      ) => {
            defaultStore.dispatch(setConfId(String(meta?.confId)));
            defaultStore.dispatch(setIncomingCount(1));

            const timestamp = meta?.timestamp ? moment(meta.timestamp) : null;
            let duration = 0
            if (timestamp && timestamp.isValid()) {
                  duration = moment.duration(moment().diff(timestamp)).asSeconds();
                  console.log(duration);  // duration in seconds
            } else {
                  console.error('Invalid timestamp:', meta?.timestamp);
            }

            if (duration < 60) {
                  defaultStore.dispatch(receiveCallInvite(callInvite));
                  defaultStore.dispatch(setMultipleCallInvity({ ...meta, phoneNumber } as any));
                  defaultStore.dispatch(
                        setCallReceipt({ phoneNumber: meta?.customerNumber || "", name: "" })
                  );
                  setTimeout(() => {
                        const { hasAccept, incomingCount } = defaultStore.getState().appUser;
                        if (!hasAccept && incomingCount > 1) {
                              defaultStore.dispatch(receiveMultipleCallInvite(callInvite)); // Handle multiple invites
                              navigationRef.current?.navigate("Multiple Incoming Call");
                        } else {

                              navigationRef.current?.navigate("Incoming Call");
                        }
                  }, 3000);
            } else {
                  showAlert({ message: "Call ended" });
            }
      };

      const handleTextMessage = async (meta: NotificationMeta, foreground: boolean
      ) => {
            const chat = meta.chat;
            const userId =
                  user && user.status == "fulfilled" ? user?.userId as string : null;
            const currentRoute = navigationRef.getCurrentRoute()?.params?.data;
            const userData = await getUserData()
            console.log('currentRoute?.parentId', userData?.userId)
            auth.getChat(String(userData?.userId));
            if (currentRoute?.parentId === chat?.parentId) {
                  auth.getChatDetails(chat?.clientId, chat.profileIds, chat.id, 0);
            } else {
                  if (!foreground) {
                        setTimeout(() => {
                              navigationRef.current?.navigate("ChatSupport", { data: chat })
                              auth.getChatDetails(chat.clientId, chat.profileIds, chat.id, 0);
                        }, 3000)
                  }

            }
      };

      const handleQueueCall = async (
            callInvite: TwilioCallInvite,
            meta: NotificationMeta,
            phoneNumber: string
      ) => {
            defaultStore.dispatch(receiveQueueCallInvite(callInvite));
            defaultStore.dispatch(setConfId(meta?.confId as string));
            defaultStore.dispatch(setIncomingCount(1));
            defaultStore.dispatch(setMultipleCallInvity({ ...meta, phoneNumber } as any));

            const { hasAccept, incomingCount } = defaultStore.getState().appUser;
            setTimeout(() => {
                  if (hasAccept && incomingCount >= 1) {
                        navigationRef.current?.navigate("Multiple Incoming Call");
                  } else {
                        navigationRef.current?.navigate("Incoming Call");
                  }
            }, 500);
      };

      const handleMissedCall = (meta: NotificationMeta) => {
            if (Platform.OS === "ios") {
                  RNCallKeep.endCall(String(uuid))
            }

            defaultStore.dispatch(setDescreseIncomingCount(1));
            defaultStore.dispatch(setHasAccept(false));
            const callInviteEntities =
                  defaultStore.getState().voice.call.callInvite.entities;

            const callInviteEntity = Object.values(callInviteEntities).find((entity) => {
                  if (typeof entity === "undefined") {
                        return false;
                  }
                  return entity.info.from === meta.customerNumber;
            });

            if (callInviteEntity) {
                  defaultStore.dispatch(removeCallInvite(callInviteEntity.id));
                  defaultStore.dispatch(setRemoveMultipleCallInvity(meta?.customerNumber as string));
                  navigationRef.current?.navigate("App");
            }

            SoundRepo.stop();
      };

      const handlePullback = (meta: NotificationMeta) => {
            const callInviteEntities =
                  defaultStore.getState().voice.call.callInvite.entities;
            const callSid = meta.confId as string;
            const callInviteEntity = Object.values(callInviteEntities).find((entity) => {
                  if (typeof entity === "undefined") {
                        return false;
                  }
                  return entity.info.callSid === callSid;
            });

            if (callInviteEntity) {
                  defaultStore.dispatch(setCallReceipt({ phoneNumber: "", name: "" }));
                  defaultStore.dispatch(removeCallInvite(callInviteEntity.id));
                  SoundRepo.stop();
                  defaultStore.dispatch(
                        showToast({
                              message: "The call has been picked up from Panel",
                              visible: true,
                        })
                  );

            }
            RNCallKeep.endCall(String(uuid))
      };

      const handlePersonCall = (meta: NotificationMeta) => {
            handleMissedCall(meta)
            defaultStore.dispatch(setCallDisConnect(true));
            defaultStore.dispatch(setCallReceipt({ phoneNumber: "", name: "" }));
            SoundRepo.stop();
      };

      const handleAnswerCall = async ({ callUUID }: any) => {
            if (timeout) {
                  clearTimeout(timeout);
            }
            if (Platform.OS === 'android') {

                  RNCallKeep.endCall(callUUID)
                  if (navigationRef.current?.isReady()) {
                        timeout = setTimeout(() => {
                              navigationRef?.current?.navigate("VoipIncoming", { type: "accept" });
                        }, 1000);
                  } else {
                        console.warn("Navigation reference is not ready");
                  }
            } else {
                  if (navigationRef.current?.isReady()) {
                        timeout = setTimeout(() => {
                              navigationRef?.current?.navigate("VoipIncoming", { type: "accept" });
                        }, 3000);
                  } else {
                        console.warn("Navigation reference is not ready");
                  }
            }

      };

      const handleNotification = async (remoteMessage: any, foreground: boolean) => {
            const data = remoteMessage?.data;
            const _user = await AsyncStorage.getItem("loggedInUser");
            const userData = _user ? JSON.parse(_user) : null;
            const _uuid = generateUUID()
            appDispatch(showToast({ message: remoteMessage?.notification?.body, visible: true }))
            const phoneNumberResult = await settlePromise(
                  auth.getPhone(String(userData?.userId as any))
            );
            if (phoneNumberResult.status === "rejected") {
                  return isRejectedWithValue({
                        reason: "PROFILE_ERROR",
                        error: miniSerializeError(phoneNumberResult.reason),
                  });
            }
            const callInvite = new TwilioCallInvite(
                  {
                        uuid: data?.confId || "",
                        callSid: data?.confId || "",
                        from: data?.customerNumber || "",
                        to: phoneNumberResult.value.blingPhoneNumber,
                  },
                  "pending" as any
            );

            if (data && data?.type === 'incoming') {

                  const callDetails /* CallDetails */ = {
                        callerId: data?.customerNumber || 'Unknown Caller',
                        callerName: data?.customerNumber || 'Unknown Name',
                        uuid: _uuid,
                  };
                  defaultStore.dispatch(setTimeStamp(Date.now()))
                  handleVoipNotificationForAndroid(data, phoneNumberResult.value.blingPhoneNumber, _uuid)
                  handleIncomingCallAndroid(callDetails)
            } else {
                  const callType = (remoteMessage?.notification?.body?.split(" ")[0] || "").toLowerCase();
                  console.log("callllll", callType, _uuid)
                  if (callType == "missed") {
                        handleMissedCall(data)
                        RNCallKeep.reportEndCallWithUUID(_uuid, 6)
                        RNCallKeep.endCall(_uuid)
                        RNCallKeep.endAllCalls()

                  } else if (data && data?.name === "TEXT_MESSAGE") {
                        handleTextMessage(data, foreground);
                  } else if (data && data?.type === "queue") {
                        handleQueueCall(callInvite, data, phoneNumberResult.value.blingPhoneNumber);
                  } else if (data?.type === "pullback") {
                        handlePullback(data);
                  } else if (callType?.includes("person")) {
                        handlePersonCall(data);
                  }
            }
      };
      useEffect(() => {
            const handleAppStateChange = (nextAppState: string) => {
                  setAppState(nextAppState);
                  if (nextAppState == "background") {

                  }
                  console.log('App State Changed to:', nextAppState); // Log for debugging
            };
            const appState = AppState.addEventListener('change', handleAppStateChange);

            // Cleanup the listener when the component unmounts
            return () => {
                  appState.remove()
            };
      }, []);
      useEffect(() => {
            let unsubscribeForeground: () => void;
            let unsubscribeBackground: () => void;

            const setupRnCallKeep = async () => {
                  try {
                        const callKeepOptions = {
                              android: {
                                    alertTitle: 'Permissions required',
                                    alertDescription: 'This application needs to access your phone accounts',
                                    cancelButton: 'Cancel',
                                    okButton: 'OK',
                              },
                        };
                        await RNCallKeep.setAvailable(true)
                        await RNCallKeep.registerPhoneAccount(callKeepOptions as any);
                        await RNCallKeep.registerAndroidEvents();

                        RNCallKeep.setup(callKeepOptions as any).then((v) => { });
                  } catch (error) {
                        console.log("erorr", error)
                  }

            }
            setupRnCallKeep()
            RNCallKeep.addEventListener("answerCall", handleAnswerCall);

            unsubscribeForeground = messaging().onMessage(async (remoteMessage) => {
                  console.log("remooooo", remoteMessage)
                  handleNotification(remoteMessage, true)
            });

            unsubscribeBackground = messaging().onNotificationOpenedApp(async (remoteMessage) => {
                  handleNotification(remoteMessage, false)
            });

            messaging()
                  .getInitialNotification()
                  .then((remoteMessage) => {
                        if (remoteMessage) {
                              console.log("hrvkscs", remoteMessage)
                              handleNotification(remoteMessage, false);
                        }
                  });
            return () => {
                  RNCallKeep.removeEventListener("answerCall")
                  RNCallKeep.removeEventListener("endCall")
                  RNCallKeep.removeEventListener("didChangeAudioRoute")
                  RNCallKeep.removeEventListener("didPerformSetMutedCallAction")
                  RNCallKeep.removeEventListener("didToggleHoldCallAction")
                  RNCallKeep.removeEventListener("didActivateAudioSession")
                  unsubscribeForeground();
                  unsubscribeBackground();
                  loaderService.hideLoader()
            }
      }, [user, navigationRef.current]);

      return null;
};

export default useVoIP;
