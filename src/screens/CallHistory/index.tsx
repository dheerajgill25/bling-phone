import React, { useEffect, useState, Fragment, useMemo } from "react";
import { View, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { ActivityIndicator } from "react-native-paper";
import { CallLog, auth } from "../../util/auth";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "../types";
import { formatCallHistoryTime, formatPhoneNumber } from "../../util/behavior";
import Icon from "react-native-vector-icons/Ionicons";
import MatIcon from "react-native-vector-icons/MaterialIcons";
import MatCIcon from "react-native-vector-icons/MaterialCommunityIcons";
import { Dispatch, State } from "../../store/app";
import { RecipientType } from "../../store/voice/call";
import { getAccessToken } from "../../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../store/voice/call/outgoingCall";
import AppTextInput from "../../components/UI/AppTextInput";

export const getCallTypeColor = (callType: string) => {
  if (callType === "Missed Call" || callType === "reject_incoming_call") {
    return AppColor.error;
  } else if (callType === "incoming_call" || callType === "outgoing_call") {
    return AppColor.Charcoal;
  }
  return AppColor.Charcoal;
};

const CallHistoryScreen = () => {
  const callLogs = useSelector((state: State) => state.callHistory.callHistory);
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData);
  const navigation = useNavigation<StackNavigationProp<"App">>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [callList, setCallList] = useState<CallLog[]>([]);
  const dispatch = useDispatch<Dispatch>();
  const [isDisabled, setIsDisabled] = React.useState(false);
  const isFocus = useIsFocused();
  const fetchCallLogs = async () => {
    if ((userData?.client?.status ? userData?.client.status === "fulfilled" : user.status === "fulfilled") && userData.client.id) {
      try {
        const data = await auth.getCallLogs(userData.client.id, setIsLoading);
        if (data) setCallList(data);
      } catch (error) {
        console.error(error);
      }
    }
  }; 

  useEffect(() => {
    fetchCallLogs();
  }, [userData.client.id, isFocus]);

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      const filteredData = callLogs?.filter(
        (ele) =>
          String(ele.customerNumber).includes(query) ||
          (ele.customerName &&
            ele.customerName.toLowerCase().includes(query.toLowerCase()))
      );
      setCallList(filteredData || []);
    } else {
      setCallList(callLogs || []);
    }
  };

  const handlePress = (item: { to: string; recipientType: RecipientType }) => {
    if (!isDisabled) {
      setIsDisabled(true);
      doMakeCall({ to: item?.to, recipientType: "number" });
    }
  };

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

  const renderCallItem = ({ item }: { item: CallLog }) => (
    <View style={style.row}>
      <TouchableOpacity
        onPress={() =>
          handlePress({ to: item?.customerNumber, recipientType: "number" })
        }
        style={style.callDetails}
      >
        <View style={[style.dateWrap, { gap: 4 }]}>
          {item.callType === "Missed Call" && (
            <MatIcon
              name="call-missed"
              color={getCallTypeColor(item.callType)}
              size={15}
            />
          )}
          {item.callType === "incoming_call" && (
            <MatCIcon
              name="phone-incoming"
              color={getCallTypeColor(item.callType)}
              size={15}
            />
          )}
          {item.callType === "outgoing_call" && (
            <MatCIcon
              name="phone-outgoing"
              color={getCallTypeColor(item.callType)}
              size={15}
            />
          )}
          {item.callType === "Voicemail" && (
            <MatIcon
              name="voicemail"
              color={getCallTypeColor(item.callType)}
              size={15}
            />
          )}
          <View style={style.callDetailsWrap}>
            {!!item.customerName && (
              <AppText
                style={{
                  ...style.customerName,
                  color: getCallTypeColor(item.callType),
                }}
              >
                {item.customerName}
              </AppText>
            )}
            <AppText
              style={{
                ...style.customerName,
                fontSize: 15,
                color: getCallTypeColor(item.callType),
              }}
            >
              {formatPhoneNumber(item.customerNumber)}
            </AppText>
          </View>
        </View>
      </TouchableOpacity>
      <View style={style.dateWrap}>
        <AppText style={style.time}>
          {formatCallHistoryTime(item.startTime)}
        </AppText>
        <TouchableOpacity
          onPress={() => navigation.navigate("CallDetails", { data: item })}
          style={style.infoIcon}
          activeOpacity={0.7}
        >
          <Icon name="information-circle-outline" size={24} color={AppColor.link} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const memoizedCallList = useMemo(() => callList, [callList]);

  if (isLoading && !memoizedCallList.length) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <AppText style={{ color: AppColor.textPrimary }}>Loading</AppText>
      </View>
    );
  }

  return (
    <View style={style.container}>
      <Fragment>
        <AppTextInput
          placeholder={"Search"}
          onChangeText={onChangeSearch}
          value={searchQuery}
          inputStyle={style.textInput}
          placeholderTextColor={AppColor.black}
          label=""
          containerStyle={{ marginBottom: 10 }}
        />
        <FlatList
          data={memoizedCallList}
          keyExtractor={(item) => item.id.toString()}
          bounces={false}
          showsVerticalScrollIndicator={false}
          renderItem={renderCallItem}
          ListEmptyComponent={
            <View style={style.noResult}>
              <AppText style={style.noResultText}>No Results</AppText>
              <AppText style={style.noResultTextDescription}>
                There were no results found.
              </AppText>
            </View>
          }
        />
      </Fragment>
    </View>
  );
};

export default CallHistoryScreen;

const style = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: AppColor.white,
  },
  textInput: {
    color: AppColor.black,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.lightBorder,
  },
  callDetails: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.Charcoal,
  },
  time: {
    fontSize: 13,
    color: AppColor.Charcoal,
    marginTop: 5,
  },
  infoIcon: {
    marginLeft: 15,
  },
  dateWrap: {
    flexDirection: "row",
    alignItems: "center",
  },
  callDetailsWrap: {
    flexDirection: "column",
    gap: 4,
  },
  noResult: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  noResultText: {
    fontSize: 16,
    color: AppColor.Charcoal,
  },
  noResultTextDescription: {
    fontSize: 13,
    color: AppColor.Charcoal,
  },
});
