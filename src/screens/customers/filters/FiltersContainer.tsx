import { useNavigation } from "@react-navigation/native";
import React, { useLayoutEffect, useState } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { navigationRef } from "../../../util/navigation";
import ModalSortComponent from "../components/ModalSortComponent";
import AppText from "../../../components/UI/AppText";
const userAdd = require("../../../../assets/icons/useradd.png");
const Calendar = require("../../../../assets/icons/Calendar.png");
const Upload = require("../../../../assets/icons/Upload.png");
const DescendingSorting = require("../../../../assets/icons/DescendingSorting.png");
const Download = require("../../../../assets/icons/Download.png");

const FiltersContainer = () => {
  const { setOptions, goBack } = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [sortOptions, setSortOptions] = useState([
    { label: "Updated date", value: "updateddate", selected: false },
    { label: "Name", value: "firstName", selected: false },
    { label: "Last Contact", value: "lastContactDate", selected: false },
    { label: "Phone Number", value: "phone", selected: false },
    { label: "Email Address", value: "email", selected: false },
  ]);

  const handleSelect = (index: number) => {
    const updatedOptions = sortOptions.map((option, i) => ({
      ...option,
      selected: i === index,
    }));
    setSortOptions(updatedOptions);
  };

  const handleSave = () => {
    setModalVisible(false);
    const _sortOption = sortOptions.find((element) => element.selected);
    //@ts-ignore
    navigationRef.navigate("Customers", { filter: _sortOption?.value });
  };

  useLayoutEffect(() => {
    setOptions({
      headerShown: true,
      header: () => (
        <View style={styles.header}>
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <Icon name="arrow-back" size={24} color="#000000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Options</Text>
        </View>
      ),
    });
  }, []);
  return (
    <View style={styles.container}>
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          onPress={() => navigationRef.navigate("AddContact", {})}
          style={styles.option}
        >
          <Image source={userAdd} style={styles.icon} />
          <AppText style={styles.optionText}>Add Contact</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigationRef.navigate("Calendly", {})}
          style={styles.option}
        >
          <Image source={Calendar} style={styles.icon} />
          <AppText style={styles.optionText}>Add calendar link</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigationRef.navigate("Download", {})}
          style={styles.option}
        >
          <Image source={Download} style={styles.icon} />
          <AppText style={styles.optionText}>Download this file</AppText>
        </TouchableOpacity>
        {/* <TouchableOpacity
          onPress={() => navigationRef.navigate("UploadFile", {})}
          style={styles.option}
        >
          <Image source={Upload} style={styles.icon} />
          <AppText style={styles.optionText}>Upload file</AppText>
        </TouchableOpacity> */}
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.option}
        >
          <Image source={DescendingSorting} style={styles.icon} />
          <AppText style={styles.optionText}>Sort by</AppText>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          onPress={() => navigationRef.goBack()}
          style={styles.footerButton}
        >
          <Text style={styles.footerButtonText}>Back</Text>
        </TouchableOpacity>
      </View>
      {modalVisible && (
        <ModalSortComponent
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          options={sortOptions}
          onSelect={handleSelect}
          onSave={handleSave}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 8,
  },
  backButton: {
    position: "absolute",
    left: 16,
  },
  backButtonText: {
    fontSize: 24,
    color: "#6B7280",
  },
  headerTitle: {
    fontSize: 18,
    color: "#000000",
    fontFamily: AppFontFamily.JOSEFIN_REGULAR,
  },
  optionsContainer: {
    marginBottom: 16,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  icon: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  optionText: {
    fontSize: 16,
    color: "#000000",
  },
  footer: {
    position: "absolute",
    bottom: 16,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    paddingTop: 10,
    borderColor: "#F2F4F7",
  },
  footerButton: {
    borderColor: "#7C54F7",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 24,
  },
  footerButtonText: {
    color: "#7C54F7",
    fontSize: 16,
    textAlign: "center",
    fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
  },
});

export default FiltersContainer;
