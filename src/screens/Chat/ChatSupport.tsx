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
  Linking,
  TouchableWithoutFeedback,
  Keyboard,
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
import * as ImagePicker from "react-native-image-picker";
import RNFetchBlob from "rn-fetch-blob";
import ChatHeader from "../../components/Header";
import { showToast } from "../../store/toast";
import {
  NotificationWillDisplayEvent,
  OneSignal,
} from "react-native-onesignal";
import socketService from "../../service/socketService";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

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
  const userData = useSelector((state: State) => state.appUser.userData);
  const headerData = useSelector(
    (state: State) => state.chatListSlice.headerData
  );
  const flatListRef = useRef<FlatList>(null);
  let data = headerData;
  const [currentPage, setCurrentPage] = useState(0);
  const onEndReachedCalledDuringMomentum = useRef(true);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showFileModal, setShowFileModal] = useState(false);
  const [selectedImage, setSelectImage] = useState("");
  const [chooseType, setChooseType] = useState(false);
  const [file, setFile] = useState<any>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const isFocus = useIsFocused();
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState<any>("");
  const [inputHeight, setInputHeight] = useState(40);
  useEffect(() => {
    getChats();
    setShowImageModal(false);
    setSelectImage("");
    return () => {
      appDispatch(
        setPersonChatList({ personChatList: [], totalRows: 0, currentPage: 0 })
      );
      setShowImageModal(false);
      setText("");
      setSelectImage("");
      Keyboard.dismiss();
    };
  }, [isFocus, data]);
  const getChats = () => {
    if (data?.clientId && data.profileIds && data.id) {
      // auth.getChatDetails(
      //   data?.clientId,
      //   data?.profileIds,
      //   data?.id,
      //   currentPage
      // );
    }
  };
  useEffect(() => {
    if (
      personChatList &&
      personChatList?.some((element) => element?.newMessage)
    ) {
      auth.doSeenMessage(data?.id);
    }
  }, [personChatList]);

  // useEffect(() => {
  //   SocketService.connect(() => {
  //     socketService.on("chat_message", (data) => {
  //       // ✅ explanation: handles incoming chat messages pushed from the server
  //       updateChatList(data); // update Redux store or local state
  //     });
  
  //     socketService.on("conversation_update", (summary) => {
  //       // ✅ explanation: updates summary view (like message list)
  //       refreshChatSummary();
  //     });
  //   });
  // }, []);
  useEffect(() => {
    OneSignal.Notifications.addEventListener(
      "foregroundWillDisplay",
      async (notificationReceivedEvent: NotificationWillDisplayEvent) => {
        const notification = notificationReceivedEvent.getNotification() as any;

        appDispatch(showToast({ message: notification.body, visible: true }));
        if (notification?.additionalData?.name === "TEXT_MESSAGE") {
          getChats();
        }
      }
    );
  }, []);
  useEffect(() => {
    setCurrentPage(0);
  }, []);
  const userName = data?.userId;

  const pickDocument = async () => {
    try {
      setChooseType(false);
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
      });
      let document: any = {
        uri: result[0].uri,
        type: result[0].type,
        name: result[0].name,
        size: result[0].size,
      };

      if (document?.size > MAX_FILE_SIZE) {
        appDispatch(
          showToast({
            message:
              "File size exceeds the 5 MB limit. Please choose a smaller file.",
            visible: true,
          })
        );

        return;
      }

      if (document) {
        setFile(document);
        setShowFileModal(true);
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        // User cancelled the document picker
      } else {
        throw err;
      }
    }
  };
  const pickImage = async () => {
    setChooseType(false);
    const result = await ImagePicker.launchImageLibrary({
      mediaType: "photo",
      includeBase64: false,
    });
    if (result && result.assets && result.assets.length > 0) {
      let document: any = {
        uri: result.assets[0].uri,
        type: result.assets[0].type,
        name: result.assets[0].fileName,
        size: result.assets[0].fileSize,
      };

      if (document?.size > MAX_FILE_SIZE) {
        appDispatch(
          showToast({
            message:
              "File size exceeds the 5 MB limit. Please choose a smaller file.",
            visible: true,
          })
        );
        return;
      }

      if (document) {
        setFile(document);
        setShowFileModal(true);
      }
    }
  };
  const sendFile = () => {
    setLoading(true);
    auth.sendFile(
      data?.profileIds,
      userData?.phoneNumber,
      file,
      data?.clientId,
      userName,
      data?.id,
      currentPage,
      (success) => {
        if (success) {
          setTimeout(() => {
            setLoading(false);
          }, 1500);
        } else {
          setLoading(false);
        }
      }
    );
    setFile(null);
    setShowFileModal(false);
  };
  const onEndReachedHandler = ({}) => {
    if (!onEndReachedCalledDuringMomentum.current) {
      let _currentPage = currentPage;
      if (_currentPage < totalRows) {
        _currentPage = _currentPage + 1;
        // auth.getChatDetails(
        //   data?.clientId,
        //   data?.profileIds,
        //   data?.id,
        //   _currentPage
        // );
        setCurrentPage(_currentPage);
        onEndReachedCalledDuringMomentum.current = true;
      }
    }
  };

  function getFileExtension(filename: string): string | null {
    const lastDotIndex = filename.lastIndexOf(".");
    if (lastDotIndex === -1) {
      return null; // No extension found
    }

    const extension = filename.slice(lastDotIndex + 1);
    return extension.toLowerCase();
  }
  function isPDF(filename: string): boolean {
    const extension = getFileExtension(filename);
    return extension === "pdf";
  }

  const downloadFile = async (url: string, fileName: string) => {
    try {
      setImageLoading(true);
      const dirs = RNFetchBlob.fs.dirs;
      const path = Platform.OS === "ios" ? dirs.DocumentDir : dirs.DownloadDir;
      const filePath = `${path}/${fileName}`;

      const response = await RNFetchBlob.config({
        fileCache: true,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          path: filePath,
          description: "Downloading file",
        },
      }).fetch("GET", url);
      setShowImageModal(false);
      setSelectImage("");
      console.log("File downloaded to:", filePath);
    } catch (error) {
      setImageLoading(true);
      console.error("Error downloading file:", error);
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
          <ChatHeader />
          <FlatList
            inverted={true}
            bounces={false}
            scrollEventThrottle={16}
            onEndReachedThreshold={0.2}
            ref={flatListRef}
            onMomentumScrollBegin={() => {
              onEndReachedCalledDuringMomentum.current = false;
            }}
            keyboardShouldPersistTaps="handled"
            data={personChatList}
            onTouchStart={() => {
              setChooseType(false);
            }}
            renderItem={({ item, index }) => {
              return (
                <>
                  {data && data.username == "WEB CHAT" && index < 1 && (
                    <AppText style={styles.text}>
                      New web chat request to know more about the company
                    </AppText>
                  )}
                  {item?.status === "incoming" ? (
                    <View style={styles.chatLeftWrap}>
                      <View
                        style={[
                          styles.chatTextLeftWrap,
                          data && data.username == "WEB CHAT" && styles.blueBg,
                        ]}
                      >
                        {item?.textType === "SMS" && (
                          <React.Fragment>
                            {data.username == "WEB CHAT" ? (
                              <AppText style={styles.whiteColor}>
                                {item?.message}
                              </AppText>
                            ) : (
                              <AppText style={styles.chatText}>
                                {item?.message}
                              </AppText>
                            )}
                          </React.Fragment>
                        )}
                        {item?.textType === "MMS" && (
                          <React.Fragment>
                            <TouchableOpacity
                              onPress={() => {
                                setImageLoading(true);
                                setSelectImage(
                                  item?.message?.split("|")[1]?.trim()
                                );
                                setShowImageModal(true);
                              }}
                            >
                              {!isPDF(item?.message?.split("|")[1]?.trim()) ? (
                                <Image
                                  source={{
                                    uri: item?.message?.split("|")[1]?.trim(),
                                  }}
                                  style={{ height: 100, width: 100 }}
                                />
                              ) : (
                                <AppText style={styles.view}>
                                  View{" "}
                                  {!isPDF(item?.message?.split("|")[1]?.trim())
                                    ? "Image"
                                    : "Document"}
                                </AppText>
                              )}
                            </TouchableOpacity>
                          </React.Fragment>
                        )}
                      </View>

                      <AppText style={styles.timeText}>
                        {`${new Date(item?.createdDate).toLocaleString(
                          "en-US",
                          {
                            day: "numeric",
                            month: "short",
                            hour: "numeric",
                            minute: "numeric",
                            hour12: true,
                          }
                        )}`}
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
                                  if (
                                    isPDF(item?.message?.split("|")[1]?.trim())
                                  )
                                    Linking.openURL(
                                      item?.message?.split("|")[1]?.trim()
                                    );
                                  setImageLoading(true);
                                  setSelectImage(
                                    item?.message?.split("|")[1]?.trim()
                                  );
                                  setShowImageModal(true);

                                  // setShowImageModal(true);
                                }}
                              >
                                {!isPDF(
                                  item?.message?.split("|")[1]?.trim()
                                ) ? (
                                  <Image
                                    source={{
                                      uri: item?.message?.split("|")[1]?.trim(),
                                    }}
                                    style={{ height: 100, width: 100 }}
                                  />
                                ) : (
                                  <AppText style={styles.view}>
                                    View{" "}
                                    {!isPDF(
                                      item?.message?.split("|")[1]?.trim()
                                    )
                                      ? "Image"
                                      : "Document"}
                                  </AppText>
                                )}
                              </TouchableOpacity>
                            </>
                          )}
                        </View>

                        <AppText style={styles.timeText}>
                          {`${new Date(item?.createdDate).toLocaleString(
                            "en-US",
                            {
                              day: "numeric",
                              month: "short",
                              hour: "numeric",
                              minute: "numeric",
                              hour12: true,
                            }
                          )}`}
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
          {loading && <ActivityIndicator size={20} color={AppColor.primary} />}
        </SafeAreaView>
        {chooseType && (
          <View style={styles.absoluteBox}>
            <TouchableOpacity onPress={pickDocument} style={styles.button}>
              <AppText style={styles.buttonText}>Document</AppText>
            </TouchableOpacity>
            <TouchableOpacity onPress={pickImage} style={styles.button}>
              <AppText style={styles.buttonText}>Gallery</AppText>
            </TouchableOpacity>
          </View>
        )}
        <TouchableWithoutFeedback onPress={() => setChooseType(false)}>
          <View style={styles.inputContainer}>
            <View style={styles.leftWrap}>
              <TouchableOpacity
                style={{ position: "relative" }}
                onPress={() => {
                  setShowEmojiPicker(false);
                  setChooseType(!chooseType);
                  Keyboard.dismiss();
                }}
              >
                <Icon name="attach-sharp" size={26} color={"gray"} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setShowEmojiPicker(!showEmojiPicker);
                  setChooseType(false);
                  Keyboard.dismiss();
                }}
              >
                <MaterialIcons
                  name="insert-emoticon"
                  size={26}
                  color={"gray"}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.textInput}>
              <TextInput
                placeholder="Type a message"
                style={[
                  styles.textInputinner,
                  {
                    minHeight: 40,
                    zIndex: 9999,
                    height: inputHeight,
                    maxHeight: 80,
                  },
                ]}
                placeholderTextColor={AppColor.textSecondary}
                onChangeText={(text: any) => {
                  setText(text);
                }}
                value={text}
                multiline={true}
                onFocus={() => {
                  setShowEmojiPicker(false);
                  setChooseType(false);
                }}
                onContentSizeChange={(e) => {
                  const {
                    nativeEvent: {
                      contentSize: { height },
                    },
                  } = e;
                  setInputHeight(height);
                }}
              />
            </View>
            <TouchableOpacity
              style={styles.sendBtn}
              onPress={() => {
                if (text) {
                  auth.sendMessage(
                    data?.profileIds,
                    userData?.phoneNumber,
                    text,
                    data?.clientId,
                    userName,
                    data?.id,
                    currentPage,
                    false,
                    () => {
                      getChats();
                    }
                  );
                  setText("");
                }
              }}
            >
              <Icon
                name="send-outline"
                size={20}
                color={"#fff"}
                style={{ transform: [{ rotate: "-45deg" }], marginTop: -2 }}
              />
            </TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>
        {showEmojiPicker && (
          <EmojiSelector
            onEmojiSelected={(emoji) =>
              setText((prev: string | any[]) => prev.concat(emoji))
            }
            showSearchBar={false}
            shouldInclude={(e) => true}
          />
        )}
      </KeyboardAvoidingView>
      <Modal
        visible={showImageModal}
        onDismiss={() => {
          setShowImageModal(false);
          setImageLoading(true);
        }}
        contentContainerStyle={{
          backgroundColor: "white",
          padding: 20,
          marginHorizontal: 10,
          borderRadius: 20,
          position: "relative",
        }}
      >
        <TouchableOpacity
          style={{
            position: "absolute",
            right: 10,
            zIndex: 999,
            top: 0,
            paddingVertical: 10,
          }}
          onPress={() => {
            setShowImageModal(false);
            setImageLoading(true);
          }}
        >
          <Icon
            name="close-circle-outline"
            size={23}
            color={AppColor.primary}
          />
        </TouchableOpacity>
        <Image
          source={{
            uri: selectedImage,
          }}
          style={{
            width: "100%",
            height: Dimensions.get("screen").height * 0.76,
            resizeMode: "cover",
            position: "relative",
          }}
          onLoadEnd={() => {
            setImageLoading(false);
          }}
        />
        {imageLoading && (
          <View style={styles.imageLoading}>
            <ActivityIndicator animating={imageLoading} color="#4e3896" />
          </View>
        )}

        {!imageLoading && (
          <View style={styles.downloadWrap}>
            <TouchableOpacity
              onPress={() =>
                downloadFile(
                  selectedImage,
                  `${new Date().getMilliseconds()}.${
                    isPDF(selectedImage) ? "pdf" : "png"
                  }`
                )
              }
              style={styles.downloadButton}
            >
              <Icon name="download" size={35} color={"#4e3896"} />
            </TouchableOpacity>
          </View>
        )}
      </Modal>
      <Modal
        visible={showFileModal}
        onDismiss={() => setShowFileModal(false)}
        contentContainerStyle={{
          backgroundColor: "white",
          padding: 20,
          marginHorizontal: 20,
          borderRadius: 20,
        }}
      >
        <TouchableOpacity
          style={{
            position: "absolute",
            right: 10,
            zIndex: 999,
            top: 0,
            paddingVertical: 10,
          }}
          onPress={() => setShowFileModal(false)}
        >
          <Icon
            name="close-circle-outline"
            size={23}
            color={AppColor.primary}
          />
        </TouchableOpacity>
        <Image
          source={{
            uri: file?.uri,
          }}
          style={{
            width: "100%",
            height: Dimensions.get("screen").height * 0.5,
            resizeMode: "cover",
            marginTop: 20,
          }}
        />
        <TouchableOpacity onPress={sendFile} style={styles.sendButton}>
          <Icon name="send-outline" size={25} color={"#4e3896"} />
        </TouchableOpacity>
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
    borderRadius: 8,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
    position: "relative",
    overflow: "hidden",
    zIndex: 99999,
  },
  sendBtn: {
    backgroundColor: AppColor.primary,
    padding: 10,
    borderRadius: 8,
    marginLeft: 5,
  },
  textInputinner: {
    backgroundColor: "transparent",
    borderWidth: 0,
    borderColor: "transparent",
    color: "black",
    paddingVertical: 0,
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
  absoluteBox: {
    position: "absolute",
    bottom: 60,
    left: 20,
    backgroundColor: "#4e3896",
    zIndex: 999999,
    elevation: 11,
    padding: 10,
    width: 240,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  button: {
    padding: 10,
    marginHorizontal: 5,
  },
  buttonText: {
    color: "white",
  },
  sendButton: {
    marginTop: 20,
    alignSelf: "center",
    backgroundColor: "#4e389630",
    padding: 10,
    elevation: 5,
    borderRadius: 50,
  },
  downloadWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  downloadButton: {
    backgroundColor: "white",
    height: 60,
    width: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  view: {
    color: "#fff",
    textDecorationLine: "underline",
  },
  imageView: {
    color: "#000",
    textDecorationLine: "underline",
  },
  imageLoading: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    opacity: 0.7,
    justifyContent: "center",
    alignItems: "center",
  },
  blueBg: {
    backgroundColor: "#4122a0",
  },
  whiteColor: {
    fontSize: 15,
    fontWeight: "400",
    lineHeight: 26,
    color: "#fff",
  },
  text: {
    color: "black",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    textAlign: "center",
    fontSize: 14,
    marginBottom: 8,
    textAlignVertical: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
});
