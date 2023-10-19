import React from "react";
import { Image, StyleSheet } from "react-native";
import Button, { type Props as ButtonProps } from "../../components/Button";

const BackspaceSource = require("../../../assets/icons/backspace.png");

export type Props = Pick<ButtonProps, "disabled" | "onPress" | "onLongPress">;

const BackspaceButton: React.FC<Props> = ({
  disabled,
  onPress,
  onLongPress,
}) => (
  <Button
    size={96}
    disabled={disabled}
    onLongPress={onLongPress}
    onPress={onPress}
    testID="back_space_button"
  >
    <Image source={BackspaceSource} resizeMode="contain" style={styles.image} />
  </Button>
);

const styles = StyleSheet.create({
  image: {
    maxHeight: "50%",
  },
});

export default BackspaceButton;
