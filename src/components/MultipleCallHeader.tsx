import { View, Text } from "react-native";
import React from "react";
import BackButton from "./BackButton";
import AppText from "./UI/AppText";

const MultipleCallHeader = () => {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
        paddingBottom: 15,
      }}
    >
      <View style={{ flex: 0.5 }}>
        <BackButton />
      </View>

      <AppText>Multiple Call</AppText>
    </View>
  );
};

export default MultipleCallHeader;
