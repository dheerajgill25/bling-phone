import React from "react";
import { Image, StyleSheet, View } from "react-native";
import Button, { type Props as ButtonProps } from "../../components/Button";

const BackspaceSource = require("../../../assets/icons/backspace.png");

export type TProps = Pick<ButtonProps, "disabled" | "onPress" | "onLongPress">;

const BackspaceButton: React.FC<TProps> = ({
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
    accessibilityLabel={undefined}
  >
    <View style={styles.backarrow}>
      <Image
        source={BackspaceSource}
        resizeMode="contain"
        style={styles.image}
      />
    </View>
  </Button>
);

const styles = StyleSheet.create({
  backarrow: {
    borderRadius: 50,
    height: 60,
    width: 60,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    height: 40,
    width: 40,
    tintColor: "#000000",
  },
});

export default BackspaceButton;
