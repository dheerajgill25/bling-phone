import React from "react";
import { StyleSheet, Text } from "react-native";
import Button, { type Props as ButtonProps } from "../Button";
import AppText from "../UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";

export type Props = {
  title: string;
  subtitle: string;
} & Pick<ButtonProps, "disabled" | "onPress">;

const DialpadButton: React.FC<Props> = ({ disabled, title, subtitle, onPress }) => (
  <Button disabled={disabled} size={96} onPress={onPress}>
    <AppText style={styles.title} testID={`dialpad_button_${title}`}>
      {title}
    </AppText>
    <AppText style={styles.subtitle}>{subtitle}</AppText>
  </Button>
);

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontFamily: AppFontFamily.JOSEFIN_MEDIUM,
    color: "black",
  },
  subtitle: {
    fontSize: 16,
    fontFamily: AppFontFamily.JOSEFIN_LIGHT,
    color: "black",
  },
});

export default DialpadButton;
