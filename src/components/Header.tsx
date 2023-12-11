import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { AppColor } from "../theme/AppColor";
import AppText from "./UI/AppText";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { TouchableOpacity } from "react-native-gesture-handler";
import { RecipientType } from "../store/voice/call";
import { useDispatch } from "react-redux";
import { Dispatch, appDispatch } from "../store/app";
import { getAccessToken } from "../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../store/voice/call/outgoingCall";
import {
  DrawerActions,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { StackNavigationProp } from "../screens/types";
import { navigationRef } from "../util/navigation";
const ChatHeader = ({ route }: NativeStackHeaderProps) => {
  const [isDisabled, setIsDisabled] = React.useState(false);
  const dispatch = useDispatch<Dispatch>();
  const navigation = useNavigation<StackNavigationProp<"App">>();
  const data: any = route?.params?.data;
  const phone = require("../../assets/icons/phone.png");
  const menu = require("../../assets/icons/menu.png");
  const user = require("../../assets/icons/profile.png");
  const doMakeCall = async (item: {
    to: string;
    recipientType: RecipientType;
  }) => {
    setIsDisabled(true);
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
          appDispatch(DrawerActions.toggleDrawer());
        }}
      >
        <Image source={menu} style={{ width: 30, height: 30 }} />
      </TouchableOpacity>
      <View style={styles.row}>
        <View style={styles.middle}>
          <Image source={user} style={styles.userThumbanil} />

          <View style={styles.userDetails}>
            {/* <AppText style={styles.CompanyName}>to ABC Company</AppText> */}
            {data?.userId && (
              <AppText style={styles.userName}>{data?.userId}</AppText>
            )}

            <AppText style={styles.number}>{data.profileIds}</AppText>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => {
            doMakeCall({ to: data.profileIds, recipientType: "number" });
          }}
          disabled={isDisabled}
        >
          <Image source={phone} style={{ width: 30, height: 30 }} />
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
    fontSize: 18,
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
});
