import React from "react";
import { AppRegistry, LogBox, Platform } from "react-native";
import App from "./src/App";
import { name as appName } from "./app.json";
import "./src/util/voice";
import RNBootSplash from "react-native-bootsplash";
import { Provider } from "react-redux";
import { defaultStore } from "./src/store/app";
import { NavigationContainer } from "@react-navigation/native";
import { navigationRef } from "./src/util/navigation";
// import { logScreenView } from '@react-native-firebase/analytics';
import analytics from '@react-native-firebase/analytics';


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
  const routeNameRef = React.useRef();

  async function requestUserPermission() {
    const authStatus = await messaging().requestPermission();
    const enabled = authStatus === messaging.AuthorizationStatus.AUTHORIZED || authStatus === messaging.AuthorizationStatus.PROVISIONAL;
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

  return (
    <NavigationContainer linking={linking} ref={navigationRef}
      onStateChange={async () => {
        const previousRouteName = routeNameRef.current;
        const currentRouteName = navigationRef.current.getCurrentRoute().name;

        if (previousRouteName && previousRouteName !== currentRouteName) {
          console.log(previousRouteName)
          console.log(currentRouteName, 'llllllllllllll')
          logScreenView({
            screen_name: currentRouteName,
            screen_class: currentRouteName,
          })
          // await analytics().logScreenView({
          //   screen_name: currentRouteName,
          //   screen_class: currentRouteName,
          // });
        }
        routeNameRef.current = currentRouteName;
      }}>
      <Provider store={defaultStore}>
        <App />
      </Provider>
    </NavigationContainer>
  );
};

AppRegistry.registerComponent(appName, () => BlingApp);
