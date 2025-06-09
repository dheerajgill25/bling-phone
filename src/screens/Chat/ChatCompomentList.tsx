// import React, { useEffect, useRef } from "react";
// import { View, StyleSheet, TouchableOpacity, Animated } from "react-native";
// import { AppColor } from "../../theme/AppColor";
// import AppText from "../../components/UI/AppText";
// import { AppFontFamily } from "../../theme/AppFontFamily";
// import { navigationRef } from "../../util/navigation";
// import UserIcon from "../../components/Icons/User.icon";
// import { appDispatch } from "../../store/app";
// import { setHeaderData } from "../../store/ChatList";
// import Icon from "react-native-vector-icons/Ionicons";

// const ChatCompoment = ({ data, isAlready, selected }: any) => {
//   const getInitials = (name: string) => {
//     const nameParts = name.split(" ");
//     const firstNameInitial = nameParts[0]?.[0] || "";
//     const lastNameInitial = nameParts[1]?.[0] || "";
//     return `${firstNameInitial}${lastNameInitial}`.toUpperCase();
//   };

//   const messageTime = new Date(data?.messageTime).toLocaleString("en-US", {
//     day: "numeric",
//     month: "short",
//     hour: "numeric",
//     minute: "numeric",
//     hour12: true,
//   });

//   // Animated value for border
//   const borderColor = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     if (isAlready) {
//       Animated.loop(
//         Animated.sequence([
//           Animated.timing(borderColor, {
//             toValue: 1,
//             duration: 500,
//             useNativeDriver: false,
//           }),
//           Animated.timing(borderColor, {
//             toValue: 0,
//             duration: 500,
//             useNativeDriver: false,
//           }),
//         ])
//       ).start();
//     }
//   }, [isAlready, borderColor]);

//   const borderAnimation = borderColor.interpolate({
//     inputRange: [0, 1],
//     outputRange: ["#D7D7D7", AppColor.primary],
//   });

//   return (
//     <TouchableOpacity
//       onPress={() => {
//         appDispatch(setHeaderData(data));
//         navigationRef.current?.navigate("ChatDetails");
//       }}
//     >
//       <View style={styles.row}>
//         <Animated.View
//           style={[
//             styles.userThumbnail,
//             {
//               borderColor: borderAnimation,
//               borderWidth: isAlready && selected === data?.profileIds ? 2 : 0,
//             },
//           ]}
//         >
//           {data?.userId?.trim() && !/\d/.test(data.userId) ? (
//             <AppText style={styles.initialsText}>
//               {getInitials(data.userId)}
//             </AppText>
//           ) : (
//             <UserIcon size={30} />
//           )}
//           {data && data.username == "WEB CHAT" && (
//             <Icon
//               name="chatbubbles-outline"
//               color={AppColor.primary}
//               style={styles.bubbleIcon}
//               size={20}
//             />
//           )}
//         </Animated.View>
//         <View style={styles.messageBox}>
//           {data?.userId?.trim() ? (
//             <AppText style={styles.numberText}>{data?.userId}</AppText>
//           ) : data?.profileIds ? (
//             <AppText style={styles.numberText}>{data?.profileIds}</AppText>
//           ) : (
//             <AppText style={styles.numberText}>~ unsaved contact ~</AppText>
//           )}

//           <AppText style={styles.messageText} numberOfLines={1}>
//             {data?.status == "outgoing" ? "You:" : ""} {data?.messageId}
//           </AppText>
//         </View>
//         <View style={styles.message_details}>
//           <AppText style={styles.time}>{messageTime}</AppText>
//           {data?.newMsgCount > 0 && data?.seen === false && (
//             <AppText style={styles.round}>{data?.newMsgCount}</AppText>
//           )}
//         </View>
//       </View>
//     </TouchableOpacity>
//   );
// };

// export default ChatCompoment;

// const styles = StyleSheet.create({
//   row: {
//     display: "flex",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     padding: 15,
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderTopColor: "#DFDFDF",
//     alignItems: "flex-start",
//   },
//   userThumbnail: {
//     backgroundColor: "#D7D7D7",
//     justifyContent: "center",
//     alignItems: "center",
//     flex: 1,
//     borderRadius: 40,
//     height: 40,
//     maxWidth: 40,
//     width: 40,
//     position: "relative",
//   },
//   initialsText: {
//     fontSize: 12,
//     color: AppColor.primary,
//     fontFamily: AppFontFamily.INTER_MEDIUM,
//   },
//   messageBox: {
//     flexDirection: "column",
//     flex: 1,
//     paddingHorizontal: 10,
//   },
//   numberText: {
//     color: "#101828",
//     fontSize: 18,
//     fontFamily: AppFontFamily.INTER_SEMI_BOLD,
//     marginBottom: 5,
//   },
//   message_details: {
//     flexDirection: "column",
//     alignItems: "flex-end",
//     maxWidth: 130,
//   },
//   messageText: {
//     fontSize: 14,
//     overflow: "hidden",
//     color: "#475467",
//   },
//   time: {
//     fontSize: 12,
//     marginBottom: 2,
//     color: "#475467",
//   },
//   round: {
//     backgroundColor: AppColor.primary,
//     borderRadius: 26 / 2,
//     color: "white",
//     paddingHorizontal: 5,
//     paddingVertical: 5,
//     width: 26,
//     height: 26,
//     textAlign: "center",
//     fontSize: 10,
//     overflow: "hidden",
//     marginTop: 5,
//   },
//   bubbleIcon: {
//     position: "absolute",
//     bottom: 0,
//     right: 0,
//   },
// });  
import React, { useEffect, useRef } from "react"
import { View, StyleSheet, TouchableOpacity, Animated } from "react-native"
import { AppColor } from "../../theme/AppColor"
import AppText from "../../components/UI/AppText"
import { AppFontFamily } from "../../theme/AppFontFamily"
import { navigationRef } from "../../util/navigation"
import UserIcon from "../../components/Icons/User.icon"
import { appDispatch } from "../../store/app"
import { setHeaderData } from "../../store/ChatList"
import Icon from "react-native-vector-icons/Ionicons"
import { socketService } from "../../service/socketService"

