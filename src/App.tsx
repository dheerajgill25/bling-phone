import React, { useEffect, useState } from "react";
import { AppState, PermissionsAndroid, Platform } from "react-native";
import StackNavigator from "./screens/StackNavigator";
import { PaperProvider } from "react-native-paper";
import Toaster from "./components/Toaster";
import Busy from "./components/Busy";
import { SafeAreaView } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import QueueDialog from "./components/QueueDialog";
import useVoIP from "./hooks/useVoIP";
import { defaultStore } from "./store/app";
import {
  bootstrapUser,
  bootstrapCalls,
  bootstrapCallInvites,
  bootstrapNavigation,
  bootstrapOneSignal,
} from "./store/bootstrap";
import { getProfile } from "./store/profile";
import { auth } from "./util/auth";
import { loaderService } from "./service/LoaderService";
import TrackPlayerService from "./service/TrackPlayerService";

const deviceAPiLevel = Platform.Version;

const App = () => {
  useVoIP();

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await auth.getChannel();
        await defaultStore.dispatch(bootstrapUser());
        await defaultStore.dispatch(getProfile());
        await defaultStore.dispatch(bootstrapCalls());
        await defaultStore.dispatch(bootstrapCallInvites());
        await defaultStore.dispatch(bootstrapNavigation());
        await defaultStore.dispatch(bootstrapOneSignal());
        loaderService.hideLoader();
      } catch (error) {
        console.error("Error in bootstrap:", error);
      }
    };

    const trackPlayer = new TrackPlayerService();
    trackPlayer.setupPlayer();
    bootstrap();

    return () => {
      loaderService.hideLoader();
    };
  }, []);
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "white" }}>
      <SafeAreaView style={{ flex: 1 }}>
        <PaperProvider>
          <StackNavigator />
          <Toaster />
          {/* <Busy /> */}
          <QueueDialog />
        </PaperProvider>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default App;
