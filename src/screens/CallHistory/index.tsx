import React, { useEffect } from "react";
import { View, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { State, Dispatch } from "../../store/app";
import { useSelector, useDispatch } from "react-redux";
import { Searchbar } from "react-native-paper";
import { CallLog, auth } from "../../util/auth";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { getAccessToken } from "../../store/voice/accessToken";
import { type RecipientType } from "../../store/voice/call";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../store/voice/call/outgoingCall";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "../types";
import moment from "moment";
import { getMobileNo } from "../../util/behavior";
const CallHistoryScreen = () => {
  let callLogs = useSelector(
    (state: State) => state.callHistory["callHistory"]
  );
  const user = useSelector((state: State) => state.user);
  const navigation = useNavigation<StackNavigationProp<"App">>();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [callList, setCallList] = React.useState<CallLog[]>([]);
  const [isDisabled, setIsDisabled] = React.useState(false);
  const isFocus = useIsFocused();
  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      let filteredData = callLogs?.filter((ele: any) =>
        String(ele.customerNumber).includes(query)
      );
      setCallList([...filteredData]);
    } else {
      setCallList([...callLogs]);
    }
  };
  const dispatch = useDispatch<Dispatch>();
  // useEffect(() => {
  //   if (callLogs && callLogs?.length > 0) {
  //     setCallList([...callLogs]);
  //   } else {
  //     setCallList([]);
  //   }
  // }, [callLogs]);
  useEffect(() => {
    if (user.status == "fulfilled" && user && user.userId) {
      auth
        .getCallLogs(user.userId)
        .then((data) => {
          if (data) setCallList(data);
        })
        .catch((error) => console.log(error));
    }
  }, [isFocus, user]);

  const style = useStyle();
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

  return (
    <View style={style.container}>
      <Searchbar
        showDivider
        placeholder="Search"
        onChangeText={onChangeSearch}
        value={searchQuery}
        style={style.textInput}
        placeholderTextColor={"#ddd"}
        elevation={1}
        inputStyle={{ color: "black" }}
      />
      <FlatList
        data={callList || []}
        bounces={false}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              setIsDisabled(true);
              handlePress({
                to: item?.customerNumber,
                recipientType: "number",
              });
            }}
            style={[style.row]}
            key={item.id}
            activeOpacity={0.8}
            disabled={isDisabled}
          >
            <View>
              <AppText
                style={{
                  color: isDisabled ? "gray" : "black",
                  fontSize: 15,
                  fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
                }}
              >
                {item.customerNumber.startsWith("1")
                  ? getMobileNo(item.customerNumber)
                  : String(item.customerNumber).trim()}
              </AppText>
              <AppText style={style.time}>
                {moment(item.startTime).format("lll")}
              </AppText>
            </View>
            <AppText
              style={{
                ...style.callType,
                color:
                  item.callType == "Missed Call" ||
                  item.callType == "reject_incoming_call"
                    ? "red"
                    : item.callType == "outgoing_call"
                    ? "green"
                    : "black",
              }}
            >
              {item.callType == "Missed Call"
                ? "Missed"
                : item.callType == "incoming_call"
                ? "Received"
                : item.callType?.split("_")?.[0]}
            </AppText>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default CallHistoryScreen;

function useStyle() {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 30,
      backgroundColor: AppColor.white,
    },
    textInput: {
      backgroundColor: AppColor.white,
      borderWidth: 1,
      borderColor: "blue",
      borderRadius: 10,
      marginBottom: 20,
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
    customerNumber: {
      color: "black",
      fontSize: 15,
      fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
    },
    callType: {
      fontSize: 15,
      textTransform: "capitalize",
      fontFamily: AppFontFamily.JOSEFIN_REGULAR,
    },
    time: {
      fontSize: 13,
      color: "black",
      marginTop: 5,
    },
  });
}
