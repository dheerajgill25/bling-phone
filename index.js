import { AppRegistry, LogBox } from "react-native";
import App from "./src/App";
import { name as appName } from "./app.json";
import "./src/util/voice";
import RNBootSplash from "react-native-bootsplash";

RNBootSplash.hide({ fade: true });
LogBox.ignoreLogs([`Error: No such "callInvite" object exists`]);

AppRegistry.registerComponent(appName, () => App);
