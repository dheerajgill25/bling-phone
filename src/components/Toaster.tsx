// import React from "react";
// import { Snackbar } from "react-native-paper";
// import { useDispatch, useSelector } from "react-redux";
// import { State } from "../store/app";
// import { showToast } from "../store/toast";

// const Toaster = () => {
//   const { visible, message } = useSelector((state: State) => state.toast.toast);
//   const dispatch = useDispatch();
//   return (
//     <Snackbar
//       duration={3000}
//       visible={visible}
//       onDismiss={() => dispatch(showToast({ message: "", visible: false }))}
//       action={{
//         label: "Close",
//         onPress: () => {
//           dispatch(showToast({ message: "", visible: false }));
//         },
//       }}
//       theme={{ mode: "adaptive", roundness: 30 }}
//       wrapperStyle={{ top: 20 }}
//     >
//       {message}
//     </Snackbar>
//   );
// };

// export default Toaster; 
import React, { useEffect, useState } from "react";
import {
  Animated,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { State } from "../store/app";
import { showToast } from "../store/toast";
import { AppFontFamily } from "../theme/AppFontFamily"; 
import { navigationRef } from "../util/navigation";
import { Icon } from "react-native-paper";

const { width } = Dimensions.get("window");

const getInitials = (name: string = "") =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

const Toaster: React.FC = () => { 
  const dispatch = useDispatch();
  const {
    visible,
    message,
    appName = "Bling",
    avatar = "",
    senderName = "Support",
    unreadCount = 1,
    timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    data
  } = useSelector((state: State) => state.toast.toast); 
  const [anim] = useState(new Animated.Value(-100)); 
  console.log("data",data)
  useEffect(() => {
    if (visible) {
      Animated.timing(anim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        hide();
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      Animated.timing(anim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const hide = () => {
    dispatch(showToast({ message: "", visible: false }));
  };
  const handlePressToast = () => { 
    if(data?.dataType === "TEXT_MESSAGE" ){
      hide();
    navigationRef.navigate("ChatSupport"); }
  };
  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { transform: [{ translateY: anim }] }]}>
      <TouchableOpacity activeOpacity={1} onPress={handlePressToast}>
      <View style={styles.card}> 
        {/* <View style={styles.header}>
          <View style={styles.appInfo}>
            <View style={styles.appIcon}>
              <Text style={styles.appIconText}>{appName[0]}</Text>
            </View>
            <View>
              <Text style={styles.appName}>{appName}</Text>
              <Text style={styles.notificationTime}>{timestamp}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={hide}>
            <Text style={styles.closeText}><Icon size={12} source={"close"} color="#000" /></Text>
          </TouchableOpacity>
        </View>  */}
        <View style={styles.body}>
          <View style={styles.avatarContainer}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{getInitials(senderName)}</Text>
              </View>
            )}
            {unreadCount > 1 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </View>

          <View style={styles.messageContent}>
            <Text style={styles.senderName}>{senderName}</Text>
            <Text numberOfLines={2} style={styles.messageText}>
              {message}
            </Text>
            {unreadCount > 1 && (
              <Text style={styles.moreMessages}>
                +{unreadCount - 1} more message{unreadCount > 2 ? "s" : ""}
              </Text>
            )}
          </View>
        </View>
      </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Styles stay unchanged
const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: "center",
  },
  card: {
    width: width,
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    overflow: "hidden",
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 32,
  },
  statusBar: {
    backgroundColor: "#4b5563",
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  time: {
    color: "white",
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  statusBadge: {
    backgroundColor: "#6b7280",
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  statusBadgeText: {
    color: "white",
    fontSize: 10,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
  },
  statusRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    marginLeft: 6,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  header: {
    backgroundColor: "#f8fafc",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  appInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  appIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: "#8b5cf6",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: AppFontFamily.INTER_BOLD,
  },
  appIconText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  appName: {
    fontSize: 12,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
    color: "#374151",
  },
  notificationTime: {
    fontSize: 10,
    color: "#6b7280",
    marginTop: 2,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  closeButton: {
    padding: 4,
    borderRadius: 4,
  },
  closeText: {
    color: "#9ca3af",
    fontSize: 12,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  body: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
  },
  avatarContainer: {
    position: "relative",
    flexShrink: 0,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#8b5cf6",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "white",
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
  },
  unreadBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#ef4444",
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#fff",
    borderWidth: 2,
  },
  unreadBadgeText: {
    color: "white",
    fontSize: 10,
    fontFamily: AppFontFamily.INTER_BOLD,
  },
  messageContent: {
    flex: 1,
    minWidth: 0,
  },
  senderName: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
    color: "#1f2937",
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 20,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  moreMessages: {
    fontSize: 12,
    color: "#8b5cf6",
    fontFamily: AppFontFamily.INTER_MEDIUM,
    marginTop: 4,
  },
});

export default Toaster;
