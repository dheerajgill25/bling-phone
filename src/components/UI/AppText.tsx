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

// Helper to get fontSize from styles[variant], fallback to 16
const getVariantFontSize = (variant?: AppTextProps["variant"]) => {
  if (
    variant &&
    styles[variant] &&
    typeof styles[variant].fontSize === "number"
  ) {
    return styles[variant].fontSize;
  }
  return 16;
};

const AppText: React.FC<AppTextProps> = ({
  children,
  fontSize,
  variant,
  color,
  style,
  ...rest
}) => {
  let resolvedFontSize = fontSize;
  if (resolvedFontSize == null) {
    resolvedFontSize = getVariantFontSize(variant);
  }

  const textStyle: TextStyle = {
    fontSize: resolvedFontSize,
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
    fontSize: 16,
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
    fontFamily: AppFontFamily.INTER_MEDIUM,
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
    fontFamily: AppFontFamily.FIGTREE_MEDIUM,
  },
  contactDetail: {
    fontSize: 14,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
});

export default AppText;
