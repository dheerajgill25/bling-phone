import React from "react";
import {
  View,
  TextInput,
  ViewStyle,
  TextStyle,
  StyleSheet,
  TextInputProps,
} from "react-native";
import AppText from "./AppText";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";

interface AppTextInputProps extends TextInputProps {
  label: string;
  value?: string;
  onChangeText?: (text: string) => void;
  errorText?: string;
  leftIcon?: JSX.Element;
  rightIcon?: JSX.Element;
  containerStyle?: ViewStyle;
  inputContainerStyle?: ViewStyle;
  inputStyle?: TextStyle;
}

const AppTextInput: React.FC<AppTextInputProps> = ({
  label,
  value,
  onChangeText,
  errorText,
  leftIcon,
  rightIcon,
  containerStyle,
  inputStyle,
  inputContainerStyle,
  ...rest
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      {label ?
        <AppText style={styles.label}>{label}</AppText> : ''
      }
      <View style={[styles.inputContainer, inputContainerStyle]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          style={[styles.input, inputStyle]}
          value={value}
          onChangeText={(text) => (onChangeText ? onChangeText(text) : null)}
          {...rest}
        />
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      {errorText && <AppText style={styles.errorText}>{errorText}</AppText>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    color: AppColor.textPrimary,
    letterSpacing: 0.5,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: AppColor.borderColor,
    borderRadius: 8,
    paddingLeft: 10,
    paddingRight: 10,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    color: AppColor.textPrimary,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  rightIcon: {
    marginLeft: 10,
  },
  errorText: {
    color: "red",
    marginTop: 4,
    fontSize: 12,
  },
});

export default AppTextInput;
