import { NavigationContainer } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";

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
import {
  NativeEventSubscription,
  PermissionsAndroid,
  Platform,
  SafeAreaView,
} from "react-native";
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
import { isEmulator } from "react-native-device-info";
import { AppState } from "react-native";
import notifee, { AndroidImportance } from "@notifee/react-native";
import OneSignalWatcher from "./components/oneSignal/OneSignalWatcher";
const App = () => {
  const dispatch = useDispatch();
  const [appState, setAppState] = useState(AppState.currentState);
  const handleAppStateChange = useCallback((newState: any) => {
    console.log(`AppState changed to ${newState}`);
    setAppState(newState);
  }, []);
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
      getToken();
      OneSignal.Notifications.requestPermission(true);
      VoipPushNotification.registerVoipToken();
      VoipPushNotification.addEventListener("register", (token) => {
        AsyncStorage.setItem("iosToken", token);
      });
      VoipPushNotification.addEventListener(
        "notification",
        (notification: any) => {}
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

            AsyncStorage.setItem("payload", JSON.stringify(payload));

            AsyncStorage.setItem("myUUID", payload?.confId);
            // RNCallKeep.displayIncomingCall(
            //   generateUUID(),
            //   callerData.callerName,
            //   callerData.callerName,
            //   "generic",
            //   false
            // );
            //  dispatch();
          } else {
            console.error(
              "VoIP notification event data is missing or incorrect."
            );
          }
        }
      );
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
      const callInvite = new CallInvite(
        {
          uuid: payload?.confId || "",
          callSid: payload?.confId || "",
          from: payload?.customerNumber || "",
          to: phone?.blingPhoneNumber,
        },
        "pending" as any
      );
      dispatch(
        setCallReceipt({
          phoneNumber: String(payload?.customerNumber),
          name: "",
        })
      );

      defaultStore.dispatch(receiveCallFromVOIP(callInvite));
      setTimeout(() => {
        navigationRef.navigate("VoipIncoming");
      }, 1000);
    };

    const onEndCallAction = async ({ callUUID }: any) => {
      const _uuid = await AsyncStorage.getItem("myUUID");
      handleReject();
      RNCallKeep.rejectCall(callUUID);
    };

    RNCallKeep.addEventListener("answerCall", onAnswerCallAction);
    RNCallKeep.addEventListener("endCall", onEndCallAction);

    return () => {
      RNCallKeep.removeEventListener("answerCall");
      RNCallKeep.removeEventListener("endCall");
    };
  }, []);
  useEffect(() => {
    let isActive = true;
    let appStateSubscriber: NativeEventSubscription;
    const loadNavSubscriber = async () => {
      if (isActive) {
        // Adding the listener for whether the user leaves the app
        console.log(`Adding AppState event listener`);
        appStateSubscriber = AppState.addEventListener(
          "change",
          handleAppStateChange
        );
      }
    };
    loadNavSubscriber();

    // It's always good practice to ask the user for notification permissions
    const getNotificationPermissions = async () => {
      if (isActive) {
        const settings = await notifee.requestPermission();
      }
    };
    getNotificationPermissions();
    return () => {
      isActive = false;
      if (appStateSubscriber) appStateSubscriber.remove();
    };
  }, []);

  const getToken = async () => {
    const deviceState = await OneSignal.User.pushSubscription.getTokenAsync();
    console.log("====================================");
    console.log(deviceState);
    console.log("====================================");
  };
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "white" }}>
      <SafeAreaView style={{ flex: 1 }}>
        <PaperProvider>
          <StackNavigator />
          <Toaster />
          <Busy />
          <QueueDialog />
          <OneSignalWatcher />
        </PaperProvider>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default App;
