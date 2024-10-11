import { useEffect } from "react";
import { Platform, NativeEventEmitter, NativeModules } from "react-native";
import { useDispatch } from "react-redux";
import {
  NotificationWillDisplayEvent,
  OneSignal,
} from "react-native-onesignal";
import notifee from "@notifee/react-native";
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
  setHasAccept,
  setIncomingCount,
  setMultipleCallInvity,
  setRemoveMultipleCallInvity,
  setUUId,
} from "../../store/appUser";
import {
  receiveCallFromVOIP,
  receiveCallInvite,
  receiveMultipleCallInvite,
  receiveQueueCallInvite,
  removeCallInvite,
} from "../../store/voice/call/callInvite";
import { defaultStore } from "../../store/app";
import { navigationRef } from "../../util/navigation";
import { showAlert } from "../Alert";
import SoundRepo from "../../repo/SoundRepo";
import { showToast } from "../../store/toast";
import { auth } from "../../util/auth";
import { settlePromise } from "../../util/settlePromise";
import { isRejectedWithValue, miniSerializeError } from "@reduxjs/toolkit";
import { setConfId } from "../../store/voice/call/activeCall";
import { useCallInvite } from "../../screens/CallInvite/hooks";
import VoipPushNotification from "react-native-voip-push-notification";
import { generateUUID } from "../../util/behavior";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { voice } from "../../util/voice";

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

const handleVoipNotification = async (
  payload: any,
  dispatch: any,
  phoneNumber: any
) => {
  const uuid = generateUUID();
  RNCallKeep.displayIncomingCall(
    uuid,
    payload?.customerNumber,
    payload?.customerNumber,
    "number",
    false
  );

  // Store call information in Redux
  const callInvite = new CallInvite(
    {
      uuid: payload?.confId || "",
      callSid: payload?.confId || "",
      from: payload?.customerNumber || "",
      to: phoneNumber,
    },
    "pending" as any
  );

  dispatch(receiveCallFromVOIP(callInvite));
  dispatch(setCallReceipt({ phoneNumber: payload?.customerNumber, name: "" }));
  dispatch(setUUId(uuid));

  // Optionally store payload in AsyncStorage
  AsyncStorage.setItem("payload", JSON.stringify(payload));
};

const handleCallInvite = async (
  notification: NotificationData,
  dispatch: any,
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
    handleIncomingCall(callInvite, meta, dispatch, phoneNumber);
  } else if (meta && meta?.name === "TEXT_MESSAGE") {
    handleTextMessage(meta, dispatch);
  } else if (meta && meta?.type === "queue") {
    handleQueueCall(callInvite, meta, dispatch, phoneNumber);
  } else if (notification.body.toLowerCase().includes("missed call")) {
    handleMissedCall(meta, dispatch);
  } else if (meta?.type === "pullback") {
    handlePullback(meta, dispatch);
  } else if (callType?.includes("person")) {
    handlePersonCall(meta, dispatch);
  }
};

const handleIncomingCall = async (
  callInvite: TwilioCallInvite,
  meta: NotificationMeta,
  dispatch: any,
  phoneNumber: string
) => {
  dispatch(setConfId(String(meta?.confId)));
  dispatch(setIncomingCount(1));

  const timestamp = moment(meta?.timestamp);
  const duration = moment.duration(moment().diff(timestamp)).asSeconds();

  if (duration < 60) {
    await dispatch(receiveCallInvite(callInvite));
    dispatch(setMultipleCallInvity({ ...meta, phoneNumber } as any));
    dispatch(
      setCallReceipt({ phoneNumber: meta?.customerNumber || "", name: "" })
    );
    setTimeout(() => {
      const { hasAccept, incomingCount } = defaultStore.getState().appUser;
      if (!hasAccept && incomingCount > 1) {
        dispatch(receiveMultipleCallInvite(callInvite)); // Handle multiple invites
        navigationRef.current?.navigate("Multiple Incoming Call");
      } else {
        navigationRef.current?.navigate("Incoming Call");
      }
    }, 500);
  } else {
    showAlert({ message: "Call ended" });
  }
};

