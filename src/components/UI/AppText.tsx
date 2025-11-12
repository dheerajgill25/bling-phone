import React, { ReactNode } from "react";
import { Text, TextStyle, StyleSheet, TextProps } from "react-native";
import { AppColor, AppFontFamily } from "../../theme";

interface AppTextProps extends TextProps {
  children: ReactNode;
  fontSize?: number;
  variant?:
    | "title"
    | "menuLabel"
    | "body"
    | "caption"
    | "headerTitle"
    | "contactName"
    | "contactDetail";
  style?: TextStyle | TextStyle[];
  color?: string;
}

const AppText: React.FC<AppTextProps> = ({
  children,
  fontSize,
  variant,
  color,
  style,
  ...rest
}) => {
  const textStyle: TextStyle = {
    fontSize: fontSize || 16,
  };

  return (
    <Text
      style={[
        styles[variant ? variant : "text"],
        textStyle,
        color && { color },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  title: {
    fontSize: 22.2,
    lineHeight: 26.64,
    fontWeight: "400",
    color: AppColor.black,
    marginBottom: 8,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  menuLabel: {
    fontSize: 16,
    color: AppColor.grey333,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  body: {
    fontSize: 17.27,
    fontFamily: AppFontFamily.INTER_REGULAR,
    fontWeight: "500",
    lineHeight: 20.72,
  },
  caption: {
    fontSize: 14.8,
    lineHeight: 17.76,
    fontFamily: AppFontFamily.INTER_REGULAR,
    fontWeight: "400",
  },
  headerTitle: {
    color: AppColor.black,
    fontFamily: AppFontFamily.INTER_REGULAR,
    fontSize: 19,
  },
  contactName: {
    fontSize: 18,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  contactDetail: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
});

export default AppText;
