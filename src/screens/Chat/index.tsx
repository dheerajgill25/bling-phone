// import React, { useEffect, useState, useRef, useMemo, useCallback } from "react";
// import ChatCompoment from "./ChatCompomentList";
// import {
//   FlatList,
//   RefreshControl,
//   SafeAreaView,
//   StyleSheet,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { useSelector } from "react-redux";
// import { auth } from "../../util/auth";
// import { appDispatch, State } from "../../store/app";
// import { useIsFocused, useRoute } from "@react-navigation/native";
// import Icon from "react-native-vector-icons/Ionicons";
// import AppText from "../../components/UI/AppText";
// import { AppFontFamily } from "../../theme/AppFontFamily";
// import { ActivityIndicator } from "react-native-paper";
// import { AppColor } from "../../theme/AppColor";
// import NewChatModal from "./NewChatModal";
// import { showToast } from "../../store/toast";
// import { setMessageModal } from "../../store/appUser";
// import AppTextInput from "../../components/UI/AppTextInput";
// import { setHeaderData } from "../../store/ChatList";
// import {
//   NotificationWillDisplayEvent,
//   OneSignal,
// } from "react-native-onesignal";
// import socketService from "../../service/socketService";

// const Chat = () => {
//   const user = useSelector((state: State) => state.user);
//   const userData = useSelector((state: State) => state.appUser.userData)
//   const chatList = useSelector(
//     (state: State) => state?.chatListSlice?.chatListSlice
//   );
//   const messageModal = useSelector(
//     (state: State) => state?.appUser.messageModal
//   );
//   const isFocus = useIsFocused();
//   const flatListRef = useRef<FlatList>(null);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [refreshing, setRefreshing] = useState(false);
//   const [isAlready, setIsAlready] = useState(false);
//   const [selectedNumber, setSelectedNumber] = useState("");
//   const [showModal, setShowModal] = useState(false);
//   const [isLoading, setIsLoading] = useState<boolean>(false);
//   const [previousRoute, setPreviousRoute] = useState<string | null>(null);

//   const currentRoute = useRoute();

//   // useEffect(() => { 
//   //  if(user?.userId && userData?.clientId){
//   //   socketService.connect(user?.userId, userData.clientId, userData.phoneNumber || "")
//   //   .then(() => {
//   //     console.log("✅ WebSocket Connected");
//   //     socketService.requestChatList(userData.clientId, setIsLoading);
//   //   } 
//   // )
//   //   .catch(err => console.error("Connection failed", err));
//   //  } 
//   //   // return () => {
//   //   //   socketService.disconnect(); // Cleanup on unmount
//   //   // };
//   // }, [user?.userId,userData]);

//   useEffect(() => {
//     if (!isFocus && currentRoute) {
//       setPreviousRoute(currentRoute.name);
//     }
//   }, [isFocus, currentRoute]); 

//   useEffect(() => {
//     if (
//       user?.status === "fulfilled" &&
//       isFocus &&
//       previousRoute !== "ChatDetails"
//     ) {
//       setSearchQuery("");
//       setIsLoading(true);
//       // auth.getChat(String(user?.userId), setIsLoading);
//       // Try WebSocket first
//       if (socketService.isSocketConnected()) {  
//         console.log(" isSocketConnected" ,socketService.isSocketConnected())
//         socketService.requestChatList(userData.clientId,setIsLoading);
//         setIsLoading(false);
//       }  
     
//     }
//   }, [isFocus, user,socketService.isSocketConnected()]);

 
 
//   useEffect(() => {
//     OneSignal.Notifications.addEventListener(
//       "foregroundWillDisplay",
//       async (notificationReceivedEvent: NotificationWillDisplayEvent) => {
//         const notification = notificationReceivedEvent.getNotification() as any;

