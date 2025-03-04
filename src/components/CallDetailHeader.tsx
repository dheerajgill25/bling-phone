import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";

import Icon from "react-native-vector-icons/Ionicons";

// components
import AppText from "./UI/AppText";
import { AppColor } from "../theme/AppColor";

const CallDetailHeader = ({
  route,
  navigation,
}: NativeStackHeaderProps): React.JSX.Element => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => {
          navigation.goBack();
        }}
        style={{ flex: 0.5 }}
      >
        <Icon name="arrow-back" size={20} color={AppColor.primary} />
      </TouchableOpacity>
      <AppText style={styles.crmDetail}>Customers Details</AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColor.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EAECF0",
  },
  crmDetail: {
    color: "black",
  },
});

export default CallDetailHeader;
