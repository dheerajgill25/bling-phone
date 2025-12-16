import { useEffect, useState } from "react";
import { AppState, PermissionsAndroid, Platform } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { OneSignal } from "react-native-onesignal";
import { PERMISSIONS, request } from "react-native-permissions";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import RNBootSplash from "react-native-bootsplash";
// components
import StackNavigator from "./screens/StackNavigator";
import { PaperProvider } from "react-native-paper";
import Toaster from "./components/Toaster";
import Busy from "./components/Busy";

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
import { loaderService } from "./service/LoaderService";
import TrackPlayerService from "./service/TrackPlayerService";
import UserRepo from "./service/UserRepo";

// helpers
import { getProfile } from "./store/profile";
import { AppColor } from "./theme";
import { auth } from "./util/auth";

import { initializeGlobalErrorHandler } from "./util/GlobalErrorHandler";
import NotificationWatcher from "./components/NotificationWatcher";
import inAppMessaging from "@react-native-firebase/in-app-messaging";

const deviceAPiLevel = Platform.Version;

// Create a QueryClient instance
const queryClient = new QueryClient();

const App = () => {
  initializeGlobalErrorHandler();
  // useVoIP();
  useEffect(() => {
    RNBootSplash.hide({ fade: true });
    const bootstrap = async () => {
      await inAppMessaging().setMessagesDisplaySuppressed(true);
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
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView
          style={{ flex: 1, backgroundColor: AppColor.white }}
        >
          <SafeAreaView style={{ flex: 1 }}>
            <PaperProvider>
              <StackNavigator />
              <Toaster />
              <NotificationWatcher />
              {/* <Busy /> */}
              <QueueDialog />
            </PaperProvider>
          </SafeAreaView>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
};

export default App;
