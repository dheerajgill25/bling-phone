import React, { useLayoutEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import CustomDropdown from "../components/CustomDropdown";
import Button from "../../../components/Button";
import AppText from "../../../components/UI/AppText";
import { useNavigation } from "@react-navigation/native";
import MatIcon from "react-native-vector-icons/MaterialIcons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { AppColor } from "../../../theme/AppColor";
const SelectColumnsScreen = () => {
  const navigation = useNavigation();
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <View style={styles.row}>
          <TouchableOpacity
            onPress={navigation.goBack}
            style={styles.backButton}
          >
            <MatIcon name="arrow-back" size={24} color={colors.black} />
          </TouchableOpacity>
          <AppText style={styles.headerTitle}>Select Columns</AppText>
        </View>
      ),
    });
  }, [navigation]);

  const options = [
    { label: "Column 1", value: "column1", iconName: "phone" },
    { label: "Column 2", value: "column2", iconName: "email" },
    { label: "Column 3", value: "column3", iconName: "person" },
  ];

  const handleUpload = () => {
    console.log("Selected:", selectedValue);
    // Add your upload logic here
  };

  return (
    <View style={styles.container}>
      <AppText style={styles.mainHeading}>
        Select columns that corresponds with the customers’ information, you may
        skip irrelevant columns.
      </AppText>
      <View style={styles.dropdownSection}>
        <AppText style={styles.label}>
          Select the Column with Phone Number
        </AppText>
        <CustomDropdown data={options} onValueChange={setSelectedValue} />
      </View>
      <View style={styles.dropdownSection}>
        <AppText style={styles.label}>Select the Column with Email</AppText>
        <CustomDropdown data={options} onValueChange={setSelectedValue} />
      </View>
      <View style={styles.dropdownSection}>
        <AppText style={styles.label}>
          Select the Column with First Name
        </AppText>
        <CustomDropdown data={options} onValueChange={setSelectedValue} />
      </View>
      <View style={styles.dropdownSection}>
        <AppText style={styles.label}>Select the Column with Last Name</AppText>
        <CustomDropdown data={options} onValueChange={setSelectedValue} />
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.cancelButton}>
          <AppText style={styles.cancelButtonText}>Cancel</AppText>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.nextButton]}>
          <AppText style={styles.buttonText}>Next</AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};
const colors = {
  primary: AppColor.purple,
  white: AppColor.white,
  grey: AppColor.lightGray333,
  black: AppColor.black,
  borderColor: AppColor.lightGrey,
  textSecondary: AppColor.slate700,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: AppColor.white,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    position: "absolute",
    bottom: 0,
    left: 20,
    right: 20,
  },
  cancelButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    padding: 5,
    marginRight: 10,
  },
  nextButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    padding: 6,
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
  },
  cancelButtonText: {
    color: colors.primary,
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.borderColor,
  },
  backButton: {
    flex: 1,
    maxWidth: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: AppFontFamily.INTER_REGULAR,
    color: colors.black,
    flex: 1,
    textAlign: "center",
  },
  mainHeading: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    color: AppColor.Charcoal,
    marginBottom: 6,
  },
  dropdownSection: {
    marginBottom: 16,
  },
});

export default SelectColumnsScreen;
