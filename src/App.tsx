import { NavigationContainer } from "@react-navigation/native";
import React, { useEffect } from "react";
import { Provider } from "react-redux";
import StackNavigator from "./screens/StackNavigator";
import { defaultStore } from "./store/app";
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
import messaging from "@react-native-firebase/messaging";
import { voice } from "./util/voice";
import { Platform } from "react-native";
import { NativeEventEmitter, NativeModules } from "react-native";
const eventEmitter = new NativeEventEmitter(NativeModules.NotificationServiceExtensionModule);
const App = () => {
  // useEffect(() => {
  //   const unsubscribe = messaging().onMessage(async (remoteMessage) => {
  //     console.log("FCM Message Data:", remoteMessage.data);
  //   });

  //   return unsubscribe;
  // }, []);

  React.useEffect(() => {
    if (Platform.OS == "ios")
      voice.setCallKitConfiguration({
        callKitRingtoneSound: "ringg.wav",
        callKitIconTemplateImageData: "",
        callKitIncludesCallsInRecents: false,
        callKitMaximumCallGroups: 0,
        callKitMaximumCallsPerCallGroup: 0,
        callKitSupportedHandleTypes: [1],
      });

    const eventListener = eventEmitter.addListener("NotificationEvent", (event) => {
      console.log("NotificationEvent Received In JS: ", event); // "someValue"
    });
    const bootstrap = async () => {
      await defaultStore.dispatch(bootstrapUser());
      await defaultStore.dispatch(bootstrapCalls());
      await defaultStore.dispatch(bootstrapCallInvites());
      await defaultStore.dispatch(bootstrapNavigation());
      await defaultStore.dispatch(bootstrapOneSignal());
    };

    bootstrap();
    return () => {
      eventEmitter.removeAllListeners("NotificationEvent");
    };
  }, []);

  return (
    <Provider store={defaultStore}>
      <PaperProvider>
        <NavigationContainer ref={navigationRef}>
          <StackNavigator />
          <Toaster />
          <Busy />
        </NavigationContainer>
      </PaperProvider>
    </Provider>
  );
};

export default App;
