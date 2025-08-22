import React from "react";
import { StyleSheet, View, TouchableOpacity } from "react-native";
import { AppColor } from "../theme/AppColor";
import AppText from "./UI/AppText";
import { RecipientType } from "../store/voice/call";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch, State } from "../store/app";
import { getAccessToken } from "../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../store/voice/call/outgoingCall";
import Icon from "react-native-vector-icons/Ionicons";
import { navigationRef } from "../util/navigation";
import { AppFontFamily } from "../theme/AppFontFamily";
import UserIcon from "./Icons/User.icon";
const ChatHeader = () => {
  const [isDisabled, setIsDisabled] = React.useState(false);
  const dispatch = useDispatch<Dispatch>();

  const headerData = useSelector(
    (state: State) => state.chatListSlice.headerData
  );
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
    headerData &&
    headerData.profileIds && (
      <View style={styles.container}>
        <TouchableOpacity
          onPress={() => {
            //@ts-ignore
            navigationRef.navigate("ChatSupport");  
          }}
        >
          <Icon name="arrow-back" size={20} color={AppColor.darkPurple} />
        </TouchableOpacity>
        <View style={styles.row}>
          <View style={styles.middle}>
            <View style={styles.userThumbanil}>
              {headerData?.userId?.trim() && !/\d/.test(headerData?.userId) ? (
                <AppText style={styles.initialsText}>
                  {getInitials(headerData?.userId)}
                </AppText>
              ) : (
                <UserIcon size={30} />
              )}

              {headerData && headerData.username == "WEB CHAT" && (
                <Icon
                  name="chatbubbles-outline"
                  color={AppColor.primary}
                  style={styles.bubbleIcon}
                  size={20}
                />
              )}
            </View>

            <View style={styles.userDetails}>
              {headerData?.userId ? (
                <AppText style={styles.userName}>{headerData?.userId}</AppText>
              ) : headerData?.profileIds ? (
                <AppText style={styles.userName}>
                  {headerData?.profileIds}
                </AppText>
              ) : (
                <AppText style={styles.userName}>~ unsaved contact ~</AppText>
              )}

              <AppText style={styles.number}>{headerData.profileIds}</AppText>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => {
              doMakeCall({
                to: headerData.profileIds,
                recipientType: "number",
              });
              setIsDisabled(true);
            }}
            disabled={isDisabled}
          >
            <Icon name="call-outline" size={30} color={AppColor.darkPurple} />
          </TouchableOpacity>
        </View>
      </View>
    )
  );
};

export default ChatHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    backgroundColor: AppColor.white,
    height: 70,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.lightBorder,
  },
  row: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 0,
  },
  userThumbanil: {
    backgroundColor:   AppColor.lightSilver ,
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
    color: AppColor.darkJungleGreen,
    fontSize: 12,
  },
  userName: {
    color: AppColor.darkJungleGreen,
    fontSize: 15,
    fontFamily: AppFontFamily.INTER_BOLD,
  },
  number: {
    color: AppColor.darkJungleGreen,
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
