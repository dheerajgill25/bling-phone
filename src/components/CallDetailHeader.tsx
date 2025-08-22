import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import React from "react";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { AppColor } from "../theme/AppColor";
import Icon from "react-native-vector-icons/Ionicons";
import AppText from "./UI/AppText";
const CallDetailHeader = ({ route, navigation }: NativeStackHeaderProps) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => {
          navigation.goBack();
        }}
        style={{ flex: 0.6 }}
      >
        <Icon name="arrow-back" size={20} color={AppColor.darkPurple} />
      </TouchableOpacity>
      <AppText style={styles.crmDetail}>Customers Details</AppText>
    </View>
  );
};

export default CallDetailHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: AppColor.white,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.lightBorder,
  },
  crmDetail: {
    flex: 1,
    color: AppColor.black,
  },
});
