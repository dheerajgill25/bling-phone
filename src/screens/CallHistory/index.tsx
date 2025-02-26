import React, { useEffect, useState, Fragment } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { ActivityIndicator, Searchbar } from "react-native-paper";
import { CallLog, auth } from "../../util/auth";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "../../routes/types";
import { formatCallHistoryTime, formatPhoneNumber } from "../../util/behavior";
import Icon from "react-native-vector-icons/Ionicons";
import MatIcon from "react-native-vector-icons/MaterialIcons";
import MatCIcon from "react-native-vector-icons/MaterialCommunityIcons";
import { Dispatch, State } from "../../store/app";
import { RecipientType } from "../../store/voice/call";
import { getAccessToken } from "../../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../store/voice/call/outgoingCall";
import moment from "moment";
import AppTextInput from "../../components/UI/AppTextInput";
export const getCallTypeColor = (callType: string) => {
  if (callType === "Missed Call" || callType === "reject_incoming_call") {
    return "#B42318";
  } else if (callType === "incoming_call") {
    return "#344054";
  } else if (callType === "outgoing_call") {
    return "#344054";
  }
  return "#344054";
};
const CallHistoryScreen = () => {
  const callLogs = useSelector((state: State) => state.callHistory.callHistory);
  const user = useSelector((state: State) => state.user);
  const navigation = useNavigation<StackNavigationProp<"App">>();
  const isFocused = useIsFocused();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [callList, setCallList] = useState<CallLog[]>([]);
  const dispatch = useDispatch<Dispatch>();
  const [isDisabled, setIsDisabled] = React.useState(false);

  const fetchCallLogs = async () => {
    if (user?.status === "fulfilled" && user?.userId) {
      try {
        const data = await auth.getCallLogs(user.userId, setIsLoading);
        if (data) setCallList(data);
      } catch (error) {
        console.error(error);
      }
    }
  };

  useEffect(() => {
    setSearchQuery("");
    fetchCallLogs();
  }, [isFocused, user]);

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
          <Icon name="information-circle-outline" size={24} color="#714AF6" />
        </TouchableOpacity>
      </View>
    </View>
  );
  if (isLoading) {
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
          placeholderTextColor={"#000"}
          label=""
          containerStyle={{ marginBottom: 10 }}
        />
        {/* <Searchbar
          placeholder="Search"
          onChangeText={onChangeSearch}
          value={searchQuery}
          style={style.textInput}
          placeholderTextColor="#ddd"
          elevation={0}
          inputStyle={style.searchInputStyle}
        /> */}
        <FlatList
          data={callList}
          keyExtractor={(item) => item.id.toString()}
          bounces={false}
          showsVerticalScrollIndicator={false}
          renderItem={renderCallItem}
          ListEmptyComponent={
            <>
              <View style={style.noResult}>
                <AppText style={style.noResultText}>No Results</AppText>
                <AppText style={style.noResultTextDescription}>
                  There were no results found.
                </AppText>
              </View>
            </>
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
    color: "#000000",
  },
  searchInputStyle: {
    color: "black",
    lineHeight: 0,
    padding: 0,
    minHeight: 0,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  callDetails: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: "#344054",
  },
  time: {
    fontSize: 13,
    color: "#344054",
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
    color: "#344054",
  },
  noResultTextDescription: {
    fontSize: 13,
    color: "#344054",
  },
});
