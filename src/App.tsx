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
import { defaultStore, State } from "./store/app";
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
import { OneSignal } from "react-native-onesignal";
import { PERMISSIONS, request } from "react-native-permissions";
import UserRepo from "./service/UserRepo";
import { AppColor } from "./theme";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const deviceAPiLevel = Platform.Version;

// Create a QueryClient instance
const queryClient = new QueryClient();

const App = () => {
  // useVoIP();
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
        UserRepo.fetchUserData();
      } catch (error) {
        console.error("Error in bootstrap:", error);
      }
    };
    const setupNotifications = () => {
      OneSignal.initialize("861eca4f-c15f-429a-ae70-63a9b18e161f");

      if (Platform.OS === "android" && Number(deviceAPiLevel) >= 33) {
        request(PERMISSIONS.ANDROID.POST_NOTIFICATIONS);
      }
    };
    const trackPlayer = new TrackPlayerService();
    trackPlayer.setupPlayer();
    bootstrap();
    setupNotifications();
    return () => {
      loaderService.hideLoader();
    };
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView
        style={{ flex: 1, backgroundColor: AppColor.white }}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <PaperProvider>
            <StackNavigator />
            <Toaster />
            {/* <Busy /> */}
            <QueueDialog />
          </PaperProvider>
        </SafeAreaView>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
};

export default App;
