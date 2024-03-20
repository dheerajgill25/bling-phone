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
        callKitMaximumCallGroups: 1,
        callKitIconTemplateImageData: "",
        callKitRingtoneSound: "ringg.wav",
        callKitSupportedHandleTypes: [0, 1],
        callKitIncludesCallsInRecents: false,
        callKitMaximumCallsPerCallGroup: 0,
      });
      RNCallKeep.getCalls()
        .then((data) => {
          console.log("data====", data);
        })
        .catch((error) => console.error("errr", error));
    }
  }, [voice]);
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
