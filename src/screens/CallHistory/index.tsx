import React, { useEffect } from "react";
import { Text, View, FlatList, StyleSheet } from "react-native";
import { State, Dispatch } from "../../store/app";
import { useSelector, useDispatch } from "react-redux";
import { getLogs } from "../../store/callLogs";
import Busy from "../../components/Busy";
import { Searchbar } from "react-native-paper";
import { CallLog } from "../../util/auth";
const CallHistoryScreen = () => {
  const { status, callLogs } = useSelector((state: State) => state.callLogs);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [callList, setCallList] = React.useState<CallLog[]>([]);
  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      let filteredData = callLogs?.filter((ele: any) => String(ele.customerNumber).includes(query));
      setCallList([...filteredData]);
    } else {
      setCallList([...callLogs]);
    }
  };
  const dispatch = useDispatch<Dispatch>();
  useEffect(() => {
    if (callLogs && callLogs?.length > 0) {
      setCallList([...callLogs]);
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
        renderItem={({ item, index }) => (
          <View style={style.row} key={item.id}>
            <View>
              <Text style={style.customerNumber}>{String(item.customerNumber).trim()}</Text>
              <Text style={style.time}>
                {new Date(item.startTime).toLocaleString("en-US", {
                  hour: "numeric",
                  minute: "numeric",
                  second: "numeric",
                  hour12: true,
                })}
              </Text>
            </View>
            <Text
              style={[
                style.callType,
                {
                  color:
                    item.callType == "Missed Call"
                      ? "red"
                      : item.callType == "outgoing_call"
                      ? "green"
                      : "black",
                },
              ]}
            >
              {item.callType}
            </Text>
            {/* <Text>{item.recordUrl}</Text> */}
            {/* <AudioPlayer url={item.recordUrl} /> */}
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
      backgroundColor: "#fff",
    },
    textInput: {
      backgroundColor: "#fff",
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
      fontWeight: "600",
    },
    callType: {
      fontSize: 15,
      textTransform: "capitalize",
    },
    time: {
      fontSize: 13,
      color: "black",
      marginTop: 5,
    },
  });
}
