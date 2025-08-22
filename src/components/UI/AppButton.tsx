import React from "react";
import {
  TouchableOpacity,
  Text,
  ViewStyle,
  TextStyle,
  StyleSheet,
  TouchableOpacityProps,
  ActivityIndicator,
} from "react-native";
import AppText from "./AppText";
import { AppColor } from "../../theme/AppColor";

interface AppButtonProps extends TouchableOpacityProps {
  label: string;
  onPress?: () => void;
  variant?: "fill" | "outline";
  buttonStyle?: ViewStyle;
  textStyle?: TextStyle;
  loading?: boolean; // Add loading prop
}

const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = "fill",
  buttonStyle,
  textStyle,
  loading = false, // Default loading is false
  ...props
}) => {
  const buttonColor = variant === "fill" ? AppColor.primary : "transparent";
  const textColor = variant === "fill" ? AppColor.white : AppColor.primary;

  return (
    <TouchableOpacity
      {...props}
      style={[styles.button, { backgroundColor: buttonColor }, buttonStyle]}
      onPress={() => (onPress && !loading ? onPress() : null)}
      disabled={loading} // Disable button when loading
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <AppText style={{ color: textColor, ...textStyle }}>{label}</AppText>
      )}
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
    justifyContent: "center",
  },
});

export default AppButton;
