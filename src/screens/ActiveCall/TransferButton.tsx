import React from "react";
import { Image, StyleSheet, View } from "react-native";
import Button, { type Props as ButtonProps } from "../../components/Button";
import { AppColor } from "../../theme";

const transferIcon = require("../../../assets/icons/call-transfer.png");

export type Props = Pick<ButtonProps, "disabled" | "onPress"> & {
  isTransferred?: boolean;
};

const TransferButton: React.FC<Props> = ({
  disabled,
  onPress,
  isTransferred,
}) => (
  <Button
    size={96}
    disabled={disabled}
    onPress={onPress}
    accessibilityLabel={undefined}
    testID={undefined}
    onLongPress={undefined}
    outline
  >
    {isTransferred && <View style={styles.dot} />}

    <Image
      source={transferIcon}
      resizeMode="contain"
      style={[styles.image, { tintColor: isTransferred ? AppColor.orange : AppColor.black }]}
    />
  </Button>
);

const styles = StyleSheet.create({
  image: {
    height: 25,
    width: 25,
  },
  dot: {
    height: 8,
    width: 8,
    backgroundColor: "red",
    borderRadius: 5,
    position: "absolute",
    right: 0,
    top: 0,
  },
});

export default TransferButton;
