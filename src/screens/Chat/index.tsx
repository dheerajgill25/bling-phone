// import React, { useEffect, useState, useRef, useMemo } from "react";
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
// import { socket } from "../../service/socketService";

// const Chat = () => {
//   const user = useSelector((state: State) => state.user);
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

//   useEffect(()=>{
//     socket.on("connect", () => {
//       console.log("socket", socket ); // x8WIv7-mJelg7on_ALbx
//     });
//   })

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
//       auth.getChat(String(user?.userId), setIsLoading);
//     }
//   }, [isFocus, user]);
//   useEffect(() => {
//     OneSignal.Notifications.addEventListener(
//       "foregroundWillDisplay",
//       async (notificationReceivedEvent: NotificationWillDisplayEvent) => {
//         const notification = notificationReceivedEvent.getNotification() as any;

//         appDispatch(showToast({ message: notification.body, visible: true }));
//         if (notification?.additionalData?.name === "TEXT_MESSAGE") {
//           auth.getChat(String(user?.userId), setIsLoading);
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

//   const onRefresh = () => {
//     if (user?.status === "fulfilled") {
//       setRefreshing(true);
//       auth.getChat(String(user?.userId), setIsLoading);
//       setTimeout(() => {
//         setRefreshing(false);
//       }, 2000);
//     }
//   };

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
import React, { useEffect, useState, useRef, useMemo } from "react"
import ChatCompoment from "./ChatCompomentList"
import { FlatList, RefreshControl, SafeAreaView, StyleSheet, TouchableOpacity, View } from "react-native"
import { useSelector } from "react-redux"
import { auth } from "../../util/auth"
import { appDispatch, type State } from "../../store/app"
import { useIsFocused, useRoute } from "@react-navigation/native"
import Icon from "react-native-vector-icons/Ionicons"
import AppText from "../../components/UI/AppText"
import { AppFontFamily } from "../../theme/AppFontFamily"
import { ActivityIndicator } from "react-native-paper"
import { AppColor } from "../../theme/AppColor"
import NewChatModal from "./NewChatModal"
import { showToast } from "../../store/toast"
import { setMessageModal } from "../../store/appUser"
import AppTextInput from "../../components/UI/AppTextInput"
import { setHeaderData } from "../../store/ChatList"
import { type NotificationWillDisplayEvent, OneSignal } from "react-native-onesignal"
import { socketService } from "../../service/socketService" 