const handleTextMessage = (meta: NotificationMeta, dispatch: any) => {
  const chat = meta.chat;
  //@ts-ignore
  const currentRoute = navigationRef.getCurrentRoute()?.params?.data;

  if (currentRoute?.clientId === chat?.clientId) {
    auth.getChatDetails(chat.clientId, chat.profileIds, chat.id, 0);
  }
};

const handleQueueCall = async (
  callInvite: TwilioCallInvite,
  meta: NotificationMeta,
  dispatch: any,
  phoneNumber: string
) => {
  dispatch(receiveQueueCallInvite(callInvite));
  dispatch(setConfId(meta?.confId as string));
  dispatch(setIncomingCount(1));
  dispatch(setMultipleCallInvity({ ...meta, phoneNumber } as any));

  const { hasAccept, incomingCount } = defaultStore.getState().appUser;
  setTimeout(() => {
    if (hasAccept && incomingCount >= 1) {
      navigationRef.current?.navigate("Multiple Incoming Call");
    } else {
      navigationRef.current?.navigate("Incoming Call");
    }
  }, 500);
};

const handleMissedCall = (meta: NotificationMeta, dispatch: any) => {
  dispatch(setDescreseIncomingCount(1));
  dispatch(setHasAccept(false));
  const callSid = meta.confId as string;
  const callInviteEntities =
    defaultStore.getState().voice.call.callInvite.entities;
  const callInviteEntity = Object.values(callInviteEntities).find((entity) => {
    if (typeof entity === "undefined") {
      return false;
    }
    return entity.info.callSid === callSid;
  });

  if (callInviteEntity) {
    dispatch(removeCallInvite(callInviteEntity.id));
    dispatch(setRemoveMultipleCallInvity(meta?.customerNumber as string));
    navigationRef.current?.navigate("App");
  }
  SoundRepo.stop();
};

const handlePullback = (meta: NotificationMeta, dispatch: any) => {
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
    dispatch(setCallReceipt({ phoneNumber: "", name: "" }));
    dispatch(removeCallInvite(callInviteEntity.id));
    SoundRepo.stop();
    dispatch(
      showToast({
        message: "The call has been picked up from Panel",
        visible: true,
      })
    );
  }
};

const handlePersonCall = (meta: NotificationMeta, dispatch: any) => {
  dispatch(setCallDisConnect(true));
  dispatch(setCallReceipt({ phoneNumber: "", name: "" }));
  SoundRepo.stop();
};

