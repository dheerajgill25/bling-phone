import React, { useState } from "react";
import {
  Modal,
  TouchableOpacity,
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import AppText from "../../../components/UI/AppText";
import { AppColor } from "../../../theme";

interface DropdownProps {
  data: Array<{ label: string; value: string }>;
  selectedValue?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  data,
  selectedValue,
  onValueChange,
  placeholder = "Select an item",
}) => {
  const [visible, setVisible] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState(
    data.find((item) => item.value === selectedValue)?.label || placeholder
  );

  const handleSelect = (item: { label: string; value: string }) => {
    setSelectedLabel(item.label);
    onValueChange(item.value);
    setVisible(false);
  };

  return (
    <View>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setVisible(true)}
      >
        <AppText style={styles.dropdownText}>{selectedLabel}</AppText>
        <Icon name="chevron-down" size={16} color={AppColor.black} />
      </TouchableOpacity>

      <Modal transparent={true} visible={visible} animationType="fade">
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>

        <View style={styles.modalContainer}>
          <FlatList
            data={data}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => handleSelect(item)}
              >
                <AppText style={styles.itemText}>{item.label}</AppText>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdownButton: {
    padding: 10,
    borderWidth: 1,
    borderColor: AppColor.inputBorder,
    borderRadius: 8,
    backgroundColor: AppColor.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdownText: {
    fontSize: 16,
    color: AppColor.black,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    margin: 20,
    backgroundColor:AppColor.white,
    borderRadius: 10,
    padding: 10,
    maxHeight: 300,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.greyCCC,
  },
  itemText: {
    fontSize: 16,
  },
});

export default Dropdown;
