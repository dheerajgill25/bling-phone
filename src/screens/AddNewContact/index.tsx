import { View, Text, ScrollView, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, Image, } from "react-native";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AppColor, AppFontFamily } from "./../../theme";
import AppTextInput from "../../components/UI/AppTextInput";
import { doAddNewCustomer, getCrmDetail, getCrmStatus, } from "./../../util/customers";
import AppText from "../../components/UI/AppText";
import { formatPhoneNumber } from "../../util/behavior";
import NotesComponent from "../../components/Customers/NotesComponent";
import Select from "../../components/Select";
import AppTextInputWithChips from "./AppTextInputWithChips";
import CallMessageButton from "../../components/CallMessageButton";
import { RecipientType } from "../../store/voice/call";
import { getAccessToken } from "../../store/voice/accessToken";
import { useDispatch } from "react-redux";
import { Dispatch } from "../../store/app";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../store/voice/call/outgoingCall";
import { setMessageModal } from "../../store/appUser";
import { navigationRef } from "../../util/navigation";
import { StackNavigationProp } from "../types";

export interface ICrmDetails {
  id?: string;
  crmId?: string;
  name: string;
  firstName: string;
  phone: string;
  email?: string;
  website?: string;
  linkedin?: string;
  labels: string[];
  address?: string;
  city?: string;
  country?: string;
  state?: string;
  zipcode?: string;
  fullName?: string;
  status?: string;
  location?: string;
  customerNumber?: string;
  crmNotes?: string[];
}

interface ICrmErrors {
  name?: string,
  firstName?: string,
  phone?: string,
  [key: string]: any;
}

interface ICrmStatus {
  [key: string]: string;
}

