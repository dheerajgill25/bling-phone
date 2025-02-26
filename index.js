import React, { useEffect } from "react";
import { AppRegistry, LogBox } from "react-native";
import RNBootSplash from "react-native-bootsplash";
import { NavigationContainer } from "@react-navigation/native";
import { Provider } from "react-redux";
import messaging from "@react-native-firebase/messaging";
import AsyncStorage from "@react-native-async-storage/async-storage";

// components
import App from "./src/App";
import { name as appName } from "./app.json";
import "./src/util/voice";
import { defaultStore } from "./src/store/app";
import { navigationRef } from "./src/util";

RNBootSplash.hide({ fade: true });
LogBox.ignoreLogs([`Error: No such "callInvite" object exists`]);
import { configureNotificationsWithCallKeep } from "./src/hooks/useVoIP";

configureNotificationsWithCallKeep();

const BlingApp = () => {
  //

  async function requestUserPermission() {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      const token = await messaging().getToken();
      AsyncStorage.setItem("firebaseToken", token);
    }
  }

  useEffect(() => {
    requestUserPermission();
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <Provider store={defaultStore}>
        <App />
      </Provider>
    </NavigationContainer>
  );
};

AppRegistry.registerComponent(appName, () => BlingApp);
