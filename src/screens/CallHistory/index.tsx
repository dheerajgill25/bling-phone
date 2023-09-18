import React, { useEffect } from "react";
import { Text, View, FlatList } from "react-native";
import { State, Dispatch } from "../../store/app";
import { useSelector, useDispatch } from "react-redux";
import { getLogs } from "../../store/callLogs";
import Busy from "../../components/Busy";
import AudioPlayer from "../../components/AudioPlay";
const CallHistoryScreen = () => {
  const { status, callLogs } = useSelector((state: State) => state.callLogs);
  const dispatch = useDispatch<Dispatch>();
  useEffect(() => {
    if (!callLogs) {
      console.log("call logs not exists");
    }
    console.log("call logs", callLogs);
  }, [callLogs]);

  useEffect(() => {
    dispatch(getLogs());
  }, []);
  console.log(callLogs);
  if (status !== "fulfilled") {
    <Busy />;
  }
  return (
    <View>
      <FlatList
        data={callLogs || []}
        renderItem={({ item, index }) => (
          <View key={item.id}>
            <Text>{index + 1} - {item.customerNumber} {item.callType}</Text>
            {/* <Text>{item.recordUrl}</Text> */}
            {/* <AudioPlayer url={item.recordUrl} /> */}
          </View>
        )}
      />
    </View>
  );
};

export default CallHistoryScreen;
