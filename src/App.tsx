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

const App = () => {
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
      if (Platform.OS === "android") {
        const eventEmitter = new NativeEventEmitter(
          NativeModules.NotificationServiceExtensionModule
        );
        const eventListener = eventEmitter.addListener(
          "NotificationEvent",
          (event) => {
            console.log("NotificationEvent", event);
          }
        );
        return () => {
          eventListener.remove();
        };
      }
    };

    // Run setupNotifications when component mounts
    const removeNotificationListener = setupNotifications();

    // Run bootstrap when component mounts
    bootstrap();

    // Cleanup function for when component unmounts
    return () => {
      if (removeNotificationListener) {
        removeNotificationListener();
      }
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
  function generateUUID(): string {
    // Create a random 16-character UUID using a specific pattern
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
      const random = (Math.random() * 16) | 0;
      const value = char === "x" ? random : (random & 0x3) | 0x8;
      return value.toString(16);
    });
  }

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
      RNCallKeep.setup(options).then((accepted: any) => {
        console.log("accepted  ", accepted);
      });
    }
  }, [voice]);
  useEffect(() => {
    if (Platform.OS == "ios") {
      VoipPushNotification.addEventListener("register", (token) => {
        AsyncStorage.setItem("iosToken", token);
      });
      VoipPushNotification.addEventListener(
        "notification",
        (notification: any) => {
          console.log("VoIP Notification received:", notification);

          if (notification && notification.data) {
            const callerData = notification.data["acme.voip"];
            const myUUID = generateUUID();
            AsyncStorage.setItem("myUUID", myUUID);
            RNCallKeep.displayIncomingCall(
              myUUID,
              callerData.callerName,
              callerData.callerName,
              "generic",
              true
            );
          } else {
            console.error("VoIP notification data is missing or incorrect.");
          }
        }
      );

      VoipPushNotification.addEventListener(
        "didLoadWithEvents",
        (args: any) => {
          console.log("args", args);

          // Extract the relevant event data
          const voipNotificationEvent = args?.find(
            (event: any) =>
              event.name === "RNVoipPushRemoteNotificationReceivedEvent"
          );

          if (voipNotificationEvent && voipNotificationEvent.data) {
            const callerData = voipNotificationEvent.data["acme.voip"];
            const myUUID = generateUUID();
            AsyncStorage.setItem("myUUID", myUUID);
            RNCallKeep.displayIncomingCall(
              myUUID,
              callerData.callerName,
              callerData.callerName,
              "generic",
              true
            );
          } else {
            console.error(
              "VoIP notification event data is missing or incorrect."
            );
          }
        }
      );

      VoipPushNotification.registerVoipToken();
    }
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
