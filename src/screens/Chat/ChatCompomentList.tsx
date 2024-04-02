import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from "react-native";
import { AppColor } from "../../theme/AppColor";
import AppText from "../../components/UI/AppText";
import { StackNavigationProp, StackParamList } from "../types";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
const ChatCompoment = ({ data }: any) => {
  const navigation = useNavigation<StackNavigationProp<"Messages">>();
  const messageTime = new Date(data?.messageTime).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });

  return (
    <TouchableOpacity
      onPress={() => {
        navigation.navigate("ChatSupport", { data });
      }}
    >
      <View style={styles.row}>
        <ImageBackground
          source={require("../../../assets/icons/profile.png")}
          style={styles.userThumbanil}
          imageStyle={{ borderRadius: 100 }}
        >
          {data && data.username == "WEB CHAT" && (
            <Icon
              name="chatbubbles-outline"
              color={AppColor.primary}
              style={styles.bubbleIcon}
              size={20}
            />
          )}
        </ImageBackground>
        <View style={styles.messageBox}>
          {data?.userId ? (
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
          {data?.newMsgCount > 0 && data?.seen === false && (
            <AppText style={styles.round}>{data?.newMsgCount}</AppText>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ChatCompoment;
const styles = StyleSheet.create({
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#DFDFDF",
    alignItems: "center",
  },
  userThumbanil: {
    backgroundColor: AppColor.textSecondary,
    padding: 15,
    flex: 1,
    borderRadius: 70,
    height: 70,
    maxWidth: 70,
    width: 70,
    position: "relative",
  },
  messageBox: {
    flexDirection: "column",
    flex: 1,
    paddingHorizontal: 10,
  },

  numberText: {
    color: "black",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 7,
  },
  message_details: {
    flexDirection: "column",
    alignItems: "flex-end",
    maxWidth: 130,
    Width: 130,
  },
  messageText: {
    fontSize: 14,
    overflow: "hidden",
    color: "black",
  },
  time: {
    fontSize: 12,
    textTransform: "capitalize",
    marginBottom: 2,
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
  },
  bubbleIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
});
