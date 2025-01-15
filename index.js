import { AppRegistry, LogBox, Platform } from "react-native";
import App from "./src/App";
import { name as appName } from "./app.json";
import "./src/util/voice";
import RNBootSplash from "react-native-bootsplash";
import { Provider } from "react-redux";
import { defaultStore } from "./src/store/app";
import { NavigationContainer } from "@react-navigation/native";
import { navigationRef } from "./src/util/navigation";
RNBootSplash.hide({ fade: true });
LogBox.ignoreLogs([`Error: No such "callInvite" object exists`]);

import messaging from "@react-native-firebase/messaging";
import RNCallKeep from "react-native-callkeep";
import { useEffect } from "react";
import notifee, {
  AndroidCategory,
  AndroidImportance,
} from "@notifee/react-native";
import NotificationSounds from "react-native-notification-sounds";

const BlingApp = () => {
  //

  async function requestUserPermission() {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      const token = await messaging().getToken();
      // console.log(token);

      console.log("Authorization status:", authStatus);
    }
  }

  useEffect(() => {
    requestUserPermission();
    notifee.createChannel({
      id: "default",
      name: "Default Channel",
      sound: "content://media/internal/audio/media/24",
    });
  }, []);

  async function fetchSound() {
    const soundsList = await NotificationSounds.getNotifications(
      "notification"
    );
    console.log(soundsList);
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Provider store={defaultStore}>
        <App />
      </Provider>
    </NavigationContainer>
  );
};
AppRegistry.registerComponent(appName, () => BlingApp);

async function displayNotification() {
  const channelId = await notifee.createChannel({
    id: "default",
    name: "Default Channel",
  });

  await notifee.displayNotification({
    id: "default",
    name: "Default Channel",
    title: "Full Screen",
    body: "Full screen body",
    sound: "content://media/internal/audio/media/24",
    android: {
      channelId,
      // Recommended to set a category
      category: AndroidCategory.CALL,
      // Recommended to set importance to high
      importance: AndroidImportance.HIGH,
      fullScreenAction: {
        id: "default",
        launchActivity: "com.bling.cloud.FullscreenActivity",
      },
    },
  });
}

messaging().onMessage((message) => {
  console.log("Message handled in on Message state");
  displayNotification();
});

messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("Message handled in quit state");
  displayNotification();
});

//test123!@#T
