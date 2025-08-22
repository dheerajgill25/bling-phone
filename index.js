import { AppRegistry, LogBox, Platform } from "react-native";
import App from "./src/App";
import { name as appName } from "./app.json";
import "./src/util/voice";
import RNBootSplash from "react-native-bootsplash";
import { Provider } from "react-redux";
import { defaultStore } from "./src/store/app";
import { NavigationContainer } from "@react-navigation/native";
import { navigationRef } from "./src/util/navigation";
import { initializeApp, getApp, getApps } from '@react-native-firebase/app';
import crashlytics from '@react-native-firebase/crashlytics';
import { firebase } from '@react-native-firebase/app';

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
  // const firebaseConfig = {
  //   apiKey: "AIzaSyDhzxHq3gcZvBR2_BW806syIVsKE8eZBhc",
  //   // authDomain: ‘YOUR_AUTH_DOMAIN’,
  //   projectId: "blingphoneapp",
  //   appId: "1:898376218859:android:ae14de11ee2c2ba0e5a6ae",
  // };

  // const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

  const firebaseConfig = {
    apiKey: "AIzaSyDhzxHq3gcZvBR2_BW806syIVsKE8eZBhc",
    // authDomain: "your authDomain",
    // databaseURL: "your databaseURL",
    projectId: "blingphoneapp",
    storageBucket: "blingphoneapp.firebasestorage.app",
    // messagingSenderId: "your messaginId",
    appId: "1:898376218859:android:ae14de11ee2c2ba0e5a6ae",
    // measurementId: "G-measurement-id",
  };

  console.log('Initializing Firebase...');
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
    console.log('Firebase initialized');
  } else {
    console.log('Firebase already initialized');
  }

  crashlytics().log('App started.');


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

  return (
    <NavigationContainer linking={linking} ref={navigationRef}>
      <Provider store={defaultStore}>
        <App />
      </Provider>
    </NavigationContainer>
  );
};

AppRegistry.registerComponent(appName, () => BlingApp);