//         appDispatch(showToast({ message: notification.body, visible: true }));
//         if (notification?.additionalData?.name === "TEXT_MESSAGE") {
//           if (socketService.isSocketConnected()) {
//             socketService.requestChatList(userData.clientId,setIsLoading)
//           } else {
//             // auth.getChat(String(user?.userId), setIsLoading)
//           }
//           setIsLoading(false);
//         }
//       }
//     );
//   }, []);

//   useEffect(() => {
//     if (messageModal?.show) {
//       setShowModal(true);
//     } else {
//       setShowModal(false);
//     }
//   }, [messageModal]);

//   const filteredChatList = useMemo(() => {
//     if (searchQuery.length > 2) {
//       return chatList?.filter(
//         (chat: any) =>
//           chat?.profileIds
//             ?.toLowerCase()
//             ?.includes(searchQuery.toLowerCase()) ||
//           chat?.messageId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           chat?.userId?.toLowerCase()?.includes(searchQuery.toLowerCase())
//       );
//     }
//     return chatList;
//   }, [searchQuery, chatList]);

//   useEffect(() => {
//     if (selectedNumber && filteredChatList?.length > 0) {
//       const findIndex = filteredChatList?.findIndex(
//         (ele: any) => ele?.profileIds === selectedNumber
//       );
//       const timeout = setTimeout(() => {
//         scrollToChat(findIndex);
//         appDispatch(
//           showToast({
//             message: "You have already ongoing convertions",
//             visible: true,
//           })
//         );
//         if (findIndex > 0) setIsAlready(true);
//       }, 300);
//       return () => {
//         clearTimeout(timeout);
//         setIsAlready(false);
//         appDispatch(
//           showToast({
//             message: "",
//             visible: false,
//           })
//         );
//         setSelectedNumber("");
//         appDispatch(setHeaderData(null));
//       };
//     }
//   }, [selectedNumber]);

//   const scrollToChat = (index: number) => {
//     if (flatListRef.current && index) {
//       flatListRef.current.scrollToIndex({ index, animated: true });
//     }
//   };

//   const onChangeSearch = (query: string) => {
//     setSearchQuery(query);
//   };

//   const onRefresh = useCallback(() => {
//     if (user?.status === "fulfilled") {
//       setRefreshing(true);
//       if (socketService.isSocketConnected()) {
//         socketService.requestChatList(userData.clientId,setIsLoading);
//         setTimeout(() => setRefreshing(false), 1000);
//       } else {
//         // Fallback to HTTP
//         // auth.getChat(String(user?.userId), setIsLoading)
//         setTimeout(() => setRefreshing(false), 2000);
//       }
//     }
//   }, [user]);

//   if (isLoading && !refreshing) {
//     return (
//       <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
//         <ActivityIndicator />
//         <AppText style={{ color: AppColor.textPrimary }}>Loading</AppText>
//       </View>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.buttonHeadingBox}>
//         <AppText style={styles.heading}>Messages</AppText>
//         <TouchableOpacity
//           onPress={() => setShowModal(true)}
//           style={styles.buttonCall}
//         >
//           <Icon name="chatbox-outline" size={20} color="white" />
//           <AppText style={styles.buttonText}>Send A New Message</AppText>
//         </TouchableOpacity>
//         <AppTextInput
//           placeholder={"Search"}
//           onChangeText={onChangeSearch}
//           value={searchQuery}
//           inputStyle={styles.textInput}
//           placeholderTextColor={"#000"}
//           label=""
//           containerStyle={{ marginBottom: 10 }}
//         />
//       </View>
//       <FlatList
//         ref={flatListRef}
//         data={filteredChatList || []}
//         renderItem={({ item }) => (
//           <ChatCompoment
//             data={item}
//             isAlready={isAlready}
//             selected={selectedNumber}
//           />
//         )}
//         keyExtractor={(item) => item.id.toString()}
//         refreshControl={
//           <RefreshControl onRefresh={onRefresh} refreshing={refreshing} />
//         }
//         ListEmptyComponent={
//           <View style={styles.noResult}>
//             <AppText style={styles.noResultText}>No Results</AppText>
//             <AppText style={styles.noResultTextDescription}>
//               There were no results found.
//             </AppText>
//           </View>
//         }
//       />
//       {showModal && (
//         <NewChatModal
//           visible={showModal}
//           onClose={(number) => {
//             appDispatch(setMessageModal({ show: false, customerNo: "" }));
//             setShowModal(false);
//             if (number) {
//               setSelectedNumber(number);
//             }
//           }}
//           cQuery={messageModal?.customerNo}
//         />
//       )}
//     </SafeAreaView>
//   );
// };

