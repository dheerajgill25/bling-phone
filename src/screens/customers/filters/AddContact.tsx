import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, } from "react-native";
import React, { useEffect, useLayoutEffect, useState } from "react";
import AppTextInput from "../../../components/UI/AppTextInput";
import { AppColor } from "../../../theme/AppColor";
import AppText from "../../../components/UI/AppText";
import AccordionList from "../../../components/Customers/AccordionList";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { doAddNewCustomer, getCrmDetail } from "../../../util/customers";
import Busy from "../../../components/Busy";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch, State } from "../../../store/app";
import { Button } from "react-native-paper";
import { RecipientType } from "../../../store/voice/call";
import { getAccessToken } from "../../../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../../store/voice/call/outgoingCall";
import { navigationRef } from "../../../util/navigation";

interface IErrors {
  name?: string,
  firstName?: string,
  phone?: string,
  [key: string]: any;
}

const AddContact = ({ route }: any) => {
  const style = useStyle();
  const navigation = useNavigation();
  const isView = route?.params?.req?.isView;
  const isLoading = useSelector((state: State) => state.loader.isLoading);
  const [isDisabled, setIsDisabled] = React.useState(false);
  const dispatch = useDispatch<Dispatch>();

  const [crmDetails, setCrmDetails] = useState({
    firstName: "",
    lastName: "",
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
    location: ""
  });

  const [errors, setErrors] = useState<IErrors>({
    name: "",
    phone: "",
  });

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

  useEffect(() => {
    if (isView) getCustomerSummary();
  }, [isView]);

  const getCustomerSummary = () => {
    getCrmDetail(route?.params?.req).then((data) => {
      data.name = data?.fullName;
      setCrmDetails(data);
    });
  };

  const validateInputs = () => {
    const newErrors = {
      firstName: "",
      phone: "",
    };

    let isValid = true;

    if (!crmDetails.firstName) {
      newErrors.firstName = "Name is required";
      isValid = false;
    }
    if (!crmDetails.phone) {
      newErrors.phone = "Phone is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = () => {
    if (validateInputs()) {
      let _details: any = { ...crmDetails };
      _details.name = `${_details.firstName} ${_details.lastName}`;
      _details.crmId = _details?.id;
      _details.location = `${_details.country}, ${_details.state}, ${_details.zipcode}`;
      console.log(_details);
      doAddNewCustomer(_details, () => {
        navigation.goBack();
      });
    } else {
      Alert.alert("Error", "Please fill out all required fields.");
    }
  };

  const handlePress = (item: { to: string; recipientType: RecipientType }) => {
    if (!isDisabled) {
      setIsDisabled(true);
      doMakeCall({ to: item?.to, recipientType: "number" });
    }
  };

  const doMakeCall = async (item: {
    to: string;
    recipientType: RecipientType;
  }) => {
    const { to, recipientType } = item;
    const tokenAction = await dispatch(getAccessToken());
    if (getAccessToken.rejected.match(tokenAction)) {
      console.error(tokenAction.payload || tokenAction.error);
      return;
    }

    const callAction = await dispatch(
      makeOutgoingCallAction({
        recipientType,
        to,
      })
    );
    if (makeOutgoingCallAction.rejected.match(callAction)) {
      console.error(callAction.payload || callAction.error);
      return;
    }
    //@ts-ignore
    navigation.navigate("Call", {});
    setIsDisabled(false);
  };

  const handleLocationChange = (text: string) => {
    const [country, state, zipcode] = text.split(",").map((item) => item.trim());
    setCrmDetails({
      ...crmDetails,
      location: text, // Combined text for location
      country: country || "",
      state: state || "",
      zipcode: zipcode || "",
    });
    setErrors((prevErrors: any) => ({
      ...prevErrors,
      location: text ? "" : prevErrors.location,
    }));
  };

  const basicInfoInputs = [
    <>
      <AppTextInput
        key="First Name"
        label="First Name"
        placeholder="First Name"
        placeholderTextColor={AppColor.textSecondary}
        defaultValue={crmDetails?.firstName}
        onChangeText={(text) => {
          setCrmDetails({ ...crmDetails, firstName: text });
          setErrors((prevErrors: { firstName: any }) => ({
            ...prevErrors,
            name: text ? "" : prevErrors.firstName,
          }));
        }}
      />
      {errors.name ? (
        <Text style={style.errorText}>{errors.firstName}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="phone"
        label="Phone"
        placeholder="Phone"
        placeholderTextColor={AppColor.textSecondary}
        defaultValue={crmDetails?.phone}
        onChangeText={(text) => {
          setCrmDetails({ ...crmDetails, phone: text });
          setErrors((prevErrors: { phone: any }) => ({
            ...prevErrors,
            phone: text ? "" : prevErrors.phone,
          }));
        }}
        keyboardType="number-pad"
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
        defaultValue={crmDetails?.email}
        onChangeText={(text) => {
          setCrmDetails({ ...crmDetails, email: text });
          setErrors((prevErrors: { email: any }) => ({
            ...prevErrors,
            email: text ? "" : prevErrors.email,
          }));
        }}
        keyboardType="email-address"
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
        defaultValue={crmDetails?.labels}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, labels: text })}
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
        defaultValue={crmDetails?.website}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, website: text })}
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
        defaultValue={crmDetails?.linkedin}
        onChangeText={(text) =>
          setCrmDetails({ ...crmDetails, linkedin: text })
        }
      />
      {errors.linkedin ? (
        <Text style={style.errorText}>{errors.linkedin}</Text>
      ) : null}
    </>,
  ];

  const addressInfoInputs = [
    <>
      <AppTextInput
        key="address"
        label="Address"
        placeholder="Address"
        placeholderTextColor={AppColor.textSecondary}
        defaultValue={crmDetails?.address}
        onChangeText={(text) => setCrmDetails({ ...crmDetails, address: text })}
      />
      {errors.address ? (
        <Text style={style.errorText}>{errors.address}</Text>
      ) : null}
    </>,
    <>
      <AppTextInput
        key="location"
        label=""
        placeholder="Country, State, and Zip Code"
        placeholderTextColor={AppColor.textSecondary}
        value={crmDetails?.location}
        onChangeText={handleLocationChange}
      />
      {errors.location ? (
        <Text style={style.errorText}>{errors.location}</Text>
      ) : null}
    </>,
  ];

  return (
    <KeyboardAvoidingView
      style={style.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      {isLoading && <Busy />}
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        <AccordionList title="Basic Information" inputs={basicInfoInputs} />
        <AccordionList title="Address Information" inputs={addressInfoInputs} />
      </ScrollView>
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
      {isView && (
        <View style={style.buttonContainer}>
          <Button
            disabled={isDisabled}
            onPress={() => {
              handlePress({
                to: crmDetails?.phone,
                recipientType: "number",
              });
            }}
            icon={"phone"}
            style={style.buttonCall}
            mode="contained"
            textColor="white"
          >
            <AppText>Call</AppText>
          </Button>
          <Button
            style={style.buttonCall}
            textColor="white"
            mode="outlined"
            icon={"message"}
            onPress={() =>
              navigationRef.current?.navigate("ChatSupport", {
                data: { phoneNumber: crmDetails?.phone, modalVisible: true },
              })
            }
          >
            Message
          </Button>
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
      fontFamily: AppFontFamily.INTER_REGULAR,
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
      gap: 10,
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
      fontFamily: AppFontFamily.INTER_BOLD,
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
      fontFamily: AppFontFamily.INTER_BOLD,
    },
    buttonCall: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flex: 1,
      backgroundColor: AppColor.primary,
      borderRadius: 8,
      zIndex: 999,
    },
  });
}
