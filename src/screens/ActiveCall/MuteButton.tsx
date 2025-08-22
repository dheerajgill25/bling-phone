import React from "react";
import { Image, StyleSheet } from "react-native";
import Button, { type Props as ButtonProps } from "../../components/Button";

const MuteSource = require("../../../assets/icons/mute.png");
const MuteActiveSource = require("../../../assets/icons/mute-active.png");

export type TProps = {
  active?: boolean;
} & Pick<ButtonProps, "disabled" | "onPress">;

const MuteButton: React.FC<TProps> = ({ active, disabled, onPress }) => (
  <Button outline disabled={disabled} onPress={onPress} testID="mute_button" size={96}>
    <Image
      accessibilityLabel="mute_passive"
      source={MuteSource}
      resizeMode="contain"
      style={[styles.image, { tintColor: active ? "blue" : "black" }]}
    />
    {/* {active ? (
      <Image
        accessibilityLabel="mute_active"
        source={MuteActiveSource}
        resizeMode="contain"
        style={styles.image}
      />
    ) : (
      <Image
        accessibilityLabel="mute_passive"
        source={MuteSource}
        resizeMode="contain"
        style={styles.image}
      />
    )} */}
  </Button>
);

const styles = StyleSheet.create({
  image: {
    height: 30,
    width: 30,
  },
});

export default MuteButton;
