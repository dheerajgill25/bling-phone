import React from "react";
import { StyleSheet, TouchableOpacity, View, TouchableOpacityProps } from "react-native";

// type InheritedTouchableOpacityProps = Partial<Pick<
//   TouchableOpacity["props"],
//   "disabled" | "onPress" | "accessibilityLabel" | "testID" | "onLongPress"
// >> & {
//   outline?: boolean;
// };

type InheritedTouchableOpacityProps = Partial<Pick<
  TouchableOpacityProps,
  "disabled" | "onPress" | "accessibilityLabel" | "testID" | "onLongPress"
>> & {
  outline?: boolean;
};

export type Props = React.PropsWithChildren<
  {
    size: number;
  } & InheritedTouchableOpacityProps
>;

const Button: React.FC<Props> = ({
  accessibilityLabel,
  children,
  disabled,
  onPress,
  size = 96,
  testID,
  onLongPress,
  outline,
}) => {
  const containerStyle = React.useMemo(
    () => ({
      ...styles.container,
      ...{
        height: outline ? 50 : size,
        width: outline ? 50 : size,
        opacity: disabled ? 0.2 : 1,
      },
      ...(outline ? styles.outlineBtn : {}),
    }),
    [size, disabled, outline]
  );

  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onLongPress={onLongPress}
    >
      <View style={containerStyle}>{children}</View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: "100%",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  outlineBtn: {
    borderWidth: 1,
    borderRadius: 50,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#AEB3BB3D",
  },
});

export default Button;
