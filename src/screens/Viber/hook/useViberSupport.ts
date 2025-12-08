import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { BackHandler, Keyboard, Linking, Platform } from "react-native";
import DocumentPicker from "react-native-document-picker";
import * as ImagePicker from "react-native-image-picker";
import RNFetchBlob from "rn-fetch-blob";
import { auth } from "../../../util/auth";
import { State, appDispatch } from "../../../store/app";
import { showToast } from "../../../store/toast";
import { setPersonViberList, setViberHeaderData } from "../../../store/ViberList";
import { navigationRef } from "../../../util/navigation";


const MAX_FILE_SIZE = 5 * 1024 * 1024;

export const useViberSupport = (route: any) => {
  // Selectors
  const personViberList = useSelector(
    (state: State) => state?.viberListSlice?.personViberData?.personViberList
  );
  const totalRows = useSelector(
    (state: State) => state?.viberListSlice?.personViberData?.totalRows
  );
  const isViberLoader = useSelector(
    (state: State) => state?.viberListSlice?.isViberLoader
  );
  const phoneNumber = useSelector(
    (state: State) => state.callHistory?.phoneNumber
  );
  const userData = useSelector((state: State) => state.appUser.userData);
  const viberHeaderData = useSelector(
    (state: State) => state.viberListSlice.viberHeaderData
  );

  // State

  const [currentPage, setCurrentPage] = useState(0);
  const [hasReachedEnd, setHasReachedEnd] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showFileModal, setShowFileModal] = useState(false);
  const [selectedImage, setSelectImage] = useState("");
  const [chooseType, setChooseType] = useState(false);
  const [file, setFile] = useState<any>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState<any>("");
  const [inputHeight, setInputHeight] = useState(40);
  const [loadingImages, setLoadingImages] = useState<{
    [key: string]: boolean;
  }>({});

  // Refs
  const flatListRef = useRef<any>(null);
  const onEndReachedCalledDuringMomentum = useRef(true);

  // Navigation
  const navigation = useNavigation();
  const isFocus = useIsFocused();

  const data = viberHeaderData;
  const userName = data?.userId;

  // Utility functions
  const getFileExtension = (filename: string): string | null => {
    const lastDotIndex = filename.lastIndexOf(".");
    if (lastDotIndex === -1) return null;
    return filename.slice(lastDotIndex + 1).toLowerCase();
  };

  const getFileType = (
    url: string
  ): "image" | "video" | "audio" | "pdf" | "document" | "unknown" => {
    if (!url) return "unknown";
    const extension = getFileExtension(url);
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"];
    const videoExtensions = ["mp4", "avi", "mov", "wmv", "flv", "webm", "mkv"];
    const audioExtensions = ["mp3", "wav", "ogg", "aac", "m4a", "flac"];
    const documentExtensions = [
      "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt"
    ];

    if (extension === "pdf") return "pdf";
    if (imageExtensions.includes(extension || "")) return "image";
    if (videoExtensions.includes(extension || "")) return "video";
    if (audioExtensions.includes(extension || "")) return "audio";
    if (documentExtensions.includes(extension || "")) return "document";
    return "unknown";
  };

  const getMmsUrl = (message: string) => {
    if (!message) return "";
    const parts = message.split("|");
    if (parts.length > 1) return parts[1]?.trim() || "";
    return message.trim();
  };

  const shouldShowDateSeparator = (currentItem: any, previousItem: any, nextItem: any, isLastItem: any) => {
    // Last item ke liye alag logic

    if (isLastItem) {
      return true;
    }


    // First item (no previous) ke liye
    if (!previousItem && new Date(currentItem?.createdDate).toDateString() !== new Date(nextItem?.createdDate).toDateString()) {
      return true;
    }

    const currentDate = new Date(currentItem?.createdDate);
    const previousDate = new Date(previousItem?.createdDate);
    return currentDate.toDateString() !== previousDate.toDateString();
  };

  const formatDateSeparator = (dateString: string) => {
    console.log("dateString", dateString);

    const messageDate = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const diffTime = today.getTime() - messageDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (messageDate.toDateString() === today.toDateString()) return "Today";
    else if (messageDate.toDateString() === yesterday.toDateString()) return "Yesterday";
    else if (diffDays < 7 && diffDays > 0) {
      return messageDate.toLocaleString("en-US", { weekday: "long" });
    } else {
      const month = String(messageDate.getMonth() + 1).padStart(2, "0");
      const day = String(messageDate.getDate()).padStart(2, "0");
      const year = messageDate.getFullYear();
      return `${day}/${month}/${year}`;
    }
  };
  const formatMessageTime = (dateString: string): string => {
    const date = new Date(dateString);
    const month = date.toLocaleString("en-US", { month: "short" });
    const day = String(date.getDate()).padStart(2, "0");
    const time = date.toLocaleString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return `${month} ${day} at ${time}`;
  };

  // Main functions
  const getViberChats = () => {
    if (data?.clientId && data.profileIds && data.id) {
      auth.getViberChatDetails(data?.clientId, data?.profileIds, data?.id, 0);
      setCurrentPage(0);
    }
  };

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
            message: "File size exceeds the 5 MB limit. Please choose a smaller file.",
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
      if (!DocumentPicker.isCancel(err)) throw err;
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
            message: "File size exceeds the 5 MB limit. Please choose a smaller file.",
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
          setTimeout(() => setLoading(false), 1500);
        } else {
          setLoading(false);
        }
      }
    );
    setFile(null);
    setShowFileModal(false);
  };

  const onEndReachedHandler = ({ }) => {
    if (!onEndReachedCalledDuringMomentum.current) {
      if (currentPage === totalRows) {
        console.log("currentPage === totalRows", currentPage, totalRows);
        setHasReachedEnd(true);
      } else {
        setHasReachedEnd(false);
      }
      if (typeof totalRows === "number" && currentPage < totalRows) {
        const nextPage = currentPage + 1;
        setCurrentPage((prev) => prev + 1);
        auth.getViberChatDetails(data?.clientId, data?.profileIds, data?.id, nextPage);
        onEndReachedCalledDuringMomentum.current = true;
      }
    }
  };

  const handleMMSFile = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        await downloadFile(url, `MMS_${new Date().getTime()}`);
      }
    } catch (error) {
      console.error("Error handling MMS file:", error);
      appDispatch(
        showToast({
          message: "Unable to open or download file",
          visible: true,
        })
      );
    }
  };

  const downloadFile = async (url: string, fileName: string) => {
    try {
      setImageLoading(true);
      const dirs = RNFetchBlob.fs.dirs;
      const path = Platform.OS === "ios" ? dirs.DocumentDir : dirs.DownloadDir;
      const filePath = `${path}/${fileName}`;

      await RNFetchBlob.config({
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
    } catch (error) {
      setImageLoading(true);
      console.error("Error downloading file:", error);
    }
  };

  // Effects
  useEffect(() => {
    getViberChats();
    setShowImageModal(false);
    setSelectImage("");
    return () => {
      appDispatch(
        setPersonViberList({
          personViberList: [],
          totalRows: 0,
          currentPage: 0,
        })
      );
      setShowImageModal(false);
      setText("");
      setSelectImage("");
      Keyboard.dismiss();
    };
  }, [isFocus, data]);
  useEffect(() => {
    if (currentPage === totalRows) {
      console.log("currentPage === totalRows", currentPage, totalRows);
      setHasReachedEnd(true);
    } else {
      setHasReachedEnd(false);
    }
  })
  useEffect(() => {
    const backAction = () => {
      const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
      if (currentRoute === "ViberDetails") {
        navigationRef.navigate("ViberSupport", {});
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [navigation]);

  useEffect(() => {
    if (personViberList && personViberList?.some((element) => element?.newMessage)) {
      auth.doSeenMessage(data?.id);
    }
  }, [personViberList]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      appDispatch(setViberHeaderData(null));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setCurrentPage(0);
  }, []);

  // useEffect(() => {
  //   if (personViberList && personViberList.length > 0) {
  //     setTimeout(() => {
  //       flatListRef.current?.scrollToEnd({ animated: false });
  //     }, 100);
  //   }
  // }, [personViberList]);

  // useEffect(() => {
  //   if (personViberList && personViberList.length > 0) {
  //     setTimeout(() => {
  //       flatListRef.current?.scrollToEnd({ animated: true });
  //     }, 100);
  //   }
  // }, [personViberList.length]);

  // Handlers
  const handleEmojiToggle = () => {
    setShowEmojiPicker(!showEmojiPicker);
    setChooseType(false);
    Keyboard.dismiss();
  };

  const handleSendMessage = () => {
    if (text) {
      auth.sendViberMessage(
        phoneNumber,
        data?.profileIds,
        text,
        data?.clientId,
        data?.id,
        currentPage,
        false,
        () => {
          getViberChats();
        }
      );
      setText("");
    }
  };

  const handleImageModalClose = () => {
    setShowImageModal(false);
    setImageLoading(true);
  };

  return {
    // State
    personViberList,
    totalRows,
    isViberLoader,
    phoneNumber,
    userData,
    viberHeaderData,
    currentPage,
    showEmojiPicker,
    showImageModal,
    showFileModal,
    selectedImage,
    chooseType,
    file,
    imageLoading,
    loading,
    text,
    inputHeight,
    loadingImages,
    hasReachedEnd,

    // Refs
    flatListRef,
    onEndReachedCalledDuringMomentum,

    // Functions
    getFileType,
    getMmsUrl,
    shouldShowDateSeparator,
    formatDateSeparator,
    formatMessageTime,
    pickDocument,
    pickImage,
    sendFile,
    onEndReachedHandler,
    handleMMSFile,
    downloadFile,
    handleEmojiToggle,
    handleSendMessage,
    handleImageModalClose,
    setShowEmojiPicker,
    setShowImageModal,
    setShowFileModal,
    setSelectImage,
    setChooseType,
    setFile,
    setImageLoading,
    setLoading,
    setText,
    setInputHeight,
    setLoadingImages,
  };
};