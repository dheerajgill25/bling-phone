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
import OneSignal from "react-native-onesignal";
import { showloader } from "./store/loader";
import "react-native-gesture-handler";
const App = () => {
  React.useEffect(() => {
    // OneSignal.setAppId("861eca4f-c15f-429a-ae70-63a9b18e161f");
    let eventEmitter: any;
    if (Platform.OS == "android") {
      eventEmitter = new NativeEventEmitter(
        NativeModules.NotificationServiceExtensionModule
      );
      const eventListener = eventEmitter?.addListener(
        "NotificationEvent",
        (event: any) => {
          console.log("NotificationEvent Received In JS: ", event); // "someValue"
        }
      );
    }
    const bootstrap = async () => {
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
    const setPushStatus = async () => {
      const status = await OneSignal.getDeviceState();
      console.log(status);
      if (status && !status.hasNotificationPermission) {
        OneSignal.addTrigger("prompt_ios", true);
      }
    };
    setPushStatus();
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
            </NavigationContainer>
          </PaperProvider>
        </Provider>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default App;