// Main Component
const OneSignalWatcher = ({
  appState,
}: {
  appState: "active" | "background" | "inactive" | "unknown" | "extension";
}) => {
  const dispatch = useDispatch();
  const { handleAccept, handleReject } = useCallInvite();
  const user = defaultStore.getState().user;

  useEffect(() => {
    const setupListeners = () => {
      try {
        const userId =
          user && user.status == "fulfilled" && (user?.userId as string);

        if (user && user.status == "fulfilled") {
          OneSignal.Notifications.requestPermission(true);
          VoipPushNotification.registerVoipToken();
          auth.verifyPlayerId(userId as string);
        }

        // Handle Foreground Notification
        OneSignal.Notifications.addEventListener(
          "foregroundWillDisplay",
          async (notificationReceivedEvent: NotificationWillDisplayEvent) => {
            const notification =
              notificationReceivedEvent.getNotification() as NotificationData;

            const phoneNumberResult = await settlePromise(
              auth.getPhone(String(userId))
            );
            if (phoneNumberResult.status === "rejected") {
              return isRejectedWithValue({
                reason: "PROFILE_ERROR",
                error: miniSerializeError(phoneNumberResult.reason),
              });
            }

            const phoneNumber = phoneNumberResult.value.blingPhoneNumber;

            if (notification && notification?.additionalData) {
              await handleCallInvite(notification, dispatch, phoneNumber);
            }
          }
        );

        // Handle Notification Click
        OneSignal.Notifications.addEventListener(
          "click",
          async (notification) => {
            const phoneNumberResult = await settlePromise(
              auth.getPhone(String(userId))
            );
            if (phoneNumberResult.status === "rejected") {
              return isRejectedWithValue({
                reason: "PROFILE_ERROR",
                error: miniSerializeError(phoneNumberResult.reason),
              });
            }

            const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
            await handleCallInvite(
              notification.notification as NotificationData,
              dispatch,
              phoneNumber
            );
          }
        );
      } catch (error) {
        console.error("Error setting up listeners", error);
      }
    };

    setupListeners();

    if (Platform.OS === "ios") {
      const uuid = generateUUID();

      VoipPushNotification.registerVoipToken();
      VoipPushNotification.addEventListener("register", async (token) => {
        await AsyncStorage.setItem("iosToken", token);
        const userId =
          user && user.status == "fulfilled" && (user?.userId as string);
        auth.verifyPlayerId(userId as string);
      });
      VoipPushNotification.addEventListener("notification", (notification) => {
        console.log("notification voip", notification);
      });

      // Event listener for VoIP push notification load events
      VoipPushNotification.addEventListener("didLoadWithEvents", (events) => {
        if (events && Array.isArray(events) && events.length > 0) {
          events.forEach((voipPushEvent) => {
            const { name, data } = voipPushEvent;
            if (
              name ===
              VoipPushNotification.RNVoipPushRemoteNotificationReceivedEvent
            ) {
              console.log("VoIP push event received:", data);
            }
          });
        }
      });
      const eventEmitter = new NativeEventEmitter(
        NativeModules.NotificationManager
      );
      const eventListener = eventEmitter.addListener(
        "onNotificationReceived",
        async (notification) => {
          const payload = notification?.payload;
          const userId =
            user && user.status == "fulfilled" && (user?.userId as string);
          if (payload && payload.type === "incoming") {
            const phoneNumberResult = await settlePromise(
              auth.getPhone(String(userId))
            );
            if (phoneNumberResult.status === "rejected") {
              return isRejectedWithValue({
                reason: "PROFILE_ERROR",
                error: miniSerializeError(phoneNumberResult.reason),
              });
            }

            const phoneNumber = phoneNumberResult.value.blingPhoneNumber;

            await handleVoipNotification(payload, dispatch, phoneNumber);
          }
        }
      );

      const onEndCallAction = async ({ callUUID }: any) => {
        handleReject();
      };

      const onAnswerCallAction = async ({ callUUID }: any) => {
        await voice.initializePushRegistry();
        const _user = await AsyncStorage.getItem("loggedInUser");
        const _payload = await AsyncStorage.getItem("payload");
        const callInfo = JSON.parse(_payload || "{}");
        const _userData = JSON.parse(String(_user));

        const token = defaultStore.getState().voice.accessToken;
        const phoneNumberResult = await settlePromise(
          auth.getPhone(_userData?.userId)
        );
        if (phoneNumberResult.status === "rejected") {
          return isRejectedWithValue({
            reason: "PROFILE_ERROR",
            error: miniSerializeError(phoneNumberResult.reason),
          });
        }

        const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
        if (token && token.status == "fulfilled") {
          dispatch(setConfId(callInfo?.confId));
          if (timeout) {
            clearTimeout(timeout);
          }
          timeout = setTimeout(async () => {
            const acceptResult = await settlePromise(
              voice.connect(token.value, {
                params: {
                  To: `+${phoneNumber}`,
                  uuId: callInfo?.confId,
                  ClientId: _userData.userId,
                  name: _userData.name,
                  operatorId: _userData?.agentId,
                  From: `+${callInfo?.customerNumber}`,
                  accept: "true",
                  callNotFromCampaign: "true",
                  operatorName: _userData?.name,
                },
              })
            );
          }, 1000);
        }

        RNCallKeep.startCall(callUUID, "Bling Phone", callInfo?.customerNumber);
      };

      RNCallKeep.addEventListener("answerCall", onAnswerCallAction);
      RNCallKeep.addEventListener("endCall", onEndCallAction);

      return () => {
        eventListener.remove();
      };
    }
  }, [dispatch, user]);

  return null;
};

export default OneSignalWatcher;
