import React from "react";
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
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
const ChatHeader = ({ route, navigation }: NativeStackHeaderProps) => {
  const [isDisabled, setIsDisabled] = React.useState(false);
  const dispatch = useDispatch<Dispatch>();
  //@ts-ignore
  const data: any = route?.params?.data;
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

    navigation.navigate("Call", {});
    setIsDisabled(false);
  };
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => {
          navigation.goBack();
        }}
      >
        <Icon name="arrow-back" size={30} color={"#4e3896"} />
      </TouchableOpacity>
      <View style={styles.row}>
        <View style={styles.middle}>
          <ImageBackground
            imageStyle={{ borderRadius: 100 }}
            source={user}
            style={styles.userThumbanil}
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
  );
};

export default ChatHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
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
  middle: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 15,
  },
  CompanyName: {
    color: "#000",
    fontSize: 12,
    fontWeight: "700",
  },
  userName: {
    color: "#000",
    fontSize: 15,
    fontWeight: "700",
  },
  number: {
    color: "#000",
    fontSize: 18,
    fontWeight: "400",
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
