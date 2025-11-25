import React from "react";
import {
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  StyleSheet,
  ActivityIndicator,
  Image,
  View,
} from "react-native";
import AppText from "./AppText";
import { AppColor } from "../../theme/AppColor";

interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: "fill" | "outline";
  buttonStyle?: ViewStyle;
  textStyle?: TextStyle;
  loading?: boolean;
  width?: string | number;
  height?: string | number;
  leftIconColor?: string;
  leftImageSource?: any;
  leftSvg?: any;
  rightSvg?: any;
  disabled?: boolean;
}

const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = "fill",
  buttonStyle,
  textStyle,
  width = "100%",
  height,
  leftIconColor = AppColor.white,
  leftImageSource,
  leftSvg,
  rightSvg,
  loading = false,
  disabled = false,
}) => {
  const isOutline = variant === "outline";
  const buttonColor = isOutline ? "transparent" : AppColor.primary;
  const textColor = isOutline ? AppColor.primary : AppColor.white;

  const IconView = () => {
    if (leftSvg) return <View style={{ marginRight: 8 }}>{leftSvg}</View>;
    if (leftImageSource)
      return (
        <Image
          source={leftImageSource}
          style={{
            width: 20,
            height: 20,
            marginRight: 8,
            tintColor: leftIconColor,
          }}
          resizeMode="contain"
        />
      );
    return null;
  };
  const RightIconView = () => {
    if (rightSvg) return <View style={{ marginLeft: 8 }}>{rightSvg}</View>;

    return null;
  };
  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: buttonColor,
          borderColor: AppColor.primary,
          borderWidth: isOutline ? 1.5 : 0,
          width: width as ViewStyle["width"],
          height: height as ViewStyle["height"],
          opacity: disabled ? 0.6 : 1,
        } as ViewStyle,
        buttonStyle,
      ]}
      onPress={() => (onPress && !loading && !disabled ? onPress() : null)}
      disabled={loading || disabled}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.row}>
          <IconView />
          <AppText
            style={[{ color: textColor }, textStyle].filter(
              (s) => s !== undefined
            )}
          >
            {label}
          </AppText>
          <RightIconView />
        </View>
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
    justifyContent: "center",
    marginVertical: 5,
    flexDirection: "row",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
});

export default AppButton;
