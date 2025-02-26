import React, { useEffect, useState } from "react";
import {
  View,
  TouchableOpacity,
  Modal,
  StyleSheet,
  TouchableWithoutFeedback,
  ScrollView,
} from "react-native";

// icons
import Icon from "react-native-vector-icons/Ionicons";

// components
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
  empty?: boolean;
}

const Select: React.FC<SelectProps> = ({
  label,
  options,
  onSelect,
  disabled,
  value,
  empty,
}) => {
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<SelectOption | null>(
    null
  );

  const handleSelectOption = (option: SelectOption): void => {
    setSelectedOption(option);
    setModalVisible(false);
    onSelect(option.value);
  };

  const closeModal = (): void => {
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
              <TouchableOpacity
                onPress={closeModal}
                style={{ alignSelf: "flex-end" }}
              >
                <Icon name="close" size={24} color={AppColor.primary} />
              </TouchableOpacity>
              <ScrollView>
                {empty ? (
                  <>
                    <AppText style={{ textAlign: "center", color: "red" }}>
                      Add status from web portal first
                    </AppText>
                  </>
                ) : (
                  <>
                    {options?.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        onPress={() => handleSelectOption(option)}
                        style={styles.option}
                      >
                        <AppText>{option.label}</AppText>
                      </TouchableOpacity>
                    ))}
                  </>
                )}
              </ScrollView>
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
    color: AppColor.textPrimary,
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
    maxHeight: 350,
  },
  option: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
});

export default Select;
