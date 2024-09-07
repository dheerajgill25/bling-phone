// HeadlessTask.js
import { AppRegistry } from "react-native";

const OneSignalBackgroundHandler = async (notificationData: any) => {
  console.log("Notification received in killed state:", notificationData);
  // Additional background tasks can be handled here.
};

AppRegistry.registerHeadlessTask(
  "OneSignalBackgroundHandler",
  () => OneSignalBackgroundHandler
);

export default OneSignalBackgroundHandler;
