import React, { useEffect, useState } from "react";
import ChatCompoment from "./ChatCompomentList";
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { useSelector } from "react-redux";
import { auth } from "../../util/auth";
import { State } from "../../store/app";
import { useIsFocused } from "@react-navigation/native";

const Chat = () => {
  const user = useSelector((state: State) => state.user);
  let chatList = useSelector(
    (state: State) => state?.chatListSlice?.chatListSlice
  );
  const [refreshing, setRefreshing] = useState(false);
  const isFocus = useIsFocused();
  useEffect(() => {
    auth.getChat(user?.userId);
  }, [isFocus]);
  const onRefresh = () => {
    setRefreshing(true);
    auth.getChat(user?.userId);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  return (
    <>
      <SafeAreaView style={styles.container}>
        <FlatList
          data={chatList || []}
          renderItem={({ item }) => <ChatCompoment data={item} />}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl onRefresh={onRefresh} refreshing={refreshing} />
          }
        />
      </SafeAreaView>
    </>
  );
};

export default Chat;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
