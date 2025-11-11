import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  AppState,
  Linking,
} from "react-native";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AppColor, AppFontFamily } from "./../../theme";
import AppTextInput from "../../components/UI/AppTextInput";
import {
  doAddNewCustomer,
  getCrmDetail,
  getCrmStatus,
} from "./../../util/customers";
import AppText from "../../components/UI/AppText";
import { formatPhoneNumber } from "../../util/behavior";
import NotesComponent from "../customers/components/NotesComponent";
import Select from "../../components/Select";
import AppTextInputWithChips from "./AppTextInputWithChips";
import CallMessageButton from "../CallHistory/Components/CallMessageButton";
import { RecipientType } from "../../store/voice/call";
import { getAccessToken } from "../../store/voice/accessToken";
import { useDispatch } from "react-redux";
import { Dispatch } from "../../store/app";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../store/voice/call/outgoingCall";
import { setMessageModal } from "../../store/appUser";
import { navigationRef } from "../../util/navigation";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AddNewContact = ({ route }: any) => {
  const style = useStyle();
  const navigation = useNavigation<any>();
  const isView = route?.params?.req?.isView;
  const routeDataName =
    route?.params?.req?.fullName ||
    route?.params?.req?.name ||
    route?.params?.req?.firstName ||
    "";
  const routeDataPhone =
    route?.params?.req?.phone ||
    route?.params?.req?.customerNumber ||
    "";

  const [isDisabled, setIsDisabled] = useState(false);
  const dispatch = useDispatch<Dispatch>();
  const scrollRef = useRef<ScrollView>(null);
  const [callHistory, setCallHistory] = useState<{
    id: string;
    customerNumber: string;
    customerName: string;
    callType: string;
    startTime: string;
    endTime?: string;
    duration?: number;
    callStatus?: "completed" | "no_call_made" | "pending";
  }[]>([]);
  const [dialerOpenTime, setDialerOpenTime] = useState<number | null>(null);
  const [currentCallId, setCurrentCallId] = useState<string | null>(null);
  const [crmDetails, setCrmDetails] = useState<any>({
    firstName: "",
    name: routeDataName || "",
    fullName: routeDataName || "",
    phone: routeDataPhone || "",
    email: "",
    website: "",
    linkedin: "",
    labels: "",
    address: "", // Merged "street and city"
    location: "", // Merged "zip, state, and country"
    country: "",
    state: "",
    zipcode: "",
    city: "",
  });

  const [errors, setErrors] = useState<any>({
    name: "",
    phone: "",
  });
  const [crmStatus, setCrmStatus] = useState<any[]>([]);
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
  useEffect(() => {
    // Load existing call history
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("callHistory");
        if (stored) setCallHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Error loading call history:", e);
      }
    })();
  }, []);

  const saveCallHistory = async (history: typeof callHistory) => {
    try {
      await AsyncStorage.setItem("callHistory", JSON.stringify(history));
    } catch (e) {
      console.error("Error saving call history:", e);
    }
  };

  // Detect return from dialer and mark status
  useEffect(() => {
    const sub = AppState.addEventListener("change", async (next) => {
      if (next === "active" && dialerOpenTime && currentCallId) {
        const elapsed = Date.now() - dialerOpenTime;
        if (elapsed < 3000) {
          const updated = callHistory.map((c) =>
            c.id === currentCallId ? { ...c, callStatus: "no_call_made" as const } : c
          );
          setCallHistory(updated);
          await saveCallHistory(updated);
        } else {
          const endTime = new Date().toISOString();
          const callStartTime = callHistory.find((c) => c.id === currentCallId)?.startTime;
          const duration = callStartTime
            ? Math.floor((new Date(endTime).getTime() - new Date(callStartTime).getTime()) / 1000)
            : 0;
          const updated = callHistory.map((c) =>
            c.id === currentCallId ? { ...c, callStatus: "completed" as const, endTime, duration } : c
          );
          setCallHistory(updated);
          await saveCallHistory(updated);
        }
        setDialerOpenTime(null);
        setCurrentCallId(null);
      }
    });
    return () => sub.remove();
  }, [dialerOpenTime, currentCallId, callHistory]);
  const getCustomerSummary = () => {
    getCrmDetail(route?.params?.req).then((data) => {
      data.name = data?.fullName || data?.name;
      // labels can also be in data.label if not in data.labels
      const labelsStr =
        (typeof data?.labels === "string" && data?.labels?.trim() !== "null" && data?.labels?.trim() !== "")
          ? data.labels
          : (typeof data?.label === "string" && data?.label?.trim() !== "null" && data?.label?.trim() !== "")
            ? data.label
            : "";
      data.labels = labelsStr ? labelsStr.trim().split(/\s+/) : [];
      setCrmDetails((prev: any) => ({
        ...prev,
        ...data,
        // Prefer info in CRM detail, fallback to route data
        name: data?.name || prev.name,
        fullName: data?.fullName || data?.name || prev.fullName || prev.name,
        phone: data?.phone || prev.phone,
      }));
    });
  };

  const getCrmStatusforSelect = () => {

    let request = { ...route?.params?.req };
    if (!request?.phone && crmDetails?.phone) {
      request.phone = crmDetails.phone;
    }
    getCrmStatus(request).then((respnse) => {
      setCrmStatus(respnse);
    });
  };

  const validateInputs = () => {
    const newErrors = {
      fullName: "",
      phone: "",
    };

    let isValid = true;
    if (!crmDetails.fullName) {
      newErrors.fullName = "Name is required";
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
      _details.name = `${_details.fullName}`;
      _details.crmId = _details?.id;
      delete _details?.id;
      delete _details?.fullName;
      delete _details?.firstName;
      delete _details?.lastName;
      delete _details?.location;
      _details.labels = _details.labels?.toString();
      console.log("_details", _details)
      doAddNewCustomer(_details, () => {
        navigation.navigate("Customers");
      });
    } else {
      Alert.alert("Error", "Name and Phone are required fields.");
    }
  };
  // Open native dialer and create call log entry
  const handlePress = async ({
    to,
  }: {
    to: string;
  }) => {
    if (isDisabled) return;
    setIsDisabled(true);
    try {
      const number = (to || "").replace(/\s/g, "");
      if (!number) {
        Alert.alert("Error", "No valid phone number available");
        return;
      }
      const newCallId = `call-${Date.now()}`;
      const newEntry = {
        id: newCallId,
        customerNumber: number,
        customerName: crmDetails?.fullName || crmDetails?.name || "Unknown",
        callType: "outgoing_call",
        startTime: new Date().toISOString(),
        callStatus: "pending" as const,
      };
      const updated = [newEntry, ...callHistory];
      setCallHistory(updated);
      await saveCallHistory(updated);

      // track dialer session
      setDialerOpenTime(Date.now());
      setCurrentCallId(newCallId);

      const url = Platform.OS === "ios" ? `telprompt:${number}` : `tel:${number}`;
      Linking.openURL(url).catch((err: Error) => {
        Alert.alert("Error", "Unable to open dial pad");
        console.error("Dial pad error:", err);
      });
    } finally {
      setIsDisabled(false);
    }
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

  // --- Show Name and Phone from route data if available, else fallback to CRM details; hide if not present ---
  const nameToShow = routeDataName || crmDetails?.firstName || crmDetails?.fullName || crmDetails?.name;
  const phoneToShow = routeDataPhone || crmDetails?.phone;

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
          {(!!nameToShow && !!phoneToShow) ? (
            <View style={style.imageContainer}>
              <AppText style={style.textTitle}>{nameToShow}</AppText>
              <AppText style={style.textSubtitle}>
                {formatPhoneNumber(phoneToShow)}
              </AppText>
              <AppText style={style.textSubtitle}>{crmDetails?.email}</AppText>
            </View>
          ) : null}

          {isView && (
            <CallMessageButton
              onPressCall={() =>
                handlePress({
                  to:
                    crmDetails?.phone ||
                    route?.params?.req?.phone ||
                    crmDetails?.customerNumber ||
                    ""
                })
              }
              onPressMessage={() => {
                const msgPhone = crmDetails.phone || route?.params?.req?.phone || "";
                dispatch(
                  setMessageModal({
                    show: true,
                    customerNo: msgPhone,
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
                defaultValue={nameToShow}
                onChangeText={(text) => {
                  setCrmDetails({ ...crmDetails, fullName: text });
                  setErrors((prevErrors: { fullName: any }) => ({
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
                value={phoneToShow}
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
              request={{ ...route?.params?.req, phone: route?.params?.req?.phone || crmDetails?.phone }}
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
      color: AppColor.Charcoal,
    },
    textSubtitle: {
      fontSize: 14,
      fontFamily: AppFontFamily.INTER_REGULAR,
      color: AppColor.Charcoal,
    },
  });
}
