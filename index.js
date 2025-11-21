import { AppRegistry, LogBox, Platform } from "react-native";
import App from "./src/App";
import { name as appName } from "./app.json";
import "./src/util/voice";
import RNBootSplash from "react-native-bootsplash";
import { Provider } from "react-redux";
import { defaultStore } from "./src/store/app";
import { NavigationContainer } from "@react-navigation/native";
import { navigationRef } from "./src/util/navigation";
import crashlytics from '@react-native-firebase/crashlytics';
crashlytics().setCrashlyticsCollectionEnabled(true);

RNBootSplash.hide({ fade: true });
LogBox.ignoreLogs([`Error: No such "callInvite" object exists`]);

import messaging from "@react-native-firebase/messaging";
import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { configureNotificationsWithCallKeep } from "./src/hooks/useVoIP";
configureNotificationsWithCallKeep();
const linking = {
  prefixes: ["talent://"],
  config: {
    screens: {
      VoipIncoming: "VoipIncoming",
    },
  },
};

const BlingApp = () => {
  //

  async function requestUserPermission() {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    console.log("Authorization enabled status:", enabled);
    if (enabled) {
      const token = await messaging().getToken();
      AsyncStorage.setItem("firebaseToken", token);
      console.log("Authorization asdadadadada status:", token);
    }
  }

  useEffect(() => {
    requestUserPermission();
  }, []);

  useEffect(() => {
    crashlytics().log('App mounted.');
  }, []);


  return (
    <NavigationContainer linking={linking} ref={navigationRef}>
      <Provider store={defaultStore}>
        <App />
      </Provider>
    </NavigationContainer>
  );
};

AppRegistry.registerComponent(appName, () => BlingApp);