const Chat = () => {
  const user = useSelector((state: State) => state.user)
  const userData = useSelector((state: State) => state.appUser.userData)
  const chatList = useSelector((state: State) => state?.chatListSlice?.chatListSlice)
  const messageModal = useSelector((state: State) => state?.appUser.messageModal)
  const isFocus = useIsFocused()
  const flatListRef = useRef<FlatList>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [refreshing, setRefreshing] = useState(false)
  const [isAlready, setIsAlready] = useState(false)
  const [selectedNumber, setSelectedNumber] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [previousRoute, setPreviousRoute] = useState<string | null>(null)
  const [connectionStatus, setConnectionStatus] = useState({ connected: false })

  const currentRoute = useRoute()

  // Initialize WebSocket connection
  useEffect(() => {
    if (user?.userId && userData?.clientId) {
      socketService.connect(user.userId, userData.clientId, userData.phoneNumber || "")

      // Update connection status periodically
      const interval = setInterval(() => {
        setConnectionStatus(socketService.getConnectionStatus())
      }, 3000)

      return () => {
        clearInterval(interval)
      }
    }
  }, [user?.userId, userData])

  useEffect(() => {
    if (!isFocus && currentRoute) {
      setPreviousRoute(currentRoute.name)
    }
  }, [isFocus, currentRoute])
// console.log("user",user)
  useEffect(() => {
    if (user?.status === "fulfilled" && isFocus && previousRoute !== "ChatDetails") {
      setSearchQuery("")
      setIsLoading(true)

      // Use the correct API endpoint for getting chat list 
      const endpoint = `https://apitest.blingcall.org/application/social/fb/list/chats/v2?chatType=TEXT_MESSAGE&clientId=${user?.userId}`

      fetch(endpoint)
        .then((response) => response.json())
        .then((data) => {
          // Process chat list data
          // console.log("response.json()",data); 
          if (data && data.data && data.data[user?.userId]) {
            const chatData = data.data[user?.userId].chats || []
            // Update chat list in store
            // This would depend on your store structure
          }
          setIsLoading(false)
        })
        .catch((error) => {
          console.log("Error fetching chat list:", error)
          setIsLoading(false)
        })
    }
  }, [isFocus, user])

  useEffect(() => {
    OneSignal.Notifications.addEventListener(
      "foregroundWillDisplay",
      async (notificationReceivedEvent: NotificationWillDisplayEvent) => {
        const notification = notificationReceivedEvent.getNotification() as any

        appDispatch(showToast({ message: notification.body, visible: true }))
        if (notification?.additionalData?.name === "TEXT_MESSAGE") {
          if (socketService.isSocketConnected()) {
            socketService.requestChatList()
          } else {
            // auth.getChat(String(user?.userId), setIsLoading)
          }
          setIsLoading(false)
        }
      },
    )
  }, [])

  useEffect(() => {
    if (messageModal?.show) {
      setShowModal(true)
    } else {
      setShowModal(false)
    }
  }, [messageModal])

  const filteredChatList = useMemo(() => {
    if (searchQuery.length > 2) {
      return chatList?.filter(
        (chat: any) =>
          chat?.profileIds?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
          chat?.messageId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          chat?.userId?.toLowerCase()?.includes(searchQuery.toLowerCase()),
      )
    }
    return chatList
  }, [searchQuery, chatList])

  useEffect(() => {
    if (selectedNumber && filteredChatList?.length > 0) {
      const findIndex = filteredChatList?.findIndex((ele: any) => ele?.profileIds === selectedNumber)
      const timeout = setTimeout(() => {
        scrollToChat(findIndex)
        appDispatch(
          showToast({
            message: "You have already ongoing convertions",
            visible: true,
          }),
        )
        if (findIndex > 0) setIsAlready(true)
      }, 300)
      return () => {
        clearTimeout(timeout)
        setIsAlready(false)
        appDispatch(
          showToast({
            message: "",
            visible: false,
          }),
        )
        setSelectedNumber("")
        appDispatch(setHeaderData(null))
      }
    }
  }, [selectedNumber])

  const scrollToChat = (index: number) => {
    if (flatListRef.current && index) {
      flatListRef.current.scrollToIndex({ index, animated: true })
    }
  }

  const onChangeSearch = (query: string) => {
    setSearchQuery(query)
  }

  const onRefresh = () => {
    if (user?.status === "fulfilled") {
      setRefreshing(true)

      // Request chat list via WebSocket if connected
      if (socketService.isSocketConnected()) {
        socketService.requestChatList()
        setTimeout(() => {
          setRefreshing(false)
        }, 1000)
      } else {
        // Fall back to HTTP API
        // auth.getChat(String(user?.userId), setIsLoading)
        setTimeout(() => {
          setRefreshing(false)
        }, 2000)
      }
    }
  }

  if (isLoading && !refreshing) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <AppText style={{ color: AppColor.textPrimary }}>Loading</AppText>
      </View>
    )
  }
  // console.log("filteredChatList",filteredChatList);
  return (
    <SafeAreaView style={styles.container}>
      {connectionStatus.connected && (
        <View style={styles.connectionStatus}>
          <View style={[styles.connectionIndicator, { backgroundColor: "#10B981" }]} />
          <AppText style={styles.connectionText}>Connected to chat server</AppText>
        </View>
      )}
      <View style={styles.buttonHeadingBox}>
        <AppText style={styles.heading}>Messages</AppText>
        <TouchableOpacity onPress={() => setShowModal(true)} style={styles.buttonCall}>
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
        renderItem={({ item }) => {console.log(item) ;
          return <ChatCompoment data={item} isAlready={isAlready} selected={selectedNumber} />;}}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}
        ListEmptyComponent={
          <View style={styles.noResult}>
            <AppText style={styles.noResultText}>No Results</AppText>
            <AppText style={styles.noResultTextDescription}>There were no results found.</AppText>
          </View>
        }
      />
      {showModal && (
        <NewChatModal
          visible={showModal}
          onClose={(number) => {
            appDispatch(setMessageModal({ show: false, customerNo: "" }))
            setShowModal(false)
            if (number) {
              setSelectedNumber(number)
            }
          }}
          cQuery={messageModal?.customerNo}
        />
      )}
    </SafeAreaView>
  )
}

export default Chat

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
  connectionStatus: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 4,
  },
  connectionIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 8,
  },
  connectionText: {
    fontSize: 12,
    color: "#065F46",
  },
})
