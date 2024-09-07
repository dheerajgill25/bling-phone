import { NavigationContainer } from "@react-navigation/native";
import React, { useEffect } from "react";

import StackNavigator from "./screens/StackNavigator";
import { appDispatch, defaultStore } from "./store/app";
import { PaperProvider } from "react-native-paper";
import {
  bootstrapCalls,
  bootstrapCallInvites,
  bootstrapUser,
  bootstrapNavigation,
  bootstrapOneSignal,
} from "./store/bootstrap";
import { navigationRef } from "./util/navigation";
import Toaster from "./components/Toaster";
import Busy from "./components/Busy";
import { PermissionsAndroid, Platform, SafeAreaView } from "react-native";
import { NativeEventEmitter, NativeModules } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { showloader } from "./store/loader";
import "react-native-gesture-handler";
import { auth } from "./util/auth";
import { OneSignal } from "react-native-onesignal";
import { voice } from "./util/voice";
import QueueDialog from "./components/QueueDialog";
import VoipPushNotification from "react-native-voip-push-notification";
import RNCallKeep from "react-native-callkeep";
import { useCallInvite } from "./screens/CallInvite/hooks";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CallInvite } from "@twilio/voice-react-native-sdk";
import { receiveCallFromVOIP } from "./store/voice/call/callInvite";
import { useDispatch } from "react-redux";
import { setCallReceipt } from "./store/appUser";
function generateUUID(): string {
  let dt = new Date().getTime();
  const uuid = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (dt + Math.random() * 16) % 16 | 0;
    dt = Math.floor(dt / 16);
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
  return uuid;
}
const App = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    const bootstrap = async () => {
      try {
        await auth.getChannel();
        await defaultStore.dispatch(bootstrapUser());
        await defaultStore.dispatch(bootstrapCalls());
        await defaultStore.dispatch(bootstrapCallInvites());
        await defaultStore.dispatch(bootstrapNavigation());
        await defaultStore.dispatch(bootstrapOneSignal());
        appDispatch(showloader(false));
      } catch (error) {
        console.error("Error in bootstrap:", error);
      }
    };

    const setupNotifications = () => {
      OneSignal.initialize("861eca4f-c15f-429a-ae70-63a9b18e161f");
    };
    setupNotifications();
    bootstrap();
  }, []);

  useEffect(() => {
    let timeout = setTimeout(() => {
      defaultStore.dispatch(showloader(false));
    }, 4000);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (voice && Platform.OS == "ios") {
      voice.initializePushRegistry();

      const options = {
        ios: {
          appName: "Bling Phone",
          supportsVideo: false,
          maximumCallGroups: "1",
          maximumCallsPerCallGroup: "1",
        },
        android: {
          alertTitle: "Permissions required",
          alertDescription:
            "This application needs to access your phone accounts",
          cancelButton: "Cancel",
          okButton: "ok",
          imageName: "phone_account_icon",
          additionalPermissions: [
            PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
          ],
        },
      };
      RNCallKeep.setAvailable(true);
      RNCallKeep.setup(options)
        .then((accepted: any) => {
          console.log("accepted  ", accepted);
        })
        .catch((error: any) => {
          console.error("CallKeep setup failed: ", error);
        });
    }
  }, [voice]);

  // Set up VoIP Push Notifications
  useEffect(() => {
    if (Platform.OS == "ios") {
      OneSignal.Notifications.requestPermission(true);
      VoipPushNotification.registerVoipToken();
      if (defaultStore.getState().profile.status == "fulfilled") {
        VoipPushNotification.addEventListener("register", (token) => {
          console.log("token", token);

          AsyncStorage.setItem("iosToken", token);
        });
        VoipPushNotification.addEventListener(
          "notification",
          (notification: any) => {
            console.log("VoIP Notification received:", notification);
          }
        );
        VoipPushNotification.addEventListener(
          "didLoadWithEvents",
          async (args: any) => {
            // Extract the relevant event data
            const voipNotificationEvent = args?.find(
              (event: any) =>
                event.name === "RNVoipPushRemoteNotificationReceivedEvent"
            );

            if (voipNotificationEvent && voipNotificationEvent.data) {
              const callerData = voipNotificationEvent.data["acme.voip"];
              const payload = voipNotificationEvent.data["payload"];
              console.log(
                "VoIP callerData received:",
                voipNotificationEvent.data["payload"]
              );
              AsyncStorage.setItem("payload", JSON.stringify(payload));

              AsyncStorage.setItem("myUUID", payload?.confId);
              RNCallKeep.displayIncomingCall(
                generateUUID(),
                callerData.callerName,
                callerData.callerName,
                "generic",
                true
              );
              //  dispatch();
            } else {
              console.error(
                "VoIP notification event data is missing or incorrect."
              );
            }
          }
        );
      }
    }
  }, []);
  const { handleAccept, handleReject } = useCallInvite();
  // Handle CallKeep events for accept/reject functionality
  useEffect(() => {
    const onAnswerCallAction = async ({ callUUID }: any) => {
      const _payload = await AsyncStorage.getItem("payload");
      const _user = await AsyncStorage.getItem("loggedInUser");
      const _userData = JSON.parse(String(_user));
      const payload = JSON.parse(String(_payload));
      const phone = await auth.getPhone(_userData?.userId);
      navigationRef.navigate("Incoming Call");
      // const callInvite = new CallInvite(
      //   {
      //     uuid: payload?.confId || "",
      //     callSid: payload?.confId || "",
      //     from: payload?.customerNumber || "",
      //     to: phone?.blingPhoneNumber,
      //   },
      //   "pending" as any
      // );
      // dispatch(
      //   setCallReceipt({
      //     phoneNumber: String(payload?.customerNumber),
      //     name: "",
      //   })
      // );

      // defaultStore.dispatch(receiveCallFromVOIP(callInvite));
      //
      setTimeout(() => {
        const token = defaultStore.getState().voice.accessToken;
        voice
          .connect(token?.value, {
            params: {
              To: `+${phone?.blingPhoneNumber}`,
              uuId: payload?.confId,
              ClientId: _userData.userId,
              name: _userData.name,
              operatorId: _userData?.agentId,
              From: `+${payload?.customerNumber}`,
              accept: "true",
              callNotFromCampaign: "true",
              operatorName: _userData?.name,
            },
          })
          .then((call) => {
            console.log("callll------------------", call);
          })
          .catch((error) => {
            console.log("error-----------", error);
          });
      }, 4000);
    };

    const onEndCallAction = async ({ callUUID }: any) => {
      const _uuid = await AsyncStorage.getItem("myUUID");
      handleReject();
      auth.rejectCall(String(_uuid));
      RNCallKeep.rejectCall(callUUID);
    };

    RNCallKeep.addEventListener("answerCall", onAnswerCallAction);
    RNCallKeep.addEventListener("endCall", onEndCallAction);

    return () => {
      RNCallKeep.removeEventListener("answerCall");
      RNCallKeep.removeEventListener("endCall");
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "white" }}>
      <SafeAreaView style={{ flex: 1 }}>
        <PaperProvider>
          <StackNavigator />
          <Toaster />
          <Busy />
          <QueueDialog />
        </PaperProvider>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default App;
