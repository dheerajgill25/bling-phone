import { View, Text, Platform } from "react-native";
import React, { useEffect } from "react";
import { OneSignal } from "react-native-onesignal";
import { NativeEventEmitter, NativeModules } from "react-native";
import notifee from "@notifee/react-native";
import RNCallKeep from "react-native-callkeep";
function generateUUID(): string {
  let dt = new Date().getTime();
  const uuid = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (dt + Math.random() * 16) % 16 | 0;
    dt = Math.floor(dt / 16);
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
  return uuid;
}
const OneSignalWatcher = () => {
  useEffect(() => {
    notifee.requestPermission();
    OneSignal.Notifications.addEventListener(
      "foregroundWillDisplay",
      (notificationReceivedEvent) => {
        console.log(notificationReceivedEvent.notification);
      }
    );
    OneSignal.Notifications.addEventListener(
      "click",
      (notificationReceivedEvent) => {
        console.log(notificationReceivedEvent.notification);
      }
    );

    if (Platform.OS == "ios") {
      const eventEmitter = new NativeEventEmitter(
        NativeModules.NotificationManager
      );

      // Listen to the 'onNotificationReceived' event
      const eventListener = eventEmitter.addListener(
        "onNotificationReceived",
        async (notification) => {
          RNCallKeep.displayIncomingCall(
            generateUUID(),
            "13473277936",
            "13473277936",
            "number",
            false
          );
          //     await notifee.displayNotification({
          //       title: notification?.aps?.alert?.title,
          //       body: notification?.aps?.alert?.title,
          //     });
          console.log("Notification received in React Native:", notification);
          // You can now process the notification data or show a UI alert
        }
      );

      // Cleanup the event listener on component unmount
      return () => {
        eventListener.remove();
      };
    }
  }, []);
  return null;
};

export default OneSignalWatcher;
