import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import React, { useLayoutEffect, useState } from "react";
import AppTextInput from "../../../components/UI/AppTextInput";
import { AppColor } from "../../../theme/AppColor";
import AppText from "../../../components/UI/AppText";
import AccordionList from "../components/AccordionList";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
const AddContact = () => {
  const style = useStyle();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <View style={style.row}>
          <TouchableOpacity
            onPress={navigation.goBack}
            style={style.backButton}
          >
            <Icon name="arrow-back" size={24} color={"#000"} />
          </TouchableOpacity>
          <Text style={style.title}>Customer Details</Text>
        </View>
      ),
    });
  }, [navigation]);
  const [crmDetails, setCrmDetails] = useState<any>({});
  const basicInfoInputs = [
    <AppTextInput
      label="Name"
      placeholder="Add Name"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.fullName}
      editable={false}
    />,
    <AppTextInput
      label="Phone"
      placeholder="Phone"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.phone}
      editable={false}
    />,
    <AppTextInput
      label="Email"
      placeholder="Email"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.email}
      editable={false}
    />,
    <AppTextInput
      label="Website"
      placeholder="Website"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.website}
      editable={false}
    />,
    <AppTextInput
      label="Linkedin"
      placeholder="Linkedin"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.linkedin}
      editable={false}
    />,
  ];

  const addressInfoInputs = [
    <AppTextInput
      label="Street"
      placeholder="Street"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.address}
      editable={false}
    />,
    <AppTextInput
      label="City"
      placeholder="City"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.city}
      editable={false}
    />,
    <AppTextInput
      label="Country"
      placeholder="Country"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.country}
      editable={false}
    />,
    <AppTextInput
      label="State"
      placeholder="State"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.state}
      editable={false}
    />,
    <AppTextInput
      label="Zipcode"
      placeholder="Zipcode"
      placeholderTextColor={AppColor.textSecondary}
      value={crmDetails?.zipcode}
      editable={false}
    />,
  ];
  return (
    <View style={style.container}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        <AccordionList title="Basic Information" inputs={basicInfoInputs} />
        <AccordionList title="Address Information" inputs={addressInfoInputs} />
        {
          //@ts-ignore
          <AccordionList title="Additional Details" inputs={undefined}>
            <AppText style={style.nofields}>No Fields Found</AppText>
          </AccordionList>
        }
      </ScrollView>
    </View>
  );
};

export default AddContact;
function useStyle() {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 15,
      paddingTop: 10,
      backgroundColor: AppColor.white,
    },
    textInput: {
      backgroundColor: AppColor.white,
      borderWidth: 1,
      borderColor: "blue",
      borderRadius: 10,
      marginBottom: 20,
    },
    nofields: {
      fontSize: 11,
    },
    buttonContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    buttonCall: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flex: 1,
      backgroundColor: AppColor.primary,
      marginBottom: 20,
    },
    buttonEdit: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flex: 1,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderColor: "#EAECF0",
    },
    backButton: {
      flex: 1,
      maxWidth: 20,
    },
    title: {
      fontSize: 18,
      fontFamily: AppFontFamily.JOSEFIN_REGULAR,
      color: AppColor.textPrimary,
      flex: 1,
      textAlign: "center",
    },
  });
}
