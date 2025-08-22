// components/NoticeModal.tsx
import React from "react";
import {
  Modal,
  Pressable,
  View,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import AppText from "./UI/AppText";
import { AppFontFamily } from "../theme/AppFontFamily";
import { AppColor } from "../theme/AppColor";

const { width } = Dimensions.get("screen");

interface NoticeModalProps {
  visible: boolean;
  onClose: () => void;
  message: string;
}

const NoticeModal = ({ visible, onClose, message }: NoticeModalProps) => {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose} />
      <View style={styles.modalBox}>
        <AppText style={styles.modalText}>{message}</AppText>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBox: {
    position: "absolute",
    top: Platform.OS === "ios" ? 120 : 50,
    right: 24,
    width: width * 0.6,
    backgroundColor: AppColor.white,
    borderRadius: 8,
    shadowColor: AppColor.black,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    padding: 12,
  },
  modalText: {
    fontSize: 12,
    color: AppColor.black,
    fontFamily: AppFontFamily.INTER_REGULAR,
    textAlign: "center",
  },
});

export default NoticeModal;
