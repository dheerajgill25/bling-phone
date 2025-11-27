import React, { useState } from "react";
import { View, ScrollView, Image, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
import AppTextInput from "../../components/UI/AppTextInput";
import AppText from "../../components/UI/AppText";
import { useRoute } from "@react-navigation/native";

import AppButton from "../../components/UI/AppButton";
import { useCreateCRMContact } from "./hooks/useCreateCRMContact";
import { formatDateTime } from "./hooks/function";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import { navigationRef } from "../../util/navigation";
import Icon from "react-native-vector-icons/Ionicons";

const AddCallInformation: React.FC = () => {
  const [contactData, setContactData] = useState<{
    name: string | null;
    email: string | null;
    phoneNumber: string | null;
  }>({
    name: null,
    email: null,
    phoneNumber: null,
  });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    duration: "",
    purpose: "",
    notes: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    phoneNumber: "",
    duration: "",
    purpose: "",
    email: "",
  });

  // const [recordUrl, setRecordUrl] = useState<string>('');
  const { mutate: createCRMContact, isPending } = useCreateCRMContact();
  const userData = useSelector((state: State) => state.appUser.userData);
  const clientId =
    userData?.client?.id || userData?.clientId || userData?.agentId;
  const rawPhone = contactData.phoneNumber || formData.phoneNumber || "";
  const currentDate = formatDateTime().formatted;
  const phone = rawPhone.startsWith("+") ? rawPhone.slice(1) : rawPhone;

  const route = useRoute<any>();
  React.useEffect(() => {
    const incoming = route?.params?.req;

    if (
      incoming &&
      (incoming.fullName || incoming.name || incoming.phone || incoming.email)
    ) {
      setContactData({
        name: incoming.fullName ?? incoming.name ?? null,
        email: incoming.email ?? null,
        phoneNumber: incoming.phone ?? null,
      });
    } else {
      setContactData({ name: null, email: null, phoneNumber: null });
    }
  }, [route?.params?.data]);

  const validateForm = () => {
    const newErrors = {
      name: "",
      phoneNumber: "",
      duration: "",
      purpose: "",
      email: "",
    };
    let isValid = true;

    if (!contactData.name && !formData.name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    }

    if (!contactData.phoneNumber && !formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
      isValid = false;
    }

    const emailToCheck = contactData.email || formData.email;
    if (emailToCheck && emailToCheck.trim().length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailToCheck.trim())) {
        newErrors.email = "Please enter a valid email address";
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fill in all required fields");
      return;
    }

    if (!userData || !clientId) {
      Alert.alert("Alert", "Unable to get client data. Please try again.");
      return;
    }

    try {
      const contactName = contactData.name || formData.name;
      const contactPhone =
        contactData.phoneNumber || formData.phoneNumber || "";
      const contactEmail = contactData.email || formData.email || "";

      const fd = new FormData();

      fd.append("address", "");
      fd.append("agentCombineCrm", String(userData.agentCombineCrm ?? true));
      fd.append("agentCombineIds", String(userData.agentId ?? clientId));
      fd.append("city", "");
      fd.append("clientId", String(clientId));
      fd.append("combineCrm", String(userData.client.combineCrm ?? false));
      fd.append("createdDate", currentDate);
      fd.append("email", contactEmail || "");
      fd.append("lastDate", currentDate);
      fd.append("lastSource", "Manually Added");
      fd.append("linkedin", "");
      fd.append("modifiedBy", userData?.name || "Bling Manager");
      fd.append("modifiedById", String(userData.agentId || clientId));
      fd.append("name", contactName);
      fd.append("noteImportant", "false");
      fd.append("notes", formData.notes || "");
      fd.append("phone", contactPhone || "");
      fd.append("rating", "0");
      fd.append("review", "");
      fd.append("state", "");
      fd.append("status", "No Status");
      fd.append("tag", "");
      fd.append("website", "");
      fd.append("zipcode", "");

      const submitForm = () => {
        createCRMContact(fd, {
          onSuccess: () => {
            setFormData({
              name: "",
              email: "",
              phoneNumber: "",
              duration: "",
              purpose: "",
              notes: "",
            });
          },
        });
      };

      submitForm();

      if (route.params?.req?.onContactCreated) {
        route.params.req.onContactCreated(formData);
      }

      navigationRef.goBack();
    } catch (e) {
      console.log("Error:", e);
    }
  };

  const renderContactSection = () => {
    if (contactData.name || contactData.phoneNumber) {
      return (
        <>
          <View style={styles.nameRow}>
            <AppText variant="body" color={AppColor.Charcoal}>
              Name
            </AppText>
            <AppText variant="menuLabel" color={AppColor.Charcoal}>
              {contactData.name}
            </AppText>
          </View>
          <AppTextInput
            label="Phone number"
            readOnly
            value={contactData.phoneNumber || ""}
            errorText={errors.phoneNumber}
            editable={false}
            keyboardType="phone-pad"
            // maxLength={10}
          />
        </>
      );
    }

    return (
      <>
        <AppTextInput
          label="Name"
          required
          placeholder="Enter name"
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          errorText={errors.name}
        />
        <AppTextInput
          label="Phone number"
          required
          placeholder="Enter phone number"
          value={formData.phoneNumber}
          onChangeText={(text) =>
            setFormData({ ...formData, phoneNumber: text })
          }
          errorText={errors.phoneNumber}
          keyboardType="phone-pad"
          // maxLength={10}
        />
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.headerContainer}>
          <Image
            source={require("../../../assets/icons/AddCallInformationIcon.png")}
            resizeMode={"stretch"}
            style={styles.logo}
          />
          <View style={styles.headerContent}>
            <AppText variant={"headerTitle"}>Add New Contact</AppText>
            <AppText variant="caption" color={AppColor.gray888F9A}>
              Fill in the required details below
            </AppText>
          </View>
        </View>
        <View style={styles.callDetailsContainer}>
          <View style={styles.detailsCard}>
            <AppText variant="body">Customers details</AppText>
            {/* <View style={styles.callTypeWrapper}>
              <AppText variant="caption" style={styles.callTypeLabel}>
                Call type:
              </AppText>
              <View style={styles.callTypeValueWrapper}>
                <Image
                  source={require('../../../assets/icons/incomingCallIcon2.png')}
                  resizeMode={'stretch'}
                  style={styles.callTypeIcon}
                />
                <AppText variant="caption" style={styles.callTypeValue}>
                  Incoming call
                </AppText>
              </View>
            </View> */}
          </View>
          <View style={styles.formWrapper}>
            {renderContactSection()}

            <AppTextInput
              label="Email (optional)"
              placeholder="Enter email"
              value={contactData?.email ? contactData.email : formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              errorText={errors?.email}
            />
            {/* <AppTextInput
              label="Notes (optional)"
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              multiline
              numberOfLines={4}
              style={[styles.input, styles.textArea]}
              placeholder="Add any additional notes about this call"
            /> */}
          </View>

          <AppButton
            label="Next"
            width={"100%"}
            rightSvg={
              <Icon name="chevron-forward" size={20} color={AppColor.white} />
            }
            onPress={handleSave}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: AppColor.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 18,
  },
  headerContainer: {
    paddingTop: 24,
    paddingBottom: 24,
    borderBottomWidth: 0.62,
    borderBottomColor: AppColor.Gainsboro,
    shadowColor: "#00000040",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 1.23,
    elevation: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  logo: {
    width: 61,
    height: 61,
    marginBottom: 18,
  },
  headerContent: {
    flexDirection: "column",
    gap: 6,
    alignItems: "center",
  },
  fileIcon: {
    width: 24,
    height: 24,
    marginRight: 7,
  },

  callDetailsContainer: {
    paddingBottom: 32,
    paddingHorizontal: 12,
    paddingTop: 18,
  },
  callDetailsWrapper: {
    padding: 12,
    flexDirection: "column",
    gap: 15,
    marginBottom: 10,
  },
  callTypeWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  callTypeLabel: {
    flex: 1,
  },
  callTypeValueWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  callTypeIcon: {
    width: 14,
    height: 14,
  },
  callTypeValue: {
    color: AppColor.blueTextLink,
    fontFamily: AppFontFamily.INTER_REGULAR,
    fontSize: 14,
  },
  detailsCard: {
    backgroundColor: AppColor.ghostWhiteTwo,
    borderRadius: 12,
    paddingVertical: 15,
    paddingLeft: 15,
    paddingRight: 28,
    marginBottom: 15,
    gap: 5,
  },
  detailsRow: {
    flexDirection: "row",
    marginBottom: 15,
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
  },
  detailsLabel: {
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    fontSize: 17,
    alignSelf: "flex-start",
    lineHeight: 20,
    width: "44%",
  },
  detailsText: {
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
    fontSize: 14,
    lineHeight: 17,
    alignSelf: "flex-start",
    width: "56%",
  },
  formWrapper: {
    marginBottom: 31,
  },
  nameRow: {
    flexDirection: "column",
    marginBottom: 16,
    gap: 5,
  },

  uploadSection: {
    paddingTop: 3,
  },
  uploadButton: {
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    borderColor: "#845DF4",
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 24,
  },
  uploadIcon: {
    width: 49,
    height: 49,
    marginBottom: 20,
  },

  saveButtonWrapper: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: AppColor.purple,
    borderColor: AppColor.purple,
    borderRadius: 9,
    borderWidth: 1,
    paddingVertical: 12,
    shadowColor: "#1018280D",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1.2 },
    shadowRadius: 2,
    elevation: 2,
  },
  saveIcon: {
    width: 22,
    height: 22,
    marginRight: 6,
  },
  saveText: {
    color: AppColor.white,
    fontSize: 17,
  },
  input: {
    marginBottom: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
});
export default AddCallInformation;
