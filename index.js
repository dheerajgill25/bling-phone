import { AppRegistry, LogBox } from "react-native";
import App from "./src/App";
import { name as appName } from "./app.json";
import messaging from "@react-native-firebase/messaging";
import "./src/util/voice";
import Sound from "react-native-sound";
// import 'react-native-gesture-handler';
/**
 * We want to import this as soon as possible in the application lifecycle to
 * initialize our application state and bind to the twilio-voice-react-native
 * SDK.
 */
var whoosh;
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("Message handled in the background!", _data);
  Sound.setCategory("Playback", true);
  whoosh = new Sound("ringg.wav", Sound.MAIN_BUNDLE, (error) => {
    if (error) {
      console.log("failed to load the sound", error);
      return;
    }
    whoosh.play((success) => {
      if (success) {
        console.log("successfully finished playing");
      } else {
        console.log("playback failed due to audio decoding errors");
      }
    });
  });
  whoosh.setVolume(0.8);
  whoosh.setPan(1);
  whoosh.setNumberOfLoops(-1);
  console.log("volume: " + whoosh.getVolume());
  console.log("pan: " + whoosh.getPan());
  console.log("loops: " + whoosh.getNumberOfLoops());
  whoosh.setCurrentTime(2.5);
  whoosh.getCurrentTime((seconds) => console.log("at " + seconds));
  whoosh.pause();
  whoosh.stop(() => {
    whoosh.play();
  });
});
LogBox.ignoreLogs([`Error: No such "callInvite" object exists`]);
AppRegistry.registerComponent(appName, () => App);
