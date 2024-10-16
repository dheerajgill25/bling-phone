import React, { useEffect, useState } from "react";
import { AppState } from "react-native";
import StackNavigator from "./screens/StackNavigator";
import { PaperProvider } from "react-native-paper";
import Toaster from "./components/Toaster";
import Busy from "./components/Busy";
import { SafeAreaView } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import QueueDialog from "./components/QueueDialog";
import useVoIP from "./hooks/useVoIP"; // Import your new VoIP hook
import { OneSignal } from "react-native-onesignal";
import { defaultStore, appDispatch, State } from "./store/app";
import {
  bootstrapUser,
  bootstrapCalls,
  bootstrapCallInvites,
  bootstrapNavigation,
  bootstrapOneSignal,
} from "./store/bootstrap";
import { getProfile } from "./store/profile";
import { auth } from "./util/auth";
import { useSelector } from "react-redux";
import { hideLoader, showloader } from "./store/loader";

const App = () => {
  const [appState, setAppState] = useState(AppState.currentState);
  const isLoading = useSelector((state: State) => state.loader.isLoading);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await auth.getChannel();
        await defaultStore.dispatch(bootstrapUser());
        await defaultStore.dispatch(bootstrapCalls());
        await defaultStore.dispatch(bootstrapCallInvites());
        await defaultStore.dispatch(bootstrapNavigation());
        await defaultStore.dispatch(getProfile());
        await defaultStore.dispatch(bootstrapOneSignal());
        defaultStore.dispatch(hideLoader(false));
      } catch (error) {
        console.error("Error in bootstrap:", error);
      }
    };

    const setupNotifications = () => {
      OneSignal.initialize("861eca4f-c15f-429a-ae70-63a9b18e161f");
    };

    setupNotifications();
    bootstrap();

    // AppState event listener
    const handleAppStateChange = (
      nextAppState:
        | "active"
        | "background"
        | "inactive"
        | "unknown"
        | "extension"
    ) => {
      if (appState.match(/inactive|background/) && nextAppState === "active") {
        console.log("App has come to the foreground!");
        // Perform actions when app comes to foreground
      } else if (nextAppState === "background") {
        console.log("App has gone to the background!");
        // Perform actions when app goes to the background
      }
      setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    // Cleanup subscription on unmount
    return () => {
      subscription.remove();
      defaultStore.dispatch(hideLoader(false));
    };
  }, [appState]);
  useVoIP();
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "white" }}>
      <SafeAreaView style={{ flex: 1 }}>
        <PaperProvider>
          <StackNavigator />
          <Toaster />

          <QueueDialog />
        </PaperProvider>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default App;
