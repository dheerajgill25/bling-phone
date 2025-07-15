import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Button, { type Props as ButtonProps } from "../Button";
import AppText from "../UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { AppColor } from "../../theme/AppColor";

export type Props = {
  title: string;
  subtitle: string;
} & Pick<ButtonProps, "disabled" | "onPress">;

const DialpadButton: React.FC<Props> = ({
  disabled,
  title,
  subtitle,
  onPress,
}) => (
  <View style={styles.btnContainer}>
    <Button
      disabled={disabled}
      size={96}
      onPress={onPress}
      accessibilityLabel={undefined}
      testID={undefined}
      onLongPress={undefined}
    >
      <AppText style={styles.title} testID={`dialpad_button_${title}`}>
        {title}
      </AppText>
      {!!subtitle && <AppText style={styles.subtitle}>{subtitle}</AppText>}
    </Button>
  </View>
);

const styles = StyleSheet.create({
  btnContainer: {
    backgroundColor: AppColor.violet100,
    width: 75,
    height: 75,
    borderRadius: 50,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 10,
  },
  title: {
    fontSize: 35,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.Charcoal,
  },
  subtitle: {
    fontSize: 11,
    fontFamily: AppFontFamily.INTER_THIN,
    color: AppColor.Charcoal,
    textTransform: "uppercase",
  },
});

export default DialpadButton;
