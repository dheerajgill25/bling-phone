import React, { useEffect } from "react";
import { View, FlatList, StyleSheet } from "react-native";
import { State, Dispatch } from "../../store/app";
import { useSelector, useDispatch } from "react-redux";
import { getLogs } from "../../store/callLogs";
import Busy from "../../components/Busy";
import { Searchbar } from "react-native-paper";
import { CallLog } from "../../util/auth";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
const CallHistoryScreen = () => {
  const { status, callLogs } = useSelector((state: State) => state.callLogs);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [callList, setCallList] = React.useState<CallLog[]>([]);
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
  useEffect(() => {
    if (callLogs && callLogs?.length > 0) {
      setCallList([...callLogs]);
    } else {
      setCallList([]);
    }
  }, [callLogs]);

  useEffect(() => {
    dispatch(getLogs());
  }, []);
  if (status !== "fulfilled") {
    <Busy />;
  }
  const style = useStyle();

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
        renderItem={({ item, index }) => (
          <View style={style.row} key={item.id}>
            <View>
              <AppText style={style.customerNumber}>
                {String(item.customerNumber).trim()}
              </AppText>
              <AppText style={style.time}>
                {new Date(item.startTime).toLocaleString("en-US", {
                  hour: "numeric",
                  minute: "numeric",
                  second: "numeric",
                  hour12: true,
                })}
              </AppText>
            </View>
            <AppText
              style={{
                ...style.callType,
                color:
                  item.callType == "Missed Call"
                    ? "red"
                    : item.callType == "outgoing_call"
                    ? "green"
                    : "black",
              }}
            >
              {item.callType}
            </AppText>
          </View>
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
