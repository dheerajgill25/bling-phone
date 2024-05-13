import { NavigationContainer } from "@react-navigation/native";
import React, { useEffect } from "react";
import { Provider } from "react-redux";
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
  AppState,
  PermissionsAndroid,
  Platform,
  SafeAreaView,
} from "react-native";
import { NativeEventEmitter, NativeModules } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { showloader } from "./store/loader";
import "react-native-gesture-handler";
import { auth } from "./util/auth";
import OneSignal from "react-native-onesignal";
import { voice } from "./util/voice";
import QueueDialog from "./components/QueueDialog";
import VoipPushNotification from "react-native-voip-push-notification";
import RNCallKeep from "react-native-callkeep";
const App = () => {
  React.useEffect(() => {
    OneSignal.setAppId("861eca4f-c15f-429a-ae70-63a9b18e161f");
    let eventEmitter: any;
    if (Platform.OS == "android") {
      eventEmitter = new NativeEventEmitter(
        NativeModules.NotificationServiceExtensionModule
      );
      const eventListener = eventEmitter?.addListener(
        "NotificationEvent",
        (event: any) => {}
      );
    }
    const bootstrap = async () => {
      await auth.getChannel();
      await defaultStore.dispatch(bootstrapUser());
      await defaultStore.dispatch(bootstrapCalls());
      await defaultStore.dispatch(bootstrapCallInvites());
      await defaultStore.dispatch(bootstrapNavigation());
      await defaultStore.dispatch(bootstrapOneSignal());
      appDispatch(showloader(false));
    };

    bootstrap();
    return () => {
      eventEmitter?.removeAllListeners("NotificationEvent");
    };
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
      voice.setCallKitConfiguration({
        callKitMaximumCallGroups: 2,
        callKitIconTemplateImageData: "",
        callKitRingtoneSound: "ringg.wav",
        callKitSupportedHandleTypes: [1],
        callKitIncludesCallsInRecents: true,
        callKitMaximumCallsPerCallGroup: 0,
      });
    }
  }, [voice]);

  useEffect(() => {
    VoipPushNotification.addEventListener("register", (token) => {
     console.log(token)
     auth.registerIosToken(token)
    });

    // ===== Step 2: subscribe `notification` event =====
    // --- this.onVoipPushNotificationiReceived
    VoipPushNotification.addEventListener(
      "notification",
      (notification: any) => {
        // --- when receive remote voip push, register your VoIP client, show local notification ... etc

        // --- optionally, if you `addCompletionHandler` from the native side, once you have done the js jobs to initiate a call, call `completion()`
        VoipPushNotification.onVoipNotificationCompleted(notification.uuid);
      }
    );

    // ===== Step 3: subscribe `didLoadWithEvents` event =====
    VoipPushNotification.addEventListener("didLoadWithEvents", (events) => {
      // --- this will fire when there are events occured before js bridge initialized
      // --- use this event to execute your event handler manually by event type

      if (!events || !Array.isArray(events) || events.length < 1) {
        return;
      }
      for (let voipPushEvent of events) {
        let { name, data } = voipPushEvent;
        if (
          name ===
          VoipPushNotification.RNVoipPushRemoteNotificationsRegisteredEvent
        ) {
          console.log(data);
        } else if (
          name ===
          VoipPushNotification.RNVoipPushRemoteNotificationReceivedEvent
        ) {
          console.log(data);
        }
      }
    });
    VoipPushNotification.registerVoipToken();
    setupCallKeep();
    // Event listeners for call state changes
    RNCallKeep.addEventListener("didReceiveStartCallAction", handleStartCall);
    RNCallKeep.addEventListener("answerCall", handleAnswerCall);
    RNCallKeep.addEventListener("endCall", handleEndCall);
    RNCallKeep.addEventListener("didDisplayIncomingCall", handleIncomingCall);
    RNCallKeep.addEventListener("checkReachability", (c) => {
      console.log("c", c);
    });
    const unsub = AppState.addEventListener("change", handleAppStateChange);
    return () => {
      VoipPushNotification.removeEventListener("didLoadWithEvents");
      VoipPushNotification.removeEventListener("register");
      VoipPushNotification.removeEventListener("notification");
      unsub.remove();
    };
  }, []);

  const setupCallKeep = () => {
    try {
      RNCallKeep.setup({
        ios: {
          appName: "TwilioVoiceReactNativeReferenceApp",
          ringtoneSound: "ringg.wav",
        },
        android: {
          alertTitle: "Permissions required",
          alertDescription:
            "This application needs to access your phone accounts",
          cancelButton: "Cancel",
          okButton: "ok",
          imageName: "phone_account_icon",
          additionalPermissions: [PermissionsAndroid.PERMISSIONS.example],
          // Required to get audio in background when using Android 11
          foregroundService: {
            channelId: "com.bling.cloud",
            channelName: "Foreground service for my app",
            notificationTitle: "My app is running on background",
            notificationIcon: "Path to the resource icon of the notification",
          },
        },
      });
      RNCallKeep.setAvailable(true);
    } catch (error) {
      console.log("ccccccc", error);
    }
  };
  const handleAppStateChange = (nextAppState: any) => {
    console.log("nextAppState", nextAppState);
    // Handle app state changes (e.g., background, foreground)
  };

  const handleStartCall = ({ handle }: any) => {
    console.log("Starting outgoing call to: ", handle);
  };

  const handleAnswerCall = ({ callUUID }: any) => {
    console.log("Answering incoming call with UUID: ", callUUID);
  };

  const handleEndCall = ({ callUUID }: any) => {
    console.log("Ending call with UUID: ", callUUID);
  };

  const handleIncomingCall = ({ handle, callUUID }: any) => {
    console.log("Incoming call from: ", handle);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "white" }}>
      <SafeAreaView style={{ flex: 1 }}>
        <Provider store={defaultStore}>
          <PaperProvider>
            <NavigationContainer ref={navigationRef}>
              <StackNavigator />
              <Toaster />
              <Busy />
              <QueueDialog />
            </NavigationContainer>
          </PaperProvider>
        </Provider>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default App;
