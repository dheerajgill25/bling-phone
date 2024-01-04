import React, { useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Image,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { AppColor } from "../../theme/AppColor";
import AppText from "../../components/UI/AppText";
import { auth } from "../../util/auth";
import { useSelector } from "react-redux";
import { State, appDispatch } from "../../store/app";
import DocumentPicker from "react-native-document-picker";
import EmojiSelector from "react-native-emoji-selector";
import { Modal } from "react-native-paper";
import Icon from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { useIsFocused } from "@react-navigation/native";
import { setPersonChatList } from "../../store/ChatList";
const ChatSupport = ({ route }: any) => {
  let { personChatList, totalRows } = useSelector(
    (state: State) => state?.chatListSlice?.personChatData
  );
  const isChatLoader = useSelector(
    (state: State) => state?.chatListSlice?.isChatLoader
  );
  const phoneNumber = useSelector(
    (state: State) => state.callHistory?.phoneNumber
  );

  const flatListRef = useRef<FlatList>(null);
  const data = route.params.data;
  const [currentPage, setCurrentPage] = useState(0);
  const onEndReachedCalledDuringMomentum = useRef(true);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectImage] = useState("");
  const isFocus = useIsFocused();
  useEffect(() => {
    auth.getChatDetails(
      data?.clientId,
      data?.profileIds,
      data?.id,
      currentPage
    );
    setShowImageModal(false);
    setSelectImage("");
    return () => {
      appDispatch(
        setPersonChatList({ personChatList: [], totalRows: 0, currentPage: 0 })
      );
    };
  }, [isFocus]);
  useEffect(() => {
    if (data && data?.newMsgCount > 0 && !data?.seen) {
      auth.doSeenMessage(data?.id);
    }
  }, [data]);
  useEffect(() => {
    setCurrentPage(0);
  }, []);
  const [text, setText] = useState<any>();
  const userName = data?.userId;

  const pickDocument = async () => {
    try {
      const result: any = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
      });
      let document = {
        uri: result[0].uri,
        type: result[0].type,
        name: result[0].name,
      };
      if (result[0]) {
        auth.sendFile(
          data?.profileIds,
          phoneNumber?.blingPhoneNumber,
          document,
          data?.clientId,
          userName,
          data?.id,
          currentPage
        );
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        // User cancelled the document picker
      } else {
        throw err;
      }
    }
  };
  const onEndReachedHandler = ({}) => {
    if (!onEndReachedCalledDuringMomentum.current) {
      let _currentPage = currentPage;
      if (_currentPage < totalRows) {
        _currentPage = _currentPage + 1;
        auth.getChatDetails(
          data?.clientId,
          data?.profileIds,
          data?.id,
          _currentPage
        );
        setCurrentPage(_currentPage);
        onEndReachedCalledDuringMomentum.current = true;
      }
    }
  };
  const renderFooter = () => {
    if (!isChatLoader) return null;
    return (
      <View style={{ paddingVertical: 10 }}>
        <ActivityIndicator size={"small"} />
      </View>
    );
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.select({ ios: 120, android: 500 })}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={[styles.container]}>
          <FlatList
            bounces={false}
            inverted
            scrollEventThrottle={16}
            onEndReachedThreshold={0.2}
            ref={flatListRef}
            onMomentumScrollBegin={() => {
              onEndReachedCalledDuringMomentum.current = false;
            }}
            data={personChatList}
            renderItem={({ item }) => {
              return (
                <>
                  {item?.status === "incoming" ? (
                    <View style={styles.chatLeftWrap}>
                      <View style={styles.chatTextLeftWrap}>
                        {item?.textType === "SMS" && (
                          <AppText style={styles.chatText}>
                            {item?.message}
                          </AppText>
                        )}
                        {item?.textType === "MMS" && (
                          <TouchableOpacity
                            onPress={() => {
                              setSelectImage(
                                item?.message?.split("|")[1]?.trim()
                              );
                              setShowImageModal(true);
                            }}
                          >
                            <Image
                              source={{
                                uri: item?.message.split("|")[1].trim(),
                              }}
                              style={{ width: 250, height: 250 }}
                            />
                          </TouchableOpacity>
                        )}
                      </View>

                      <AppText style={styles.timeText}>
                        {`Message sent ${new Date(
                          data?.createdDate
                        ).toLocaleString("en-US", {
                          hour: "numeric",
                          minute: "numeric",
                          hour12: true,
                        })}`}
                      </AppText>
                    </View>
                  ) : (
                    <>
                      <View style={styles.chatRightWrap}>
                        <View style={[styles.chatTextWrap]}>
                          {item?.textType === "SMS" && (
                            <AppText style={styles.chatRightText}>
                              {item?.message}
                            </AppText>
                          )}
                          {item?.textType === "MMS" && (
                            <>
                              <TouchableOpacity
                                onPress={() => {
                                  setSelectImage(
                                    item?.message?.split("|")[1]?.trim()
                                  );
                                  setShowImageModal(true);
                                }}
                              >
                                <Image
                                  source={{
                                    uri: item?.message.split("|")[1].trim(),
                                  }}
                                  style={{ width: 250, height: 250 }}
                                />
                              </TouchableOpacity>
                            </>
                          )}
                        </View>

                        <AppText style={styles.timeText}>
                          {`Message sent ${new Date(
                            item?.createdDate
                          ).toLocaleString("en-US", {
                            hour: "numeric",
                            minute: "numeric",
                            hour12: true,
                          })}`}
                        </AppText>
                      </View>
                    </>
                  )}
                </>
              );
            }}
            keyExtractor={(item, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews
            onEndReached={onEndReachedHandler}
            ListFooterComponent={renderFooter}
            ListFooterComponentStyle={{ marginTop: 20 }}
          />
        </SafeAreaView>
        <View style={styles.inputContainer}>
          <View style={styles.leftWrap}>
            <TouchableOpacity onPress={pickDocument}>
              <Icon name="attach-sharp" size={26} color={"gray"} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <MaterialIcons name="insert-emoticon" size={26} color={"gray"} />
            </TouchableOpacity>
          </View>

          <View style={styles.textInput}>
            <TextInput
              placeholder="Type a message"
              style={styles.textInputinner}
              placeholderTextColor={AppColor.textSecondary}
              onChangeText={(text: any) => {
                setText(text);
                setShowEmojiPicker(false);
              }}
              value={text}
            />
            <TouchableOpacity
              onPress={() => {
                if (text) {
                  auth.sendMessage(
                    data?.profileIds,
                    phoneNumber?.blingPhoneNumber,
                    text,
                    data?.clientId,
                    userName,
                    data?.id,
                    currentPage
                  );
                  setText("");
                }
              }}
            >
              <Icon name="send-outline" size={20} color={"#4e3896"} />
              {/* <Image style={styles.sendImage} source={Send} /> */}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {showEmojiPicker && (
        <EmojiSelector
          onEmojiSelected={(emoji) => {
            setText(emoji);
            setShowEmojiPicker(false);
          }}
        />
      )}
      <Modal
        visible={showImageModal}
        onDismiss={() => setShowImageModal(false)}
        contentContainerStyle={{
          backgroundColor: "white",
          padding: 20,
          marginHorizontal: 20,
          borderRadius: 20,
        }}
      >
        <Image
          source={{
            uri: selectedImage,
          }}
          style={{
            width: Dimensions.get("screen").width * 0.7,
            height: Dimensions.get("screen").height * 0.5,
            resizeMode: "contain",
          }}
        />
      </Modal>
    </>
  );
};