const ChatCompoment = ({ data, isAlready, selected }: any) => {
  const getInitials = (name: string) => {
    const nameParts = name.split(" ")
    const firstNameInitial = nameParts[0]?.[0] || ""
    const lastNameInitial = nameParts[1]?.[0] || ""
    return `${firstNameInitial}${lastNameInitial}`.toUpperCase()
  }

  const messageTime = new Date(data?.messageTime).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  })

  // Animated value for border
  const borderColor = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (isAlready) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(borderColor, {
            toValue: 1,
            duration: 500,
            useNativeDriver: false,
          }),
          Animated.timing(borderColor, {
            toValue: 0,
            duration: 500,
            useNativeDriver: false,
          }),
        ]),
      ).start()
    }
  }, [isAlready, borderColor])

  const borderAnimation = borderColor.interpolate({
    inputRange: [0, 1],
    outputRange: ["#D7D7D7", AppColor.primary],
  })
console.log("data",data)
  const handleChatPress = () => {
    appDispatch(setHeaderData(data))
    //@ts-ignore
    navigationRef.current?.navigate("ChatDetails")

    // Mark messages as seen via WebSocket if connected
    if (socketService.isSocketConnected() && data?.id) {
      socketService.markMessagesAsSeen(data.id)
    }
  }

  return (
    <TouchableOpacity onPress={handleChatPress}>
      <View style={styles.row}>
        <Animated.View
          style={[
            styles.userThumbnail,
            {
              borderColor: borderAnimation,
              borderWidth: isAlready && selected === data?.profileIds ? 2 : 0,
            },
          ]}
        >
          {data?.userId?.trim() && !/\d/.test(data.userId) ? (
            <AppText style={styles.initialsText}>{getInitials(data.userId)}</AppText>
          ) : (
            <UserIcon size={30} />
          )}
          {data && data.username == "WEB CHAT" && (
            <Icon name="chatbubbles-outline" color={AppColor.primary} style={styles.bubbleIcon} size={20} />
          )}
        </Animated.View>
        <View style={styles.messageBox}>
          {data?.userId?.trim() ? (
            <AppText style={styles.numberText}>{data?.userId}</AppText>
          ) : data?.profileIds ? (
            <AppText style={styles.numberText}>{data?.profileIds}</AppText>
          ) : (
            <AppText style={styles.numberText}>~ unsaved contact ~</AppText>
          )}

          <AppText style={styles.messageText} numberOfLines={1}>
            {data?.status == "outgoing" ? "You:" : ""} {data?.messageId}
          </AppText>
        </View>
        <View style={styles.message_details}>
          <AppText style={styles.time}>{messageTime}</AppText>
          {data?.newMsgCount > 0 && data?.seen === false && <AppText style={styles.round}>{data?.newMsgCount}</AppText>}
          {/* Connection status indicator */}
          {/* {socketService.isSocketConnected() && (
            <View style={styles.connectionIndicator}>
              <View style={styles.connectedDot} />
            </View>
          )} */}
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default ChatCompoment

const styles = StyleSheet.create({
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#DFDFDF",
    alignItems: "flex-start",
  },
  userThumbnail: {
    backgroundColor: "#D7D7D7",
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
    borderRadius: 40,
    height: 40,
    maxWidth: 40,
    width: 40,
    position: "relative",
  },
  initialsText: {
    fontSize: 12,
    color: AppColor.primary,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  messageBox: {
    flexDirection: "column",
    flex: 1,
    paddingHorizontal: 10,
  },
  numberText: {
    color: "#101828",
    fontSize: 18,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
    marginBottom: 5,
  },
  message_details: {
    flexDirection: "column",
    alignItems: "flex-end",
    maxWidth: 130,
  },
  messageText: {
    fontSize: 14,
    overflow: "hidden",
    color: "#475467",
  },
  time: {
    fontSize: 12,
    marginBottom: 2,
    color: "#475467",
  },
  round: {
    backgroundColor: AppColor.primary,
    borderRadius: 26 / 2,
    color: "white",
    paddingHorizontal: 5,
    paddingVertical: 5,
    width: 26,
    height: 26,
    textAlign: "center",
    fontSize: 10,
    overflow: "hidden",
    marginTop: 5,
  },
  bubbleIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
  connectionIndicator: {
    marginTop: 2,
    alignItems: "flex-end",
  },
  connectedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
  },
})
