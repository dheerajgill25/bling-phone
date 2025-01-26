import React, { ReactNode } from "react";
import { Text, TextStyle, StyleSheet, TextProps } from "react-native";
import { AppFontFamily } from "../../theme/AppFontFamily";

interface AppTextProps extends TextProps {
  children: ReactNode;
  fontSize?: number;
  style?: TextStyle | TextStyle[];
}

const AppText: React.FC<AppTextProps> = ({
  children,
  fontSize,
  style,
  ...rest
}) => {
  const textStyle: TextStyle = {
    fontSize: fontSize || 16,
  };

  return (
    <Text style={[styles.text, textStyle, style]} {...rest}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: AppFontFamily.JOSEFIN_REGULAR,
  },
});

export default AppText;
