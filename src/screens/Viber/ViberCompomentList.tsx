import React, { memo, useEffect, useRef, useState } from "react";
import { View, StyleSheet, TouchableOpacity, Animated } from "react-native";
import { AppColor } from "../../theme/AppColor";
import AppText from "../../components/UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { navigationRef } from "../../util/navigation";
import UserIcon from "../../components/Icons/User.icon";
import { appDispatch } from "../../store/app";
import Icon from "react-native-vector-icons/Ionicons";
import { setViberHeaderData } from "../../store/ViberList";
import ViberIcon from "../../components/Icons/ViberIcon";

const ViberCompoment = ({ data, isAlready, selected }: any) => {
  const [isPressed, setIsPressed] = useState(false);
  const getInitials = (name: string) => {
    const nameParts = name.split(" ");
    const firstNameInitial = nameParts[0]?.[0] || "";
    const lastNameInitial = nameParts[1]?.[0] || "";
    return `${firstNameInitial}${lastNameInitial}`.toUpperCase();
  };
  const formatMessageTime = (dateString: string) => {
    const messageDate = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // If today - show only time
    if (messageDate.toDateString() === today.toDateString()) {
      return messageDate.toLocaleString("en-US", {
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      });
    }
    // If yesterday - show "Yesterday"
    else if (messageDate.toDateString() === yesterday.toDateString()) {
      return `Yesterday`;
    }
    // If before yesterday - show date
    else {
      const month = String(messageDate.getMonth() + 1).padStart(2, "0");
      const day = String(messageDate.getDate()).padStart(2, "0");
      const year = messageDate.getFullYear();
      return `${day}/${month}/${year}`;
    }
  };

  // Animated value for border
  const borderColor = useRef(new Animated.Value(0)).current;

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
        ])
      ).start();
    }
  }, [isAlready, borderColor]);

  const borderAnimation = borderColor.interpolate({
    inputRange: [0, 1],
    outputRange: [AppColor.lightSilver, AppColor.primary],
  });

  const handleViberPress = () => {
    appDispatch(setViberHeaderData(data));
    //@ts-ignore
    navigationRef.current?.navigate("ViberDetails");
  };
  const handlePressIn = () => {
    setIsPressed(true);
  };

  const handlePressOut = () => {
    setIsPressed(false);
  };
  return (
    <TouchableOpacity
      onPress={handleViberPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.7}
    >
      <View style={[styles.row, isPressed && styles.pressedRow]}>
        {/* <Animated.View
          style={[
            styles.userThumbnail,
            {
              borderColor: borderAnimation,
              borderWidth: isAlready && selected === data?.profileIds ? 2 : 0,
            },
          ]}
        >
          {data?.userId?.trim() && !/\d/.test(data.userId) ? (
            <AppText style={styles.initialsText}>
              {getInitials(data.userId)}
            </AppText>
          ) : (
            <UserIcon size={30} />
          )}
          {data && data.username == "WEB CHAT" && (
            <Icon
              name="chatbubbles-outline"
              color={AppColor.primary}
              style={styles.bubbleIcon}
              size={20}
            />
          )}
        </Animated.View> */}

        <ViberIcon />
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
          <AppText style={styles.time}>
            {formatMessageTime(data?.messageTime)}
          </AppText>
          {data?.newMsgCount > 0 && data?.seen === false && (
            <AppText style={styles.round}>{data?.newMsgCount}</AppText>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default memo(ViberCompoment);

const styles = StyleSheet.create({
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 13,
    paddingBottom: 12,
    paddingHorizontal: 10,
    backgroundColor: AppColor.white,
    borderRadius: 10,
    alignItems: "center",
  },
  pressedRow: {
    backgroundColor: AppColor.Magnolia,
  },
  userThumbnail: {
    backgroundColor: AppColor.lightSilver,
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
    marginLeft: -5,
  },
  numberText: {
    color: AppColor.Charcoal,
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_REGULAR,
    lineHeight: 17,
    marginBottom: 5,
  },
  message_details: {
    flexDirection: "column",
    alignItems: "flex-end",
    maxWidth: 130,
    height: "100%",
  },
  messageText: {
    fontSize: 12,
    overflow: "hidden",
    fontFamily: AppFontFamily.INTER_REGULAR,
    color: AppColor.Charcoal,
  },
  time: {
    fontSize: 12,
    marginBottom: 2,
    color: AppColor.cadetGrey,
    lineHeight: 14,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  round: {
    backgroundColor: AppColor.primary,
    borderRadius: 26 / 2,
    color: AppColor.white,
    paddingHorizontal: 4,
    paddingVertical: 4,
    width: 20,
    height: 20,
    textAlign: "center",
    fontSize: 8,
    overflow: "hidden",
    marginTop: 3,
  },
  bubbleIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
});
