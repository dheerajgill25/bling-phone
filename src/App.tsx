// import React, { useEffect, useState } from "react";
// import { AppState, PermissionsAndroid, Platform } from "react-native";
// import StackNavigator from "./screens/StackNavigator";
// import { PaperProvider } from "react-native-paper";
// import Toaster from "./components/Toaster";
// import Busy from "./components/Busy";
// import { SafeAreaView } from "react-native";
// import { GestureHandlerRootView } from "react-native-gesture-handler";
// import QueueDialog from "./components/QueueDialog";
// import useVoIP from "./hooks/useVoIP";
// import { defaultStore } from "./store/app";
// import {
//   bootstrapUser,
//   bootstrapCalls,
//   bootstrapCallInvites,
//   bootstrapNavigation,
//   bootstrapOneSignal,
// } from "./store/bootstrap";
// import { getProfile } from "./store/profile";
// import { auth } from "./util/auth";
// import { loaderService } from "./service/LoaderService";
// import TrackPlayerService from "./service/TrackPlayerService";
// import { OneSignal } from "react-native-onesignal";
// import { PERMISSIONS, request } from "react-native-permissions";
// import UserRepo from "./service/UserRepo";
// import socketService from "./service/socketService";

// const deviceAPiLevel = Platform.Version;

// const App = () => {

//   const clientId = 'user123';
//   useVoIP();
//   useEffect(() => {
    
//     socketService.connect(clientId);

//     return () => {
//       socketService.disconnect();
//     };
//   }, []);
//   // useEffect(() => {
//   //   socketService.activate();

//   //   return () => {
//   //     socketService.deactivate();
//   //   };
//   // }, []);
//   useEffect(() => {
//     const bootstrap = async () => {
//       try {
//         await auth.getChannel();
//         await defaultStore.dispatch(bootstrapUser());
//         await defaultStore.dispatch(getProfile());
//         await defaultStore.dispatch(bootstrapCalls());
//         await defaultStore.dispatch(bootstrapCallInvites());
//         await defaultStore.dispatch(bootstrapNavigation());
//         await defaultStore.dispatch(bootstrapOneSignal());
//         loaderService.hideLoader();
//         UserRepo.fetchUserData();
//       } catch (error) {
//         console.error("Error in bootstrap:", error);
//       }
//     };
//     const setupNotifications = () => {
//       OneSignal.initialize("861eca4f-c15f-429a-ae70-63a9b18e161f");

//       if (Platform.OS === "android" && Number(deviceAPiLevel) >= 33) {
//         request(PERMISSIONS.ANDROID.POST_NOTIFICATIONS);
//       }
//     };
//     const trackPlayer = new TrackPlayerService();
//     trackPlayer.setupPlayer();
//     bootstrap();
//     setupNotifications();
//     return () => {
//       loaderService.hideLoader();
//     };
//   }, []);

  

//   return (
//     <GestureHandlerRootView style={{ flex: 1, backgroundColor: "white" }}>
//       <SafeAreaView style={{ flex: 1 }}>
//         <PaperProvider>
//           <StackNavigator />
//           <Toaster />
//           {/* <Busy /> */}
//           <QueueDialog />
//         </PaperProvider>
//       </SafeAreaView>
//     </GestureHandlerRootView>
//   );
// };

// export default App;
// App.tsx or any component
import React, { useEffect } from 'react';
import { Button, View } from 'react-native'; 
import socketService from './service/socketService';

const App = () => {
  const clientId = 'user123';

useEffect(() => {
  console.log("📡 Attempting to connect...");
  socketService.connect(clientId);

  return () => {
    console.log("🛑 Disconnecting from socket...");
    socketService.disconnect();
  };
}, []);

  const sendMessage = () => {
    const message = {
      from: 'user123',
      to: 'user456',
      clientId: 'user456',
      message: 'Hello from React Native!',
    };

    socketService.sendMessage(message, (ackData) => {
      console.log('✅ Acknowledgement received:', ackData);
    });
  };

  return (
    <View style={{ marginTop: 50 }}>
      <Button title="Send Message" onPress={sendMessage} />
    </View>
  );
};

export default App;