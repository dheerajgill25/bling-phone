import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  SafeAreaView,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { AppColor } from "../../../theme/AppColor";

const colors = {
  primary: AppColor.purple,
  background: AppColor.white,
  textPrimary: AppColor.black,
  textSecondary: AppColor.Charcoal,
  borderColor: AppColor.lightGrey,
  placeholderText: "gray",
  iconColor: "gray",
};

interface SortOption {
  label: string;
  selected: boolean;
}

interface ModalSortComponentProps {
  visible: boolean;
  onClose: () => void;
  options: SortOption[];
  onSelect: (index: number) => void;
  onSave: () => void;
}

const ModalSortComponent: React.FC<ModalSortComponentProps> = ({
  visible,
  onClose,
  options,
  onSelect,
  onSave,
}) => {
  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backButton}>
              <Icon name="arrow-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>Sort By</Text>
          </View>

          {/* Options List */}
          <FlatList
            data={options}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={styles.optionContainer}
                onPress={() => onSelect(index)}
              >
                <Text style={styles.optionLabel}>{item.label}</Text>
                {item.selected && (
                  <Icon
                    name="check"
                    size={24}
                    color={colors.primary}
                    style={styles.checkIcon}
                  />
                )}
              </TouchableOpacity>
            )}
          />

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={onSave}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "100%",
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingBottom: 20,
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: colors.borderColor,
  },
  backButton: {},
  title: {
    fontSize: 18,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: colors.textPrimary,
    flex: 1,
    textAlign: "center",
  },
  optionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: colors.borderColor,
  },
  optionLabel: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  checkIcon: {
    marginLeft: "auto",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: AppColor.lightGrey,
  },
  cancelButton: {
    flex: 1,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    height: 40,
  },
  cancelText: {
    color: colors.primary,
    fontSize: 16,
  },
  saveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    height: 40,
  },
  saveText: {
    color: colors.background,
    fontSize: 16,
  },
});

export default ModalSortComponent;
