import React from "react";
import { View, Text, Platform } from "react-native";

// components
import BackButton from "./BackButton";
import AppText from "./UI/AppText";

const MultipleCallHeader = (): React.JSX.Element => {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
        paddingBottom: 15,
        paddingTop: Platform.OS == "android" ? 15 : 0,
      }}
    >
      <View style={{ flex: 0.5 }}>
        <BackButton />
      </View>

      <AppText style={{ color: "black" }}>Multiple Call</AppText>
    </View>
  );
};

export default MultipleCallHeader;
