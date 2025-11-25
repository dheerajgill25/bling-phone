import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import AppText from "../../../components/UI/AppText";
import { AppColor } from "../../../theme";
import TransferConfirmActive from "./icons/TransferConfirmActive";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import { setConfirmationModal } from "../../../store/transfer";
import { showToast } from "../../../store/toast";

const AddUserModal = ({
  isVisible,
  onClose,
  onChangeText,
  makeCall,
}: {
  isVisible: boolean;
  onClose?: () => void;
  onChangeText: (text: string) => void;
  makeCall: () => void;
}) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const showConfirmation = useSelector(
    (state: State) => state.transferListSlice.showConfirmation
  );
  const callFromTable = useSelector(
    (state: State) => state.transferListSlice.callFromTable
  );
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        {showConfirmation ? (
          <>
            <View style={styles.modalView}>
              <TransferConfirmActive />
              <AppText style={[styles.modalTitle, { color: AppColor.primary }]}>
                Transfer Number?
              </AppText>
              <AppText style={styles.description}>
                Are you sure you want to transfer this number?
              </AppText>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    if (callFromTable) {
                      onClose && onClose();
                    }
                    showConfirmation
                      ? appDispatch(setConfirmationModal(false))
                      : onClose && onClose();
                  }}
                >
                  <AppText style={styles.cancelButtonText}>Cancel</AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => {
                    if (callFromTable) {
                      makeCall();
                    } else {
                      if (phoneNumber && phoneNumber?.length == 10)
                        onChangeText(phoneNumber);
                      else
                        appDispatch(
                          showToast({
                            message: "Enter a valid number",
                            visible: true,
                          })
                        );
                    }
                  }}
                >
                  <AppText style={styles.addButtonText}>Confirm</AppText>
                </TouchableOpacity>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.modalView}>
            <AppText style={styles.modalTitle}>Add User to Call</AppText>

            <AppText style={styles.label}>Country Code</AppText>
            <View style={styles.inputRow}>
              <AppText style={styles.countryCode}>
                🇺🇸 +1 (United States)
              </AppText>
            </View>

            <AppText style={styles.label}>Phone Number</AppText>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              maxLength={10}
            />

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() =>
                  showConfirmation
                    ? appDispatch(setConfirmationModal(false))
                    : onClose && onClose()
                }
              >
                <AppText style={styles.cancelButtonText}>Cancel</AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.addButton}
                onPress={() => {
                  if (phoneNumber && phoneNumber?.length == 10)
                    appDispatch(setConfirmationModal(true));
                  else
                    appDispatch(
                      showToast({
                        message: "Enter a valid number",
                        visible: true,
                      })
                    );
                }}
              >
                <AppText style={styles.addButtonText}>Add to Call</AppText>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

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
  label: {
    alignSelf: "center",
    marginBottom: 5,
    color: AppColor.gray666,
    fontSize: 14,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
    width: "100%",
  },
  countryCode: {
    fontSize: 16,
    padding: 10,
    borderRadius: 5,
    flex: 1,
    borderWidth: 1,
    borderColor: AppColor.border,
  },
  input: {
    width: "100%",
    height: 40,
    borderWidth: 1,
    borderColor: AppColor.border,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 30,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  cancelButton: {
    flex: 1,
    marginRight: 10,
    paddingVertical: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: AppColor.primary,
  },
  cancelButtonText: {
    color: AppColor.primary,
    textAlign: "center",
    fontSize: 16,
  },
  addButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 5,
    backgroundColor: AppColor.primary,
  },
  addButtonText: {
    color: AppColor.white,
    textAlign: "center",
    fontSize: 16,
  },
  description: {
    textAlign: "center",
    marginTop: -15,
    marginBottom: 30,
    color: AppColor.Charcoal,
  },
});

export default AddUserModal;
