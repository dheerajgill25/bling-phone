import { View, Text, Modal, StyleSheet } from "react-native";
import React from "react";
import SuccessIcon from "./icons/SuccessIcon";
import AppText from "../../components/UI/AppText";
import AppButton from "../../components/UI/AppButton";
import { AppColor } from "../../theme/AppColor";

const TicketSuccessModal = ({
  isVisible,
  onClose,
}: {
  isVisible: boolean;
  onClose: () => void;
}) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <SuccessIcon />
          <AppText style={[styles.modalTitle, { color: AppColor.greenSuccess }]}>
            Ticket Created!
          </AppText>
          <AppText style={styles.description}>
            Your Ticket was successfully created
          </AppText>
          <AppButton
            label="Go to Ticket List"
            buttonStyle={{
              backgroundColor: AppColor.greenSuccess,
              borderWidth: 0.88,
              borderColor: AppColor.greenSuccess,
            }}
            onPress={onClose}
          />
        </View>
      </View>
    </Modal>
  );
};

export default TicketSuccessModal;

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    width: 350,
    backgroundColor: AppColor.white,
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    shadowColor: AppColor.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 30,
  },
  description: {
    textAlign: "center",
    marginTop: -15,
    marginBottom: 30,
    color: AppColor.Charcoal,
  },
});
