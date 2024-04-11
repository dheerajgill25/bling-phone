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
import { Platform, SafeAreaView } from "react-native";
import { NativeEventEmitter, NativeModules } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { showloader } from "./store/loader";
import "react-native-gesture-handler";
import { auth } from "./util/auth";
import OneSignal from "react-native-onesignal";
import { voice } from "./util/voice";
import QueueDialog from "./components/QueueDialog";
import VoipPushNotification from "react-native-voip-push-notification";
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
    const onVoipPushNotificationRegistered = (token: string) => {
      console.log("token", token);
    };

    const onVoipPushNotificationReceived = (notification: any) => {
      console.log("notification", notification);
      VoipPushNotification.onVoipNotificationCompleted(notification.uuid);
    };

    const onDidLoadWithEvents = (events: any[]) => {
      if (!events || !Array.isArray(events) || events.length < 1) {
        return;
      }
      for (let voipPushEvent of events) {
        let { name, data } = voipPushEvent;
        if (
          name ===
          VoipPushNotification.RNVoipPushRemoteNotificationsRegisteredEvent
        ) {
          onVoipPushNotificationRegistered(data);
        } else if (
          name ===
          VoipPushNotification.RNVoipPushRemoteNotificationReceivedEvent
        ) {
          onVoipPushNotificationReceived(data);
        }
      }
    };

    // Step 1: subscribe `register` event
    VoipPushNotification.addEventListener(
      "register",
      onVoipPushNotificationRegistered
    );
    VoipPushNotification.addEventListener(
      "notification",
      onVoipPushNotificationReceived
    );

    VoipPushNotification.addEventListener(
      "didLoadWithEvents",
      onDidLoadWithEvents
    );

    // Step 4: register
    VoipPushNotification.registerVoipToken(); // --- register token

    // Cleanup
    return () => {
      VoipPushNotification.removeEventListener("didLoadWithEvents");
      VoipPushNotification.removeEventListener("register");
      VoipPushNotification.removeEventListener("notification");
    };
  }, []);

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
