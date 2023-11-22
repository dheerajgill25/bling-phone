import { View, Text, ButtonProps } from "react-native";
import React from "react";
import Button from "../../components/Button";
import Icon from "react-native-vector-icons/Ionicons";

export type Props = {
  active?: boolean;
} & Pick<ButtonProps, "disabled" | "onPress">;

const HoldButton: React.FC<Props> = ({ active, onPress, disabled }) => {
  return (
    <Button
      size={96}
      disabled={disabled}
      onPress={onPress}
      testID="bluetooth_button"
    >
      <Icon
        name={active ? "play" : "pause-outline"}
        color={active ? "blue" : "black"}
        size={30}
      />
    </Button>
  );
};

export default HoldButton;
