import React, { useEffect, useState } from "react";
import ChatCompoment from "./ChatCompomentList";
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useSelector } from "react-redux";
import { auth } from "../../util/auth";
import { State } from "../../store/app";
import { useIsFocused } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import ChatInit from "./ChatInit";

const Chat = () => {
  const user = useSelector((state: State) => state.user);
  let chatList = useSelector(
    (state: State) => state?.chatListSlice?.chatListSlice
  );
  const [refreshing, setRefreshing] = useState(false);
  const isFocus = useIsFocused();
  const [showModal, setShowModal] = useState(false);
  useEffect(() => {
    //@ts-ignore
    auth.getChat(user?.userId);
  }, [isFocus]);
  const onRefresh = () => {
    setRefreshing(true);
    //@ts-ignore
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
        <TouchableOpacity
          onPress={() => setShowModal(true)}
          style={styles.newChat}
        >
          <Icon size={30} name="chatbox-ellipses-outline" color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
      {showModal && (
        <ChatInit isVisble={showModal} onClose={() => setShowModal(false)} />
      )}
    </>
  );
};

export default Chat;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    position: "relative",
  },
  newChat: {
    position: "absolute",
    backgroundColor: "#4e3896",
    right: 25,
    bottom: 40,
    padding: 10,
    borderRadius: 10,
    zIndex: 99,
  },
});
