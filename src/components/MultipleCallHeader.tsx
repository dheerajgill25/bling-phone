import { View, Text, Platform } from "react-native";
import React from "react";
import BackButton from "./BackButton";
import AppText from "./UI/AppText";
import { AppColor } from "../theme/AppColor";

const MultipleCallHeader = () => {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: AppColor.lightBorder,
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
