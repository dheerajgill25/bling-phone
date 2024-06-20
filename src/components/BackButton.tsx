import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import Icon from "react-native-vector-icons/Ionicons";
import { navigationRef } from "../util/navigation";

const BackButton = () => {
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
