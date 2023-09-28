import { AppRegistry, LogBox } from "react-native";
import App from "./src/App";
import { name as appName } from "./app.json";
import messaging from "@react-native-firebase/messaging";
import "./src/util/voice";
import SoundRepo from "./src/repo/SoundRepo";
import RNBootSplash from "react-native-bootsplash";

RNBootSplash.hide({ fade: true });
// messaging().setBackgroundMessageHandler(async (remoteMessage) => {
//   console.log("Message handled in the background!", remoteMessage);
//   SoundRepo.play();
// });
LogBox.ignoreLogs([`Error: No such "callInvite" object exists`]);
AppRegistry.registerComponent(appName, () => App);
