import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AppText from "./UI/AppText";
import { AppColor, AppFontFamily } from "../theme";

interface WelcomeModalProps {
  visible: boolean;
  hideModal: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({ visible, hideModal }) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={hideModal}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <AppText style={styles.title}>Welcome back 💜</AppText>
          <AppText style={styles.body}>
            We’re constantly working to improve your experience. If anything
            feels off, just reach out to Support in the right-side menu with
            three dots.
          </AppText>
          <AppText style={styles.body}>We’ve got your back!</AppText>
          <TouchableOpacity style={styles.button} onPress={hideModal}>
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
  },
  modalContainer: {
    width: "80%",
    padding: 20,
    backgroundColor: AppColor.white,
    borderRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    marginBottom: 10,
    textAlign: "center",
    fontFamily: AppFontFamily.INTER_BLACK,
  },
  body: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  button: {
    backgroundColor: AppColor.link, // Customize your button color
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    alignItems: "center",
  },
  buttonText: {
    color: AppColor.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default WelcomeModal;