const AddNewContact = ({ route }: any) => {
  const style = useStyle();
  const navigation = useNavigation<StackNavigationProp<"App">>();
  const isView = route?.params?.req?.isView;
  const [isDisabled, setIsDisabled] = useState(false);
  const dispatch = useDispatch<Dispatch>();
  const scrollRef = useRef<ScrollView>(null);
  const [crmDetails, setCrmDetails] = useState<ICrmDetails>({
    firstName: "",
    name: "",
    phone: "",
    email: "",
    website: "",
    linkedin: "",
    labels: [],
    address: "", // Merged "street and city"
    location: "", // Merged "zip, state, and country"
    country: "",
    state: "",
    zipcode: "",
    city: "",
  });
  const [errors, setErrors] = useState<ICrmErrors>({
    name: "",
    phone: "",
  });
  const [crmStatus, setCrmStatus] = useState<ICrmStatus[]>();

  // useLayoutEffect(() => {
  //   navigation.setOptions({
  //     headerShown: true,
  //     header: () => (
  //       <View style={style.row}>
  //         <TouchableOpacity
  //           onPress={navigation.goBack}
  //           style={style.backButton}
  //         >
  //           <Icon name="arrow-back" size={24} color={AppColor.textPrimary} />
  //         </TouchableOpacity>
  //         <Text style={style.headerTitle}>
  //           {isView ? "Customer Details" : "New Contact"}
  //         </Text>
  //       </View>
  //     ),
  //   });
  // }, [navigation]);

  useEffect(() => {
    if (isView) getCustomerSummary();
  }, [isView]);

  useEffect(() => {
    getCrmStatusforSelect();
  }, []);

  const getCustomerSummary = () => {
    getCrmDetail(route?.params?.req).then((data) => {
      data.name = data?.fullName;
      data.labels =
        data?.labels &&
          data?.labels?.trim() !== "null" &&
          data?.labels?.trim() !== ""
          ? data.labels?.trim()?.split(/\s+/)
          : [];
      setCrmDetails(data);
    });
  };

  const getCrmStatusforSelect = () => {
    getCrmStatus(route?.params?.req).then((respnse) => {
      setCrmStatus(respnse);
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
      _details.name = `${_details.firstName}`;
      _details.crmId = _details?.id;
      delete _details?.id;
      delete _details?.fullName;
      delete _details?.firstName;
      delete _details?.lastName;
      delete _details?.location;
      _details.labels = _details.labels?.toString();
      doAddNewCustomer(_details, () => {
        navigation.navigate("Customers");
      });
    } else {
      Alert.alert("Error", "Name and Phone are required fields.");
    }
  };

  const handlePress = async ({
    to,
    recipientType,
  }: {
    to: string;
    recipientType: RecipientType;
  }) => {
    if (isDisabled) return;
    setIsDisabled(true);
    await initiateCall({ to, recipientType });
    setIsDisabled(false);
  };

  const initiateCall = async ({
    to,
    recipientType,
  }: {
    to: string;
    recipientType: RecipientType;
  }) => {
    try {
      const tokenAction = await dispatch(getAccessToken());
      if (getAccessToken.rejected.match(tokenAction)) throw tokenAction.error;

      const callAction = await dispatch(
        makeOutgoingCallAction({ to, recipientType })
      );
      if (makeOutgoingCallAction.rejected.match(callAction))
        throw callAction.error;
      //@ts-ignore
      navigation.navigate("Call", {});
    } catch (error) {
      console.error(error);
    }
  };
  const scrollToEnd = () => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 1000);
  };

  return (
    <>
      <KeyboardAvoidingView
        style={style.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
      >
        <ScrollView
          style={style.scrollContainer}
          bounces={false}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          ref={scrollRef}
        >
          {crmDetails?.firstName && crmDetails?.phone ? (
            <View style={style.imageContainer}>
              <AppText style={style.textTitle}>{crmDetails?.firstName}</AppText>
              <AppText style={style.textSubtitle}>
                {formatPhoneNumber(crmDetails?.phone)}
              </AppText>
              <AppText style={style.textSubtitle}>{crmDetails?.email}</AppText>
            </View>
          ) : null}

          {isView && (
            <CallMessageButton
              onPressCall={() =>
                handlePress({
                  to: crmDetails?.customerNumber || "",
                  recipientType: "number",
                })
              }
              onPressMessage={() => {
                dispatch(
                  setMessageModal({
                    show: true,
                    customerNo: crmDetails.phone,
                  })
                );
                navigationRef.current?.navigate("ChatSupport", {
                  data: {},
                });
              }}
            />
          )}

          <Text style={style.topHeadTitle}>Basic Information:</Text>
          <View style={style.inputContainer}>
            <View style={style.inputLayout}>
              <AppTextInput
                key="First Name"
                label="Name"
                placeholder="Full Name"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.fullName}
                onChangeText={(text) => {
                  setCrmDetails({ ...crmDetails, fullName: text });
                  setErrors((prevErrors: { fullName: string }) => ({
                    ...prevErrors,
                    name: text ? "" : prevErrors.fullName,
                  }));
                }}
              />
              {errors.name ? (
                <Text style={style.errorText}>{errors.fullName}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="phone"
                label="Phone Number"
                placeholder="Contact Number"
                placeholderTextColor={AppColor.textSecondary}
                value={crmDetails?.phone}
                onChangeText={(text) => {
                  const numericText = text.replace(/[^0-9]/g, "");

                  setCrmDetails({ ...crmDetails, phone: numericText });
                  if (text !== numericText) {
                    setErrors((prevErrors: any) => ({
                      ...prevErrors,
                      phone: "Please enter only numbers.",
                    }));
                  } else {
                    setErrors((prevErrors: any) => ({
                      ...prevErrors,
                      phone: "", // Clear the error if the input is valid
                    }));
                  }
                }}
                keyboardType="numeric"
                maxLength={10}
              />

              {errors.phone ? (
                <Text style={style.errorText}>{errors.phone}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <Select
                label="Status"
                onSelect={(v) => {
                  setCrmDetails({
                    ...crmDetails,
                    status: v,
                  });
                }}
                options={crmStatus?.map((item) => ({
                  label: item.name,
                  value: item.name,
                }))}
                value={crmDetails?.status}
                empty={crmStatus?.length == 0}
              />
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="email"
                label="Email"
                placeholder="Email Address"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.email}
                onChangeText={(text) => {
                  setCrmDetails({ ...crmDetails, email: text });
                  setErrors((prevErrors: { email: string }) => ({
                    ...prevErrors,
                    email: text ? "" : prevErrors.email,
                  }));
                }}
                keyboardType="email-address"
              />
              {errors.email ? (
                <Text style={style.errorText}>{errors.email}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <AppTextInputWithChips
                setCrmDetails={setCrmDetails}
                crmDetails={crmDetails}
              />
              {/* <AppTextInput
                key="labels"
                label="Labels"
                placeholder="Search or Add Label"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.labels}
                onChangeText={(text) =>
                  setCrmDetails({ ...crmDetails, labels: text })
                }
              /> */}
              {errors.email ? (
                <Text style={style.errorText}>{errors.labels}</Text>
              ) : null}
              <Text style={style.addLabelDesc}>
                Type and Press Enter to add Label OR Select from the list below
              </Text>
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="website"
                label="Website"
                placeholder="Search or Add Label"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.website}
                onChangeText={(text) =>
                  setCrmDetails({ ...crmDetails, website: text })
                }
              />
              {errors.website ? (
                <Text style={style.errorText}>{errors.website}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="linkedin"
                label="Linkedin"
                placeholder="Search or Add Label"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.linkedin}
                onChangeText={(text) =>
                  setCrmDetails({ ...crmDetails, linkedin: text })
                }
              />
              {errors.linkedin ? (
                <Text style={style.errorText}>{errors.linkedin}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="address"
                label="Address"
                placeholder="Street"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.address}
                onChangeText={(text) => {
                  setCrmDetails({ ...crmDetails, address: text });
                  setErrors((prevErrors: any) => ({
                    ...prevErrors,
                    address: text ? "" : prevErrors.address,
                  }));
                }}
              />
              {errors.address ? (
                <Text style={style.errorText}>{errors.address}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="City"
                label="City"
                placeholder="City"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.city}
                onChangeText={(text) => {
                  setCrmDetails({ ...crmDetails, city: text });
                  setErrors((prevErrors: any) => ({
                    ...prevErrors,
                    city: text ? "" : prevErrors.address,
                  }));
                }}
              />
              {errors.address ? (
                <Text style={style.errorText}>{errors.address}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="country"
                label="Country"
                placeholder="Enter Country"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.country}
                onChangeText={(text) => {
                  setCrmDetails({ ...crmDetails, country: text });
                  setErrors((prevErrors: any) => ({
                    ...prevErrors,
                    country: text ? "" : prevErrors.country,
                  }));
                }}
              />
              {errors.country ? (
                <Text style={style.errorText}>{errors.country}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="state"
                label="State"
                placeholder="Enter State"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.state}
                onChangeText={(text) => {
                  setCrmDetails({ ...crmDetails, state: text });
                  setErrors((prevErrors: any) => ({
                    ...prevErrors,
                    state: text ? "" : prevErrors.state,
                  }));
                }}
              />
              {errors.state ? (
                <Text style={style.errorText}>{errors.state}</Text>
              ) : null}
            </View>
            <View style={style.inputLayout}>
              <AppTextInput
                key="zipcode"
                label="Zip Code"
                placeholder="Enter Zip Code"
                placeholderTextColor={AppColor.textSecondary}
                defaultValue={crmDetails?.zipcode}
                onChangeText={(text) => {
                  setCrmDetails({ ...crmDetails, zipcode: text });
                  setErrors((prevErrors: any) => ({
                    ...prevErrors,
                    zipcode: text ? "" : prevErrors.zipcode,
                  }));
                }}
                keyboardType="numeric"
              />
              {errors.zipcode ? (
                <Text style={style.errorText}>{errors.zipcode}</Text>
              ) : null}
            </View>
          </View>
          {isView && (
            <NotesComponent
              request={route?.params?.req}
              notes={crmDetails?.crmNotes}
              onRefresh={() => getCustomerSummary()}
              scrollToEnd={scrollToEnd}
            />
          )}
        </ScrollView>
        <View style={style.buttonContainer}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={style.cancelButton}
          >
            <Text style={style.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[style.saveButton]}
            onPress={() => handleSave()}
          >
            <Text style={style.saveText}>Save</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </>
  );
};

export default AddNewContact;
function useStyle() {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: 10,
      backgroundColor: AppColor.white,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    backButton: {
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: {
      fontSize: 18,
      fontFamily: AppFontFamily.INTER_REGULAR,
      color: AppColor.textPrimary,
      flex: 1,
      textAlign: "center",
    },
    topHeadTitle: {
      fontSize: 14,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.textPrimary,
      paddingVertical: 10,
    },
    inputContainer: {
      paddingVertical: 10,
    },
    addLabelDesc: {
      fontSize: 12,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.textPrimary,
      paddingBottom: 20,
    },
    buttonContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: AppColor.white,
      paddingVertical: 20,
      borderTopWidth: 1,
      borderColor: AppColor.border,
      gap: 10,
      paddingHorizontal: 15,
      marginTop: 15,
    },
    cancelButton: {
      flex: 1,
      borderColor: AppColor.purple,
      borderWidth: 1,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
      height: 40,
    },
    cancelText: {
      color: AppColor.purple,
      fontSize: 16,
      fontFamily: AppFontFamily.INTER_BOLD,
    },
    saveButton: {
      flex: 1,
      backgroundColor: AppColor.purple,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      height: 40,
    },
    saveText: {
      color: AppColor.white,
      fontSize: 16,
      fontFamily: AppFontFamily.INTER_BOLD,
    },
    scrollContainer: {
      paddingHorizontal: 15,
    },
    errorText: {
      color: AppColor.red,
      marginBottom: 5,
      marginTop: -10,
      fontSize: 11,
    },
    inputLayout: {
      marginBottom: 5,
    },
    imageContainer: {
      alignItems: "center",
      marginBottom: 20,
    },
    imageWrapper: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: AppColor.border,
      justifyContent: "center",
      alignItems: "center",
    },
    image: {
      width: "100%",
      height: "100%",
      borderRadius: 50,
    },
    imagePlaceholder: {
      color: AppColor.border,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      fontSize: 12,
    },
    textTitle: {
      fontSize: 18,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      marginTop: 10,
      color: "#344054",
    },
    textSubtitle: {
      fontSize: 14,
      fontFamily: AppFontFamily.INTER_REGULAR,
      color: "#344054",
    },
  });
}
