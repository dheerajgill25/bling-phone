import React from "react";
import { Image, StyleSheet } from "react-native";
import Button, { type Props as ButtonProps } from "../../components/Button";

const SpeakerSource = require("../../../assets/icons/speaker.png");

export type Props = {
  active?: boolean;
} & Pick<ButtonProps, "disabled" | "onPress">;

const SpeakerButton: React.FC<Props> = ({ active, disabled, onPress }) => (
  <Button size={96} disabled={disabled} onPress={onPress}>
    <Image
      source={SpeakerSource}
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

export default SpeakerButton;
