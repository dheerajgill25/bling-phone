import React, { useEffect, useState, useRef } from "react";
import ChatCompoment from "./ChatCompomentList";
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ActivityIndicator, Button, Searchbar } from "react-native-paper";
import { useIsFocused, useRoute } from "@react-navigation/native";
import { useSelector } from "react-redux";

// icons
import Icon from "react-native-vector-icons/Ionicons";

// components
import { AppText, AppTextInput } from "../../components";
import NewChatModal from "./NewChatModal";

// helpers
import { AppFontFamily, AppColor } from "../../theme";
import { auth } from "../../util/auth";
import { appDispatch, State } from "../../store/app";
import { showToast } from "../../store/toast";
import { setMessageModal } from "../../store/appUser";

const Chat = (): React.JSX.Element => {
  //

  const user = useSelector((state: State) => state.user);
  let chatList = useSelector(
    (state: State) => state?.chatListSlice?.chatListSlice
  );

  let messageModal = useSelector((state: State) => state?.appUser.messageModal);
  const { params }: any = useRoute();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filteredChatList, setFilteredChatList] = useState(chatList || []);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isAlready, setIsAlready] = useState<boolean>(false);
  const [selectedNumber, setSelectedNumber] = useState<string>("");
  const isFocus = useIsFocused();

  const [showModal, setShowModal] = useState<boolean>(false);
  const flatListRef = useRef<FlatList>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (messageModal && messageModal.show) {
      setShowModal(true);
    } else {
      setShowModal(false);
    }
  }, [messageModal]);

  useEffect(() => {
    if (selectedNumber && filteredChatList?.length > 0) {
      const findIndex = filteredChatList?.findIndex(
        (ele: any) => ele?.profileIds === selectedNumber
      );
      const timeout = setTimeout(() => {
        scrollToChat(findIndex);
        appDispatch(
          showToast({
            message: "You have already ongoing convertions",
            visible: true,
          })
        );
        if (findIndex > 0) setIsAlready(true);
      }, 300);
      return () => {
        clearTimeout(timeout);
        setIsAlready(false);
        appDispatch(
          showToast({
            message: "",
            visible: false,
          })
        );
        setSelectedNumber("");
      };
    }
  }, [selectedNumber, filteredChatList]);

  // Search function to filter chat list
  const onChangeSearch = (query: string) => {
    if (query.length > 2) {
      const filteredData = chatList?.filter(
        (chat: any) =>
          chat?.profileIds?.toLowerCase()?.includes(query?.toLowerCase()) ||
          chat?.messageId?.toLowerCase().includes(query?.toLowerCase()) ||
          chat?.userId?.toLowerCase()?.includes(query?.toLowerCase())
      );
      setFilteredChatList(filteredData);
    } else {
      setFilteredChatList(chatList);
    }
    setSearchQuery(query);
  };

  useEffect(() => {
    if (user && user.status == "fulfilled") {
      setSearchQuery("");
      auth.getChat(String(user?.userId), setIsLoading);
    }
  }, [isFocus]);

  const onRefresh = () => {
    setRefreshing(true);
    //@ts-ignore
    auth.getChat(user?.userId);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  useEffect(() => {
    setFilteredChatList(chatList);
  }, [chatList]);

  const scrollToChat = (index: number) => {
    if (flatListRef.current && index) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <AppText style={{ color: AppColor.textPrimary }}>Loading</AppText>
      </View>
    );
  }
  return (
    <>
      <SafeAreaView style={styles.container}>
        <View style={styles.buttonHeadingBox}>
          <AppText style={styles.heading}>Messages</AppText>
          <TouchableOpacity
            onPress={() => setShowModal(true)}
            style={styles.buttonCall}
          >
            <Icon name="chatbox-outline" size={20} color="white" />
            <AppText style={styles.buttonText}>Send A New Messsage</AppText>
          </TouchableOpacity>
          <AppTextInput
            placeholder={"Search"}
            onChangeText={onChangeSearch}
            value={searchQuery}
            inputStyle={styles.textInput}
            placeholderTextColor={"#000"}
            label=""
            containerStyle={{ marginBottom: 10 }}
          />
        </View>
        <FlatList
          ref={flatListRef} // Attach the ref here
          data={filteredChatList || []}
          renderItem={({ item, index }) => {
            return (
              <ChatCompoment
                data={item}
                isAlready={isAlready}
                selected={selectedNumber}
              />
            );
          }}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={
            <RefreshControl onRefresh={onRefresh} refreshing={refreshing} />
          }
          ListEmptyComponent={
            <>
              <View style={styles.noResult}>
                <AppText style={styles.noResultText}>No Results</AppText>
                <AppText style={styles.noResultTextDescription}>
                  There were no results found.
                </AppText>
              </View>
            </>
          }
        />
        {showModal && (
          <NewChatModal
            visible={showModal}
            onClose={(number) => {
              appDispatch(
                setMessageModal({
                  show: false,
                  customerNo: "",
                })
              );
              setShowModal(false);
              if (number) {
                setSelectedNumber(number);
              }
            }}
            cQuery={messageModal?.customerNo}
          />
        )}
      </SafeAreaView>
    </>
  );
};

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
  heading: {
    color: "#101828",
    fontSize: 24,
    lineHeight: 32,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
  },
  buttonHeadingBox: {
    paddingHorizontal: 16,
    flexDirection: "column",
    gap: 18,
    marginTop: 18,
  },
  buttonCall: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColor.primary,
    borderRadius: 8,
    zIndex: 999,
    gap: 5,
    paddingVertical: 10,
  },
  buttonText: {
    color: AppColor.white,
  },
  textInput: {
    color: "#000000",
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

export default Chat;