// export default Chat;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff", position: "relative" },
//   heading: {
//     color: "#101828",
//     fontSize: 24,
//     lineHeight: 32,
//     fontFamily: AppFontFamily.INTER_SEMI_BOLD,
//   },
//   buttonHeadingBox: {
//     paddingHorizontal: 16,
//     flexDirection: "column",
//     gap: 18,
//     marginTop: 18,
//   },
//   buttonCall: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: AppColor.primary,
//     borderRadius: 8,
//     paddingVertical: 10,
//   },
//   buttonText: { color: AppColor.white },
//   textInput: { color: "#000000" },
//   noResult: {
//     flex: 1,
//     flexDirection: "column",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 5,
//   },
//   noResultText: { fontSize: 16, color: "#344054" },
//   noResultTextDescription: { fontSize: 13, color: "#344054" },
// });
//  // socketService.onConnect(() => {
//       //   console.log("📡 onConnect: Requesting chat list");
//       //   socketService.requestChatList(userData.clientId, setIsLoading);
//       // });
import React, { useEffect, useState, useRef, useMemo } from "react";
import ChatCompoment from "./ChatCompomentList";
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import { auth } from "../../util/auth";
import { appDispatch, State } from "../../store/app";
import { useIsFocused, useRoute } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import AppText from "../../components/UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { ActivityIndicator } from "react-native-paper";
import { AppColor } from "../../theme/AppColor";
import NewChatModal from "./NewChatModal";
import { showToast } from "../../store/toast";
import { setMessageModal } from "../../store/appUser";
import AppTextInput from "../../components/UI/AppTextInput";
import { setHeaderData } from "../../store/ChatList";
import {
  NotificationWillDisplayEvent,
  OneSignal,
} from "react-native-onesignal";

