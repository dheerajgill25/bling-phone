import React from "react";
import { Image, StyleSheet } from "react-native";
import Button, { type Props as ButtonProps } from "../../components/Button";

const ShowDialpadSource = require("../../../assets/icons/dialpad-dark.png");

export type TProps = Pick<ButtonProps, "disabled" | "onPress">;

const ShowDialpadButton: React.FC<TProps> = ({ disabled, onPress }) => (
  <Button size={96} outline disabled={disabled} onPress={onPress}>
    <Image
      source={ShowDialpadSource}
      resizeMode="contain"
      style={styles.image}
    />
  </Button>
);

const styles = StyleSheet.create({
  image: {
    height: 30,
    width: 30,
  },
});

export default ShowDialpadButton;