export default ChatSupport;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
  },
  column: {
    flex: 1,
    paddingVertical: 10,
  },
  dateWrap: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 14,
  },
  chatLeftWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    marginTop: 20,
    marginHorizontal: 10,
  },
  timeText: {
    color: "#838383",
    fontSize: 12,
    marginTop: 3,
  },
  chatRightWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",

    marginTop: 20,
    marginHorizontal: 10,
  },

  image: {
    width: 26,
    height: 27,
    marginRight: 10,
  },
  gallery: {
    width: 20,
    height: 25,
    marginRight: 10,
  },
  chatTextLeftWrap: {
    backgroundColor: "#F5F5F5",
    borderTopLeftRadius: 33.11,
    borderTopRightRadius: 33.11,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 33.11,
    maxWidth: 300,
    padding: 17,
  },
  chatTextWrap: {
    backgroundColor: AppColor.primary,
    borderTopLeftRadius: 33.11,
    borderTopRightRadius: 33.11,
    borderBottomLeftRadius: 33.11,
    borderBottomRightRadius: 0,
    maxWidth: 300,
    padding: 17,
  },

  chatText: {
    color: "#000",
    fontSize: 15,
    fontWeight: "400",
    lineHeight: 26,
  },
  chatRightText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "400",
    lineHeight: 26,
  },
  dateText: {
    color: "#838383",
    fontSize: 14,
    fontWeight: "400",
  },
  mainContent: {},
  inputContainer: {
    backgroundColor: "#fff",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(223, 223, 223, 0.87)",
    paddingRight: 24,
    paddingVertical: 20,
  },
  textInput: {
    backgroundColor: "transparent",
    color: "#000",
    borderWidth: 3,
    borderColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingVertical: Platform.OS == "ios" ? 8 : 0,
    borderRadius: 20,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  textInputinner: {
    backgroundColor: "transparent",
    outline: "none",
    borderWidth: 0,
    borderColor: "transparent",
    flex: 1,
  },
  sendImage: {
    height: 24,
    width: 24,
    resizeMode: "cover",
  },
  leftWrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },
});
