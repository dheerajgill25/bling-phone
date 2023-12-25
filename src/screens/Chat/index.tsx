import React, { useEffect } from "react";
import ChatCompoment from "./ChatCompomentList";
import { FlatList, SafeAreaView, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import { auth } from "../../util/auth";
import { State } from "../../store/app";
import { useIsFocused } from "@react-navigation/native";

const Chat = () => {
  const user = useSelector((state: State) => state.user);
  let chatList = useSelector(
    (state: State) => state?.chatListSlice?.chatListSlice
  );
  const isFocus = useIsFocused();
  useEffect(() => {
    auth.getChat(user?.userId);
  }, [isFocus]);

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
