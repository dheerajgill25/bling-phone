// Imports.
import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Image,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Linking,
} from "react-native";
import { Modal } from "react-native-paper";
import Icon from "react-native-vector-icons/Ionicons";
import EvilIcons from "react-native-vector-icons/EvilIcons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import EmojiSelector from "react-native-emoji-selector";
import ViberChatHeader from "../../components/ViberChatHeader";
import { useViberSupport } from "./hook/useViberSupport";
import { styles } from "./hook/ViberSupport.styles";
import AppText from "../../components/UI/AppText";
import AppButton from "../../components/UI/AppButton";
import InAppBrowser from "react-native-inappbrowser-reborn";
import { AppColor } from "../../theme/AppColor";
import Video from "react-native-video";
import RNFetchBlob from "rn-fetch-blob";

const ViberSupport = ({ route }: any) => {
  const [showSecureModal, setShowSecureModal] = useState(false);

  const [mmsFileTypes, setMmsFileTypes] = useState<{ [key: string]: string }>(
    {}
  );
  const [loadingFileTypes, setLoadingFileTypes] = useState<{
    [key: string]: boolean;
  }>({});

  const [showMediaModal, setShowMediaModal] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState("");
  const [selectedMediaType, setSelectedMediaType] = useState<
    "image" | "video" | null
  >(null);

  const {
    personViberList,
    isViberLoader,
    showEmojiPicker,
    showFileModal,
    chooseType,
    file,
    imageLoading,
    loading,
    text,
    inputHeight,
    flatListRef,
    onEndReachedCalledDuringMomentum,
    getFileType,
    getMmsUrl,
    shouldShowDateSeparator,
    formatDateSeparator,
    formatMessageTime,
    pickDocument,
    pickImage,
    sendFile,
    onEndReachedHandler,
    downloadFile,
    handleEmojiToggle,
    handleSendMessage,
    setShowEmojiPicker,
    setShowFileModal,
    setChooseType,
    setText,
    setInputHeight,
    setImageLoading,
  } = useViberSupport(route);

  useEffect(() => {
    const detectFileTypes = async () => {
      const mmsMessages = personViberList.filter(
        (item) => item?.status === "incoming_MMS"
      );

      for (const item of mmsMessages) {
        const mmsUrl = getMmsUrl(item.message);
        if (mmsUrl && !mmsFileTypes[mmsUrl] && !loadingFileTypes[mmsUrl]) {
          setLoadingFileTypes((prev) => ({ ...prev, [mmsUrl]: true }));
          try {
            const detectedType = await getFileType(mmsUrl);
            setMmsFileTypes((prev) => ({ ...prev, [mmsUrl]: detectedType }));
          } catch (error) {
            setMmsFileTypes((prev) => ({ ...prev, [mmsUrl]: "unknown" }));
          } finally {
            setLoadingFileTypes((prev) => ({ ...prev, [mmsUrl]: false }));
          }
        }
      }
    };

    if (personViberList.length > 0) {
      detectFileTypes();
    }
  }, [personViberList]);

  const openFileInBrowser = async (url: string) => {
    try {
      if (await InAppBrowser.isAvailable()) {
        const result = await InAppBrowser.open(url, {
          // iOS Properties
          dismissButtonStyle: "cancel",
          preferredBarTintColor: AppColor.primary,
          preferredControlTintColor: "white",
          readerMode: false,
          animated: true,
          modalPresentationStyle: "fullScreen",
          modalTransitionStyle: "coverVertical",
          modalEnabled: true,
          enableBarCollapsing: false,
          // Android Properties
          showTitle: true,
          toolbarColor: AppColor.Magnolia,
          secondaryToolbarColor: AppColor.Charcoal,
          navigationBarColor: AppColor.Charcoal,
          navigationBarDividerColor: "white",
          enableUrlBarHiding: true,
          enableDefaultShare: true,
          forceCloseOnRedirection: false,
          animations: {
            startEnter: "slide_in_right",
            startExit: "slide_out_left",
            endEnter: "slide_in_left",
            endExit: "slide_out_right",
          },
        });
      } else {
        // Fallback to external browser
        Linking.openURL(url);
      }
    } catch (error) {
      console.error("Error opening file in browser:", error);
      downloadFile(url, `${new Date().getTime()}.pdf`);
    }
  };

  const renderMessageWithLinks = (message: string) => {
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const parts = message.split(urlPattern);

    return parts.map((part, index) => {
      if (part.match(urlPattern)) {
        return (
          <AppText
            key={index}
            style={[styles.chatText, styles.linkText]}
            onPress={() => openFileInBrowser(part)}
          >
            {part}
          </AppText>
        );
      }
      return (
        <AppText key={index} style={styles.chatText}>
          {part}
        </AppText>
      );
    });
  };
  const renderSecureBanner = () => (
    <TouchableOpacity
      onPress={() => setShowSecureModal(true)}
      style={styles.secureBanner}
    >
      <EvilIcons
        name="lock"
        size={20}
        color="#65676B"
        style={styles.lockIcon}
      />
      <AppText style={styles.secureBannerText}>
        This business uses a secure service from Meta to manage this chat. Tap
        to learn more.
      </AppText>
    </TouchableOpacity>
  );
  const renderFooter = () => {
    if (!isViberLoader) return null;
    return (
      <View style={{ paddingVertical: 10 }}>
        <ActivityIndicator size={"small"} />
      </View>
    );
  };

  const renderMMSContent = (fileType: string, url: string) => {
    switch (fileType) {
      case "image":
        return (
          <Image
            source={{ uri: url }}
            style={{
              height: 100,
              width: 150,
              borderRadius: 8,
            }}
            resizeMode="cover"
          />
        );

      case "video":
        return (
          <View style={styles.videoContainer}>
            <Video
              source={{ uri: url }}
              style={styles.videoThumbnail}
              paused={true}
              resizeMode="cover"
            />
            <View style={styles.playIconContainer}>
              <Icon name="play-circle" size={24} color="white" />
            </View>
          </View>
        );

      case "pdf":
        return (
          <View style={styles.mmsFileButton}>
            <View style={styles.mmsFileIconContainer}>
              <Icon name="document-attach" size={24} color={AppColor.primary} />
            </View>
            <AppText style={styles.mmsFileButtonText}>MMS File</AppText>
            <Icon
              name="download-outline"
              size={18}
              color={AppColor.Independence}
              style={styles.downloadIcon}
            />
          </View>
        );

      case "document":
        return (
          <View style={styles.mmsFileButton}>
            <View style={styles.mmsFileIconContainer}>
              <Icon name="document-attach" size={24} color={AppColor.primary} />
            </View>
            <AppText style={styles.mmsFileButtonText}>MMS File</AppText>
            <Icon
              name="download-outline"
              size={18}
              color={AppColor.Independence}
              style={styles.downloadIcon}
            />
          </View>
        );

      default:
        return (
          <View style={styles.mmsFileButton}>
            <View style={styles.mmsFileIconContainer}>
              <Icon name="document-attach" size={24} color={AppColor.primary} />
            </View>
            <AppText style={styles.mmsFileButtonText}>MMS File</AppText>
            <Icon
              name="download-outline"
              size={18}
              color={AppColor.Independence}
              style={styles.downloadIcon}
            />
          </View>
        );
    }
  };

  const handleMMSClick = async (url: string, fileType: string) => {
    try {
      switch (fileType) {
        case "image":
          setImageLoading(true);
          setSelectedMedia(url);
          setSelectedMediaType("image");
          setShowMediaModal(true);
          break;

        case "video":
          setSelectedMedia(url);
          setSelectedMediaType("video");
          setShowMediaModal(true);
          break;

        default:
          // For documents and unknown types, open in browser
          await openFileInBrowser(url);
          break;
      }
    } catch (error) {
      console.error("Error handling MMS click:", error);
      downloadFile(url, `MMS_${new Date().getTime()}`);
    }
  };

  // Update handleImageModalClose to handleMediaModalClose
  const handleMediaModalClose = () => {
    setShowMediaModal(false);
    setImageLoading(true);
    setSelectedMedia("");
    setSelectedMediaType(null);
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.select({ ios: 120, android: 500 })}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={[styles.container]}>
          <ViberChatHeader />
          {renderSecureBanner()}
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
            data={personViberList}
            extraData={personViberList}
            onTouchStart={() => {
              setChooseType(false);
            }}
            renderItem={({ item, index }) => {
              const previousItem = personViberList[index - 1];
              const nextItem = personViberList[index + 1];
              const isLastItem = index === personViberList.length - 1;

              const showDateSeparator = shouldShowDateSeparator(
                item,
                previousItem,
                nextItem,
                isLastItem
              );

              const mmsUrl = getMmsUrl(item?.message);
              const fileType = mmsFileTypes[mmsUrl] || "unknown";
              const isLoadingFileType = loadingFileTypes[mmsUrl] || false;

              // Show loading indicator while detecting file type
              if (isLoadingFileType) {
                return (
                  <View style={styles.chatLeftWrap}>
                    <View
                      style={[styles.chatTextLeftWrap, styles.mmsContainer]}
                    >
                      <View style={styles.mmsFileIconContainer}>
                        <ActivityIndicator
                          size="small"
                          color={AppColor.primary}
                        />
                        <AppText style={styles.mmsFileButtonText}>
                          Loading...
                        </AppText>
                      </View>
                      <AppText style={styles.timeText}>
                        {formatMessageTime(item?.createdDate)}
                      </AppText>
                    </View>
                  </View>
                );
              }

              // Use fileType in your rendering logic
              const messageContent = (
                <>
                  {item?.status === "incoming_MMS" ? (
                    <View style={styles.chatLeftWrap}>
                      <View
                        style={[styles.chatTextLeftWrap, styles.mmsContainer]}
                      >
                        <TouchableOpacity
                          onPress={() => handleMMSClick(mmsUrl, fileType)}
                          style={styles.mmsFileButton}
                        >
                          {renderMMSContent(fileType, mmsUrl)}
                        </TouchableOpacity>
                        <AppText style={styles.timeText}>
                          {formatMessageTime(item?.createdDate)}
                        </AppText>
                      </View>
                    </View>
                  ) : item?.status === "incoming" ? (
                    <View style={styles.chatLeftWrap}>
                      <View style={[styles.chatTextLeftWrap]}>
                        <AppText style={styles.chatText}>
                          {renderMessageWithLinks(item?.message)}
                        </AppText>

                        <AppText style={styles.timeText}>
                          {formatMessageTime(item?.createdDate)}
                        </AppText>
                      </View>
                    </View>
                  ) : (
                    <>
                      <View style={styles.chatRightWrap}>
                        <View style={[styles.chatTextWrap]}>
                          <AppText style={styles.chatRightText}>
                            {renderMessageWithLinks(item?.message)}
                          </AppText>

                          <View style={styles.timeContainer}>
                            <AppText style={styles.timeText}>
                              {formatMessageTime(item?.createdDate)}
                            </AppText>
                          </View>
                        </View>
                      </View>
                    </>
                  )}
                </>
              );

              return (
                <>
                  {messageContent}
                  {showDateSeparator && (
                    <View style={styles.dateSeparator}>
                      <AppText style={styles.dateSeparatorText}>
                        {formatDateSeparator(item.createdDate)}
                      </AppText>
                    </View>
                  )}
                </>
              );
            }}
            keyExtractor={(item, i) => `${i + item?.id}_chat+${i}`}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews
            onEndReached={onEndReachedHandler}
            ListHeaderComponent={renderFooter}
            ListHeaderComponentStyle={{ marginTop: 10 }}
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
            <View style={styles.textInput}>
              <TouchableOpacity onPress={handleEmojiToggle}>
                <MaterialIcons
                  name="insert-emoticon"
                  size={18}
                  color={"gray"}
                />
              </TouchableOpacity>
              <TextInput
                placeholder="Write A Message..."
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
                onChangeText={setText}
                value={text}
                multiline={true}
                onFocus={() => {
                  setShowEmojiPicker(false);
                  setChooseType(false);
                }}
                onContentSizeChange={(e) => {
                  const { height } = e.nativeEvent.contentSize;
                  setInputHeight(height);
                }}
              />
            </View>
            <TouchableOpacity
              style={styles.sendBtn}
              onPress={handleSendMessage}
            >
              <Icon
                name="send-outline"
                size={20}
                color={AppColor.white}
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
        <Modal
          visible={showSecureModal}
          onDismiss={() => setShowSecureModal(false)}
          style={styles.bottomModal}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={styles.modalBackdrop}
              onPress={() => setShowSecureModal(false)}
              activeOpacity={1}
            />
            <View style={styles.secureModalContent}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>Secure Messaging</AppText>
                <TouchableOpacity onPress={() => setShowSecureModal(false)}>
                  <Icon name="close" size={24} color={AppColor.Charcoal} />
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <EvilIcons
                  name="lock"
                  size={48}
                  color={AppColor.primary}
                  style={styles.modalIcon}
                />
                <AppText style={styles.modalSubtitle}>
                  End-to-end encrypted
                </AppText>
                <AppText style={styles.modalDescription}>
                  Your messages are secured with end-to-end encryption. This
                  means your messages are private and can only be read by you
                  and the recipient.
                </AppText>
                <AppText style={styles.modalDescription}>
                  Meta provides the secure messaging service for this business
                  chat.
                </AppText>

                <AppButton
                  label="Learn More"
                  variant="fill"
                  onPress={() =>
                    openFileInBrowser("https://www.viber.com/en/security/")
                  }
                />
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
      <Modal
        visible={showMediaModal}
        onDismiss={handleMediaModalClose}
        contentContainerStyle={{
          backgroundColor: AppColor.white,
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
          onPress={handleMediaModalClose}
        >
          <Icon
            name="close-circle-outline"
            size={23}
            color={AppColor.primary}
          />
        </TouchableOpacity>

        {selectedMedia && selectedMediaType === "image" && (
          <Image
            source={{ uri: selectedMedia }}
            style={{
              width: "100%",
              height: Dimensions.get("screen").height * 0.76,
              resizeMode: "cover",
              position: "relative",
            }}
            onLoadEnd={() => setImageLoading(false)}
          />
        )}

        {selectedMedia && selectedMediaType === "video" && (
          <View style={{ position: "relative" }}>
            <Video
              source={{ uri: selectedMedia }}
              style={{
                width: "100%",
                height: Dimensions.get("screen").height * 0.76,
                position: "relative",
              }}
              controls={true}
              resizeMode="contain"
            />
            {/* Download icon in the middle */}
            {/* <View style={styles.videoDownloadOverlay}>
              <TouchableOpacity
                onPress={() =>
                  downloadFile(selectedMedia, `${new Date().getTime()}.mp4`)
                }
                style={styles.downloadButton}
              >
                <Icon name="download" size={35} color={AppColor.white} />
              </TouchableOpacity>
            </View> */}
          </View>
        )}

        {imageLoading && selectedMediaType === "image" && (
          <View style={styles.imageLoading}>
            <ActivityIndicator
              animating={imageLoading}
              color={AppColor.darkPurple}
            />
          </View>
        )}

        {!imageLoading && selectedMedia && selectedMediaType === "image" && (
          <View style={styles.downloadWrap}>
            <TouchableOpacity
              onPress={() =>
                downloadFile(selectedMedia, `${new Date().getTime()}.jpg`)
              }
              style={styles.downloadButton}
            >
              <Icon name="download" size={35} color={AppColor.darkPurple} />
            </TouchableOpacity>
          </View>
        )}
      </Modal>
      <Modal
        visible={showFileModal}
        onDismiss={() => setShowFileModal(false)}
        contentContainerStyle={{
          backgroundColor: AppColor.white,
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
          <Icon name="send-outline" size={25} color={AppColor.darkPurple} />
        </TouchableOpacity>
      </Modal>
    </>
  );
};

export default ViberSupport;
