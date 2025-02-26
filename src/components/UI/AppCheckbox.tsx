import React, { useState } from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import { AppColor } from "../../theme/AppColor";
import AppText from "./AppText";

interface AppCheckboxProps {
  checked: boolean;
  onChange: (isChecked: boolean) => void;
  label: string;
}

const AppCheckbox: React.FC<AppCheckboxProps> = ({
  checked,
  onChange,
  label,
}) => {
  const handleCheckboxPress = () => {
    onChange(!checked);
  };

  const checkboxBackgroundColor = checked ? AppColor.primary : "transparent";

  return (
    <TouchableOpacity onPress={handleCheckboxPress}>
      <View style={styles.checkboxContainer}>
        <View
          style={[
            styles.checkbox,
            { backgroundColor: checkboxBackgroundColor },
          ]}
        >
          {checked && <View style={styles.checkmark} />}
        </View>
        <AppText style={styles.label}>{label}</AppText>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: AppColor.borderColor,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  checkmark: {
    width: 16,
    height: 16,
    backgroundColor: "white",
    borderRadius: 2,
  },
  label: {
    color: AppColor.textSecondary,
    marginLeft: 8,
    fontSize: 12,
  },
});

export default AppCheckbox;
