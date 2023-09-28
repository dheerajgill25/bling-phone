import React from "react";
import { TouchableOpacity, Text, ViewStyle, TextStyle, StyleSheet } from "react-native";
import AppText from "./AppText";
import { AppColor } from "../../theme/AppColor";

interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: "fill" | "outline";
  buttonStyle?: ViewStyle;
  textStyle?: TextStyle;
}

const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = "fill",
  buttonStyle,
  textStyle,
}) => {
  const buttonColor = variant === "fill" ? AppColor.primary : "transparent";
  const textColor = variant === "fill" ? "white" : AppColor.primary;

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: buttonColor }, buttonStyle]}
      onPress={() => (onPress ? onPress() : null)}
    >
      <AppText style={{ color: textColor, ...textStyle }}>{label}</AppText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: "center",
    marginVertical: 5,
  },
});

export default AppButton;
