import React, { useEffect, useState } from "react";
import {
  View,
  TouchableOpacity,
  Modal,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import AppText from "./UI/AppText";
import { AppFontFamily } from "../theme/AppFontFamily";
import { AppColor } from "../theme";

interface SelectOption {
  label: string;
  value: any;
}

interface SelectProps {
  label: string;
  options: SelectOption[];
  onSelect: (value: any) => void;
  disabled?: boolean;
  value?: string;
}

const Select: React.FC<SelectProps> = ({
  label,
  options,
  onSelect,
  disabled,
  value,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState<SelectOption | null>(
    null
  );

  const handleSelectOption = (option: SelectOption) => {
    setSelectedOption(option);
    setModalVisible(false);
    onSelect(option.value);
  };

  const closeModal = () => {
    setModalVisible(false);
  };
  useEffect(() => {
    if (value) {
      setSelectedOption({ value, label: value });
    }
  }, [value]);
  return (
    <View style={styles.container}>
      <AppText style={styles.label}>{label}</AppText>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={styles.selectButton}
        disabled={disabled}
      >
        <AppText>{selectedOption && selectedOption.label}</AppText>
      </TouchableOpacity>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              {options.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => handleSelectOption(option)}
                  style={styles.option}
                >
                  <AppText>{option.label}</AppText>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  label: {
    marginBottom: 8,
    fontSize: 15,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color:AppColor.textPrimary
  },
  selectButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(232, 222, 248, 1)",
    borderRadius: 5,
    width: "100%",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    elevation: 5,
    width: "95%",
    marginHorizontal: 15,
  },
  option: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
});

export default Select;
