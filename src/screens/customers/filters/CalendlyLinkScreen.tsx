import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Clipboard,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { doAddNewCLink, getClientSummary } from "../../../util/customers";
import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import Busy from "../../../components/Busy";
import { AppColor } from "../../../theme/AppColor";

const colors = {
  primary: AppColor.purple,
  background: AppColor.white,
  textPrimary: AppColor.black,
  textSecondary: AppColor.Charcoal,
  inputBorder: AppColor.inputBorder,
  linkColor: AppColor.link,
  borderColor: AppColor.lightGrey,
  placeholderText: "gray",
  iconColor: "gray",
};

const CalendlyLinkScreen = () => {
  const navigation = useNavigation();
  const [clientDetails, setClientDetails] = useState<any>({});
  const isFocused = useIsFocused();
  const [url, setUrl] = useState("");
  const [isValidUrl, setIsValidUrl] = useState(true);
  const [success, setSuccess] = useState(false);
  const isLoading = useSelector((state: State) => state.loader.isLoading);
  const validateUrl = (text: string) => {
    const calendlyPattern = /^https:\/\/calendly\.com\/[\w-]+(\/[\w-]+)?$/;
    setIsValidUrl(calendlyPattern.test(text));
  };

  useEffect(() => {
    getCustomerSummary();
  }, [isFocused]);

  const getCustomerSummary = () => {
    getClientSummary().then(({ data }) => {
      setClientDetails(data?.client);
    });
  };

  // useLayoutEffect(() => {
  //   navigation.setOptions({
  //     headerShown: true,
  //     header: () => (
  //       <View style={styles.row}>
  //         <TouchableOpacity
  //           onPress={navigation.goBack}
  //           style={styles.backButton}
  //         >
  //           <Icon name="arrow-back" size={24} color={colors.textPrimary} />
  //         </TouchableOpacity>
  //         <Text style={styles.title}>Calendly Link</Text>
  //       </View>
  //     ),
  //   });
  // }, [navigation]);

  const handleSubmit = () => {
    if (url)
      doAddNewCLink(url, (success) => {
        if (success) {
          getCustomerSummary();
          setSuccess(true);
        }
      });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      {isLoading && <Busy />}
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>Current Link</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, styles.currentLinkInput]}
            value={clientDetails?.calenderLink}
            editable={false}
          />
          <TouchableOpacity
            onPress={() => Clipboard.setString(clientDetails?.calenderLink)}
          >
            <Icon name="content-copy" size={24} color={colors.iconColor} />
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Link</Text>
        <TextInput
          style={styles.input}
          placeholder="Add New Link"
          placeholderTextColor={colors.placeholderText}
          value={url}
          onChangeText={(text) => {
            setUrl(text);
            validateUrl(text);
          }}
          autoCapitalize="none"
          keyboardType="url"
        />
        {!isValidUrl && (
          <Text style={styles.errorText}>Please enter a valid URL.</Text>
        )}
        {success && (
          <Text style={styles.successText}>Link Successfully Added</Text>
        )}
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!url || !isValidUrl}
          style={[
            styles.saveButton,
            { opacity: !url || !isValidUrl ? 0.5 : 1 },
          ]}
        >
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  backButton: {
    flex: 1,
    maxWidth: 20,

    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontFamily: AppFontFamily.INTER_REGULAR,
    color: colors.textPrimary,
    flex: 1,
    textAlign: "center",
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 10,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.borderColor,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  input: {
    fontSize: 16,
    color: colors.textPrimary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: colors.inputBorder,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  currentLinkInput: {
    borderWidth: 0,
    paddingHorizontal: 0,
    flex: 1,
    color: colors.linkColor,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.background,
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: AppColor.lightGrey,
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
  errorText: {
    color: "red",
    marginTop: 5,
  },
  successText: {
    color: AppColor.success,
    marginTop: 5,
    fontSize: 10,
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
  },
});

export default CalendlyLinkScreen;
