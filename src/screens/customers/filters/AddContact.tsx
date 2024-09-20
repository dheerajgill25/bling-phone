import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import React, { useEffect, useLayoutEffect, useState } from "react";
import AppTextInput from "../../../components/UI/AppTextInput";
import { AppColor } from "../../../theme/AppColor";
import AppText from "../../../components/UI/AppText";
import AccordionList from "../components/AccordionList";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { doAddNewCustomer, getCrmDetail } from "../../../util/customers";

const AddContact = ({ route }: any) => {
  const style = useStyle();
  const navigation = useNavigation();
  const isView = route?.params?.req?.isView;
  const isFocused = useIsFocused();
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

  const [crmDetails, setCrmDetails] = useState({
    fullName: "",
    name: "",
    phone: "",
    email: "",
    website: "",
    linkedin: "",
    address: "",
    city: "",
    country: "",
    state: "",
    zipcode: "",
    labels: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    phone: "",
    email: "",
    website: "",
    linkedin: "",
    address: "",
    city: "",
    country: "",
    state: "",
    zipcode: "",
    labels: "",
  });
  useEffect(() => {
    if (isView) getCustomerSummary();
  }, [isView]);
  const getCustomerSummary = () => {
    getCrmDetail(route?.params?.req).then((data) => {
      setCrmDetails(data);
    });
  };
  const validateInputs = () => {
    const newErrors = {
      name: "",
      phone: "",
      email: "",
      website: "",
      linkedin: "",
      address: "",
      city: "",
      country: "",
      state: "",
      zipcode: "",
      labels: "",
    };

    let isValid = true;

    if (!crmDetails.name) {
      newErrors.name = "Name is required";
      isValid = false;
    }
    if (!crmDetails.phone) {
      newErrors.phone = "Phone is required";
      isValid = false;
    }
    if (!crmDetails.email) {
      newErrors.email = "Email is required";
      isValid = false;
    }
    if (!crmDetails.address) {
      newErrors.address = "Street is required";
      isValid = false;
    }
    if (!crmDetails.city) {
      newErrors.city = "City is required";
      isValid = false;
    }
    if (!crmDetails.country) {
      newErrors.country = "Country is required";
      isValid = false;
    }
    if (!crmDetails.state) {
      newErrors.state = "State is required";
      isValid = false;
    }
    if (!crmDetails.zipcode) {
      newErrors.zipcode = "Zipcode is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = () => {
    if (validateInputs()) {
      doAddNewCustomer(crmDetails, (success) => {
        console.log(success);
        navigation.goBack();
      });
    } else {
      Alert.alert("Error", "Please fill out all required fields.");
    }
  };

  const basicInfoInputs = [
    <>
      <AppTextInput
        key="name"
        label="Name"
        placeholder="Add Name"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.name || crmDetails?.fullName}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, name: text })}
        editable={!isView}
      />
      {errors.name ? <Text style={style.errorText}>{errors.name}</Text> : null}
    </>,
    <>
      <AppTextInput
        key="phone"
        label="Phone"
        placeholder="Phone"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.phone}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, phone: text })}
        editable={!isView}
      />
      {errors.phone ? (
        <Text style={style.errorText}>{errors.phone}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="email"
        label="Email"
        placeholder="Email"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.email}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, email: text })}
        editable={!isView}
      />
      {errors.email ? (
        <Text style={style.errorText}>{errors.email}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="labels"
        label="Labels"
        placeholder="Labels"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.labels}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, labels: text })}
        editable={!isView}
      />
      {errors.email ? (
        <Text style={style.errorText}>{errors.labels}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="website"
        label="Website"
        placeholder="Website"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.website}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, website: text })}
        editable={!isView}
      />
      {errors.website ? (
        <Text style={style.errorText}>{errors.website}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="linkedin"
        label="Linkedin"
        placeholder="Linkedin"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.linkedin}
        onChangeText={(text) =>
          setCrmDetails({ ...crmDetails, linkedin: text })
        }
        editable={!isView}
      />
      {errors.linkedin ? (
        <Text style={style.errorText}>{errors.linkedin}</Text>
      ) : null}
    </>,
  ];

  const addressInfoInputs = [
    <>
      <AppTextInput
        key="street"
        label="Street"
        placeholder="Street"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.address}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, address: text })}
        editable={!isView}
      />
      {errors.address ? (
        <Text style={style.errorText}>{errors.address}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="city"
        label="City"
        placeholder="City"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.city}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, city: text })}
        editable={!isView}
      />
      {errors.city ? <Text style={style.errorText}>{errors.city}</Text> : null}
    </>,
    <>
      <AppTextInput
        key="country"
        label="Country"
        placeholder="Country"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.country}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, country: text })}
        editable={!isView}
      />
      {errors.country ? (
        <Text style={style.errorText}>{errors.country}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="state"
        label="State"
        placeholder="State"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.state}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, state: text })}
        editable={!isView}
      />
      {errors.state ? (
        <Text style={style.errorText}>{errors.state}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="zipcode"
        label="Zipcode"
        placeholder="Zipcode"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.zipcode}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, zipcode: text })}
        editable={!isView}
      />
      {errors.zipcode ? (
        <Text style={style.errorText}>{errors.zipcode}</Text>
      ) : null}
    </>,
  ];

  return (
    <KeyboardAvoidingView
      style={style.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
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
      {!isView && (
        <View style={style.buttonContainer}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={style.cancelButton}
          >
            <Text style={style.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleSave()}
            style={[style.saveButton]}
          >
            <Text style={style.saveText}>Save</Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

export default AddContact;
const colors = {
  primary: "#7C54F7",
  background: "#FFFFFF",
};
function useStyle() {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 15,
      paddingTop: 10,
      backgroundColor: AppColor.white,
    },
    nofields: {
      fontSize: 11,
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

    errorText: {
      color: "red",
      marginBottom: 5,
      marginTop: -10,
      fontSize: 11,
    },
    buttonContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: colors.background,
      paddingTop: 20,
      borderTopWidth: 1,
      borderColor: "#EAECF0",
    },
    cancelButton: {
      flex: 1,
      borderColor: colors.primary,
      borderWidth: 1,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
      height: 40,
    },
    cancelText: {
      color: colors.primary,
      fontSize: 16,
      fontFamily: AppFontFamily.JOSEFIN_BOLD,
    },
    saveButton: {
      flex: 1,
      backgroundColor: colors.primary,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      height: 40,
    },
    saveText: {
      color: colors.background,
      fontSize: 16,
      fontFamily: AppFontFamily.JOSEFIN_BOLD,
    },
  });
}