const Chat = () => {
  const user = useSelector((state: State) => state.user);
  const chatList = useSelector(
    (state: State) => state?.chatListSlice?.chatListSlice
  );
  const messageModal = useSelector(
    (state: State) => state?.appUser.messageModal
  );
  const isFocus = useIsFocused();
  const flatListRef = useRef<FlatList>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [isAlready, setIsAlready] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [previousRoute, setPreviousRoute] = useState<string | null>(null);

  const currentRoute = useRoute();
  useEffect(() => {
    if (!isFocus && currentRoute) {
      setPreviousRoute(currentRoute.name);
    }
  }, [isFocus, currentRoute]);

  useEffect(() => {
    if (
      user?.status === "fulfilled" &&
      isFocus &&
      previousRoute !== "ChatDetails"
    ) {
      setSearchQuery("");
      setIsLoading(true);
      // auth.getChat(String(user?.userId), setIsLoading);
    }
  }, [isFocus, user]);
  useEffect(() => {
    OneSignal.Notifications.addEventListener(
      "foregroundWillDisplay",
      async (notificationReceivedEvent: NotificationWillDisplayEvent) => {
        const notification = notificationReceivedEvent.getNotification() as any;

        appDispatch(showToast({ message: notification.body, visible: true }));
        if (notification?.additionalData?.name === "TEXT_MESSAGE") {
          // auth.getChat(String(user?.userId), setIsLoading);
          setIsLoading(false);
        }
      }
    );
  }, []);
  useEffect(() => {
    if (messageModal?.show) {
      setShowModal(true);
    } else {
      setShowModal(false);
    }
  }, [messageModal]);

  const filteredChatList = useMemo(() => {
    if (searchQuery.length > 2) {
      return chatList?.filter(
        (chat: any) =>
          chat?.profileIds
            ?.toLowerCase()
            ?.includes(searchQuery.toLowerCase()) ||
          chat?.messageId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          chat?.userId?.toLowerCase()?.includes(searchQuery.toLowerCase())
      );
    }
    return chatList;
  }, [searchQuery, chatList]);

  useEffect(() => {
    if (selectedNumber && filteredChatList?.length > 0) {
      const findIndex = filteredChatList?.findIndex(
        (ele: any) => ele?.profileIds === selectedNumber
      );
      const timeout = setTimeout(() => {
        scrollToChat(findIndex);
        appDispatch(
          showToast({
            message: "You have already ongoing convertions",
            visible: true,
          })
        );
        if (findIndex > 0) setIsAlready(true);
      }, 300);
      return () => {
        clearTimeout(timeout);
        setIsAlready(false);
        appDispatch(
          showToast({
            message: "",
            visible: false,
          })
        );
        setSelectedNumber("");
        appDispatch(setHeaderData(null));
      };
    }
  }, [selectedNumber]);

  const scrollToChat = (index: number) => {
    if (flatListRef.current && index) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
  };

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
  };

  const onRefresh = () => {
    if (user?.status === "fulfilled") {
      setRefreshing(true);
      auth.getChat(String(user?.userId), setIsLoading);
      setTimeout(() => {
        setRefreshing(false);
      }, 2000);
    }
  };

  if (isLoading && !refreshing) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <AppText style={{ color: AppColor.textPrimary }}>Loading</AppText>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.buttonHeadingBox}>
        <AppText style={styles.heading}>Messages</AppText>
        <TouchableOpacity
          onPress={() => setShowModal(true)}
          style={styles.buttonCall}
        >
          <Icon name="chatbox-outline" size={20} color="white" />
          <AppText style={styles.buttonText}>Send A New Message</AppText>
        </TouchableOpacity>
        <AppTextInput
          placeholder={"Search"}
          onChangeText={onChangeSearch}
          value={searchQuery}
          inputStyle={styles.textInput}
          placeholderTextColor={"#000"}
          label=""
          containerStyle={{ marginBottom: 10 }}
        />
      </View>
      <FlatList
        ref={flatListRef}
        data={filteredChatList || []}
        renderItem={({ item }) => (
          <ChatCompoment
            data={item}
            isAlready={isAlready}
            selected={selectedNumber}
          />
        )}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl onRefresh={onRefresh} refreshing={refreshing} />
        }
        ListEmptyComponent={
          <View style={styles.noResult}>
            <AppText style={styles.noResultText}>No Results</AppText>
            <AppText style={styles.noResultTextDescription}>
              There were no results found.
            </AppText>
          </View>
        }
      />
      {showModal && (
        <NewChatModal
          visible={showModal}
          onClose={(number) => {
            appDispatch(setMessageModal({ show: false, customerNo: "" }));
            setShowModal(false);
            if (number) {
              setSelectedNumber(number);
            }
          }}
          cQuery={messageModal?.customerNo}
        />
      )}
    </SafeAreaView>
  );
};

export default Chat;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", position: "relative" },
  heading: {
    color: "#101828",
    fontSize: 24,
    lineHeight: 32,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
  },
  buttonHeadingBox: {
    paddingHorizontal: 16,
    flexDirection: "column",
    gap: 18,
    marginTop: 18,
  },
  buttonCall: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColor.primary,
    borderRadius: 8,
    paddingVertical: 10,
  },
  buttonText: { color: AppColor.white },
  textInput: { color: "#000000" },
  noResult: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  noResultText: { fontSize: 16, color: "#344054" },
  noResultTextDescription: { fontSize: 13, color: "#344054" },
});