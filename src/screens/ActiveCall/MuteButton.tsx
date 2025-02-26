import React from "react";
import { Image, StyleSheet } from "react-native";

import Button, { type Props as ButtonProps } from "../../components/Button";

const MuteSource = require("../../../assets/icons/mute.png");

export type Props = {
  active?: boolean;
} & Pick<ButtonProps, "disabled" | "onPress">;

const MuteButton: React.FC<Props> = ({ active, disabled, onPress }) => (
  <Button size={96} disabled={disabled} onPress={onPress} testID="mute_button">
    <Image
      accessibilityLabel="mute_passive"
      source={MuteSource}
      resizeMode="contain"
      style={[styles.image, { tintColor: active ? "blue" : "black" }]}
    />
  </Button>
);

const styles = StyleSheet.create({
  image: {
    maxHeight: "50%",
  },
});

export default MuteButton;
