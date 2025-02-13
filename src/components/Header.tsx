import React, { memo } from "react";
import {
  Image,
  StyleSheet,
  View,
  TouchableOpacity,
  ImageBackground,
} from "react-native";
import { AppColor } from "../theme/AppColor";
import AppText from "./UI/AppText";
import { RecipientType } from "../store/voice/call";
import { useDispatch } from "react-redux";
import { Dispatch } from "../store/app";
import { getAccessToken } from "../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../store/voice/call/outgoingCall";
import Icon from "react-native-vector-icons/Ionicons";
import { navigationRef } from "../util/navigation";
import { AppFontFamily } from "../theme/AppFontFamily";
import UserIcon from "./Icons/User.icon";
const ChatHeader = () => {
  const [isDisabled, setIsDisabled] = React.useState(false);
  const dispatch = useDispatch<Dispatch>();
  //@ts-ignore
  const data: any = navigationRef.getCurrentRoute()?.params?.data;
  const user = require("../../assets/icons/profile.png");
  const doMakeCall = async (item: {
    to: string;
    recipientType: RecipientType;
  }) => {
    const { to, recipientType } = item;
    const tokenAction = await dispatch(getAccessToken());
    if (getAccessToken.rejected.match(tokenAction)) {
      console.error(tokenAction.payload || tokenAction.error);
      return;
    }

    const callAction = await dispatch(
      makeOutgoingCallAction({
        recipientType,
        to,
      })
    );
    if (makeOutgoingCallAction.rejected.match(callAction)) {
      console.error(callAction.payload || callAction.error);
      return;
    }

    navigationRef.navigate("Call", {});
    setIsDisabled(false);
  };
  const getInitials = (name: string) => {
    const nameParts = name.split(" ");
    const firstNameInitial = nameParts[0]?.[0] || "";
    const lastNameInitial = nameParts[1]?.[0] || "";
    return `${firstNameInitial}${lastNameInitial}`.toUpperCase();
  };
  return (
    data &&
    data.profileIds && (
      <View style={styles.container}>
        <TouchableOpacity
          onPress={() => {
            //@ts-ignore
            navigationRef.navigate("ChatSupport");
          }}
        >
          <Icon name="arrow-back" size={20} color={"#4e3896"} />
        </TouchableOpacity>
        <View style={styles.row}>
          <View style={styles.middle}>
            <View style={styles.userThumbanil}>
              {data?.userId ? (
                <AppText style={styles.initialsText}>
                  {data?.userId ? getInitials(data?.userId) : "~"}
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
            </View>

            <View style={styles.userDetails}>
              {data?.userId ? (
                <AppText style={styles.userName}>{data?.userId}</AppText>
              ) : data?.profileIds ? (
                <AppText style={styles.userName}>{data?.profileIds}</AppText>
              ) : (
                <AppText style={styles.userName}>~ unsaved contact ~</AppText>
              )}

              <AppText style={styles.number}>{data.profileIds}</AppText>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => {
              doMakeCall({ to: data.profileIds, recipientType: "number" });
              setIsDisabled(true);
            }}
            disabled={isDisabled}
          >
            <Icon name="call-outline" size={30} color={"#4e3896"} />
          </TouchableOpacity>
        </View>
      </View>
    )
  );
};

export default memo(ChatHeader);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    backgroundColor: "#fff",
    height: 70,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  row: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 0,
  },
  userThumbanil: {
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
  middle: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 15,
  },
  CompanyName: {
    color: "#101828",
    fontSize: 12,
  },
  userName: {
    color: "#101828",
    fontSize: 15,
    fontFamily: AppFontFamily.INTER_BOLD,
  },
  number: {
    color: "#101828",
    fontSize: 18,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  userDetails: {
    paddingLeft: 15,
  },
  bubbleIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
});
