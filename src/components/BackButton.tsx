import React from "react";
import { TouchableOpacity } from "react-native";

import Icon from "react-native-vector-icons/Ionicons";

import { navigationRef } from "../util/navigation";

const BackButton = (): React.JSX.Element => {
  return (
    <TouchableOpacity
      onPress={() =>
        //@ts-ignore
        navigationRef.current?.navigate("Drawer", { screen: "App" })
      }
    >
      <Icon name="arrow-back" size={20} color={"black"} />
    </TouchableOpacity>
  );
};

export default BackButton;
