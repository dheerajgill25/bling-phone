import React from "react";
import {
  TouchableOpacity,
  Text,
  ViewStyle,
  TextStyle,
  StyleSheet,
  TouchableOpacityProps,
  ActivityIndicator,
  Image,
  View,
} from "react-native";
import AppText from "./AppText";
import { AppColor } from "../../theme/AppColor";

interface AppButtonProps extends TouchableOpacityProps {
  label: string;
  onPress?: () => void;
  variant?: "fill" | "outline";
  buttonStyle?: ViewStyle;
  textStyle?: TextStyle;
  loading?: boolean;
  width?: string;
  height?: string | number;
  leftIconColor?: string;
  leftImageSource?: any;
  leftSvg?: any;
}

const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = "fill",
  buttonStyle,
  textStyle,
  width,
  height,
  leftIconColor = AppColor.white,
  leftImageSource,
  leftSvg,
  loading = false, // Default loading is false
  ...props
}) => {
  const buttonColor = variant === "fill" ? AppColor.primary : "transparent";
  const textColor = variant === "fill" ? AppColor.white : AppColor.primary;
  const IconView = () => {
    if (leftSvg)
      return <View style={{ marginRight: 8 }}>{leftSvg}</View>;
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
  return (
    <TouchableOpacity
      {...props}
      style={[styles.button, { backgroundColor: buttonColor, width: width ? width : '100%', height: height && height } as ViewStyle, buttonStyle]}
      onPress={() => (onPress && !loading ? onPress() : null)}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        // 
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconView />
          <AppText style={{ color: textColor, ...textStyle }}>{label}</AppText>
          {/* <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
          {title}
        </Text> */}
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
    marginVertical: 5,
    justifyContent: "center",
  },
});

export default AppButton;
