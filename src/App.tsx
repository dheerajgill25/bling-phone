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
import { Platform, SafeAreaView } from "react-native";
import { NativeEventEmitter, NativeModules } from "react-native";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import OneSignal from "react-native-onesignal";

const App = () => {
  // useEffect(() => {
  //   const unsubscribe = messaging().onMessage(async (remoteMessage) => {
  //     console.log("FCM Message Data:", remoteMessage.data);
  //   });

  //   return unsubscribe;
  // }, []);

  React.useEffect(() => {
    OneSignal.setAppId("861eca4f-c15f-429a-ae70-63a9b18e161f");
    let eventEmitter: any
    if (Platform.OS == "android") {
      eventEmitter = new NativeEventEmitter(NativeModules.NotificationServiceExtensionModule);
      const eventListener = eventEmitter?.addListener("NotificationEvent", (event: any) => {
        console.log("NotificationEvent Received In JS: ", event); // "someValue"
      });
    }
    const bootstrap = async () => {
      await defaultStore.dispatch(bootstrapUser());
      await defaultStore.dispatch(bootstrapCalls());
      await defaultStore.dispatch(bootstrapCallInvites());
      await defaultStore.dispatch(bootstrapNavigation());
      await defaultStore.dispatch(bootstrapOneSignal());
    };

    bootstrap();
    return () => {
      eventEmitter?.removeAllListeners("NotificationEvent");
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1,backgroundColor:'white' }}>
    <SafeAreaView style={{ flex: 1 }}>
      <Provider store={defaultStore}>
        <PaperProvider>
          <NavigationContainer ref={navigationRef}>
            <StackNavigator />
            <Toaster />
            <Busy />
          </NavigationContainer>
        </PaperProvider>
      </Provider>
    </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default App;
