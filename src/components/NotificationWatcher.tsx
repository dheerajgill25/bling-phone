import React, { useEffect } from "react";
import messaging, {
  FirebaseMessagingTypes,
} from "@react-native-firebase/messaging";
import inAppMessaging from "@react-native-firebase/in-app-messaging";
import { requestNotifications } from "react-native-permissions";
import PushNotification from "react-native-push-notification";
import { Platform } from "react-native";

interface NotificationWatcherProps {}

async function requestPermission() {
  const authStatus = await messaging().requestPermission({ sound: true });
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;
  return enabled;
}

export async function requestPermissionsAndRegisterToken() {
  const permissionGranted = await messaging().hasPermission();
  const isPermissionGranted =
    permissionGranted === messaging.AuthorizationStatus.AUTHORIZED ||
    permissionGranted === messaging.AuthorizationStatus.PROVISIONAL;

  let enabled = isPermissionGranted;
  if (Platform.OS === "android") {
    enabled =
      (await requestNotifications(["alert", "sound"])).status == "granted";
  } else {
    if (!enabled) {
      enabled = await requestPermission();
    }
  }

  if (enabled) {
    const token = await messaging().getToken();
    console.log("Firebase Token:", token);
  }
}

const notificationHandler = async (
  remoteMessage: FirebaseMessagingTypes.RemoteMessage
) => {
  console.log("Received in foreground:", remoteMessage);
  PushNotification.localNotification({
    message: String(remoteMessage.notification?.body),
    title: String(remoteMessage.notification?.title),
    channelId: "YOUR_NOTIFICATION_CHANNEL",
    bigPictureUrl: String(remoteMessage.notification?.android?.imageUrl),
  });
};

export const configureNotificationsInBackgroundHandler = () => {
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log("Received in background:", remoteMessage);
  });
};

const NotificationWatcher = (_props: NotificationWatcherProps) => {
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      notificationHandler(remoteMessage);
    });

    const unsubscribeOpenNotification = messaging().onNotificationOpenedApp(
      (remoteMessage) => {
        console.log("Notification opened:", remoteMessage.data);
      }
    );

    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log("App opened by notification:", remoteMessage.data);
        }
      });

    inAppMessaging().setMessagesDisplaySuppressed(false);

    return () => {
      unsubscribe();
      unsubscribeOpenNotification();
    };
  }, []);

  return null;
};

export default NotificationWatcher;
