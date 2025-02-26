import React from "react";
import { Image, StyleSheet } from "react-native";

import Button, { type Props as ButtonProps } from "../../components/Button";

const HideDialpadSource = require("../../../assets/icons/hide-dialpad.png");

export type Props = Pick<ButtonProps, "disabled" | "onPress">;

const HideDialpadButton = ({ disabled, onPress }: Props): React.JSX.Element => (
  <Button
    size={96}
    disabled={disabled}
    onPress={onPress}
    accessibilityLabel={undefined}
    testID={undefined}
    onLongPress={undefined}
  >
    <Image
      source={HideDialpadSource}
      resizeMode="contain"
      style={styles.image}
    />
  </Button>
);

const styles = StyleSheet.create({
  image: {
    maxHeight: "50%",
  },
});

export default HideDialpadButton;
