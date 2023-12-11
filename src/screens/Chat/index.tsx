import React, { useEffect } from "react";
import ChatCompoment from "./ChatCompomentList";
import { FlatList, SafeAreaView, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import { CallLog, auth } from "../../util/auth";
import { State } from "../../store/app";

const Chat = () => {
  const user = useSelector((state: State) => state.user);
  let chatList = useSelector(
    (state: State) => state?.chatListSlice?.chatListSlice
  );
  useEffect(() => {
    auth.getChat(user?.userId);
  }, []);

  return (
    <>
      <SafeAreaView style={styles.container}>
        <FlatList
          data={chatList || []}
          renderItem={({ item }) => <ChatCompoment data={item} />}
          keyExtractor={(item) => item.id}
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
