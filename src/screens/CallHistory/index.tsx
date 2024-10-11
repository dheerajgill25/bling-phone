import React, { useEffect, useState } from "react";
import { View, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { State, Dispatch } from "../../store/app";
import { useSelector, useDispatch } from "react-redux";
import { Button, Searchbar } from "react-native-paper";
import { CallLog, auth } from "../../util/auth";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";

import { useIsFocused, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "../types";
import moment from "moment";
import { getMobileNo } from "../../util/behavior";
import ContactsScreen from "../../components/ContactsScreen";
const CallHistoryScreen = () => {
  let callLogs = useSelector(
    (state: State) => state.callHistory["callHistory"]
  );
  const user = useSelector((state: State) => state.user);
  const navigation = useNavigation<StackNavigationProp<"App">>();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [callList, setCallList] = React.useState<CallLog[]>([]);
  const [buttonType, setButtonType] = useState("history");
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
  console.log(callList?.[0]);
  // useEffect(() => {
  //   if (callLogs && callLogs?.length > 0) {
  //     setCallList([...callLogs]);
  //   } else {
  //     setCallList([]);
  //   }
  // }, [callLogs]);
  useEffect(() => {
    setButtonType("history");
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

  return (
    <View style={style.container}>
      <React.Fragment>
        <AppText style={style.heading}>
          {buttonType == "history" ? "Call History" : "Contacts"}{" "}
        </AppText>
        <View style={style.buttonContainer}>
          <Button
            onPress={() => setButtonType("history")}
            style={[
              style.historyButton,
              buttonType == "history" && style.activeButton,
            ]}
            textColor="#344054"
          >
            Calls
          </Button>
          <Button
            onPress={() => setButtonType("contacts")}
            style={[
              style.contactsButton,
              buttonType == "contacts" && style.activeButton,
            ]}
            textColor="#344054"
          >
            Contacts
          </Button>
        </View>
      </React.Fragment>
      {buttonType == "history" ? (
        <React.Fragment>
          <Searchbar
            showDivider
            placeholder="Search"
            onChangeText={onChangeSearch}
            value={searchQuery}
            style={style.textInput}
            placeholderTextColor={"#ddd"}
            elevation={0}
            inputStyle={{
              color: "black",
              lineHeight: 0,
              padding: 0,
              minHeight: 0,
            }}
          />
          <FlatList
            data={callList || []}
            bounces={false}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate("CallDetails", { data: item });
                  // setIsDisabled(true);
                  // handlePress({
                  //   to: item?.customerNumber,
                  //   recipientType: "number",
                  // });
                }}
                style={[style.row]}
                key={item.id}
                activeOpacity={0.8}
              >
                <View>
                  <AppText
                    style={{
                      fontSize: 15,
                      fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
                      color: "black",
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
                    backgroundColor:
                      item.callType == "Missed Call" ||
                      item.callType == "reject_incoming_call"
                        ? "#FEF3F2" // Light red for missed calls
                        : item.callType == "outgoing_call"
                        ? "#ECFDF3" // Light green for outgoing calls
                        : item.callType == "incoming_call"
                        ? "rgba(0, 0, 255, 0.1)" // Light blue for incoming calls
                        : "transparent", // Default if no match
                    color:
                      item.callType == "Missed Call" ||
                      item.callType == "reject_incoming_call"
                        ? "#B42318"
                        : item.callType == "outgoing_call"
                        ? "black"
                        : "black",
                    borderColor:
                      item.callType == "Missed Call" ||
                      item.callType == "reject_incoming_call"
                        ? "red"
                        : item.callType == "outgoing_call"
                        ? "green"
                        : "black",
                    borderWidth: 1,
                    borderRadius: 10,
                    padding: 8,
                    overflow: "hidden",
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
        </React.Fragment>
      ) : (
        <React.Fragment>
          <ContactsScreen />
        </React.Fragment>
      )}
    </View>
  );
};

export default CallHistoryScreen;

function useStyle() {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 10,
      backgroundColor: AppColor.white,
    },
    textInput: {
      backgroundColor: AppColor.white,
      borderWidth: 1,
      borderColor: "#D0D5DD",
      borderRadius: 10,
      marginBottom: 18,
      lineHeight: 0,
      elevation: 0,
      paddingVertical: 0,
      height: 40,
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
      fontSize: 12,
      textTransform: "capitalize",
      fontFamily: AppFontFamily.JOSEFIN_REGULAR,
    },
    time: {
      fontSize: 13,
      color: "black",
      marginTop: 5,
    },
    buttonContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 10,
    },
    historyButton: {
      flex: 1,
      borderRadius: 0,
      backgroundColor: "#fff",
      borderWidth: 1,
      borderColor: "#D0D5DD",
      borderRightWidth: 0,
      borderTopLeftRadius: 8,
      borderBottomLeftRadius: 8,
    },
    contactsButton: {
      flex: 1,
      borderRadius: 0,
      backgroundColor: "#fff",
      borderWidth: 1,
      borderColor: "#D0D5DD",
      borderTopRightRadius: 8,
      borderBottomRightRadius: 8,
    },
    activeButton: {
      backgroundColor: "#F9FAFB",
    },
    heading: {
      marginVertical: 18,
      color: "#101828",
      fontSize: 24,
      lineHeight: 32,
      fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
    },
  });
}
