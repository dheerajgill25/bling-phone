import React, { useLayoutEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { useNavigation } from "@react-navigation/native";
import AppText from "../../../components/UI/AppText";

const colors = {
  primary: "#7C54F7",
  background: "#FFFFFF",
  textPrimary: "#000000",
  textSecondary: "#344054",
  inputBorder: "#D0D5DD",
  linkColor: "#2E90FA",
  borderColor: "#EAECF0",
  placeholderText: "gray",
  iconColor: "gray",
  subtitle: "#475467",
};

const DownloadScreen = () => {
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <View style={styles.row}>
          <TouchableOpacity
            onPress={navigation.goBack}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Download File</Text>
        </View>
      ),
    });
  }, [navigation]);

  return (
    <React.Fragment>
      <View style={styles.container}>
        <Text style={styles.label}>Total Number of Records</Text>
        <View style={styles.inputContainer}>
          <TextInput style={[styles.input]} value="36" editable={false} />
          <AppText style={styles.subtitle}>
            Downloaded file will be in CSV format
          </AppText>
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton}>
          <Text style={styles.saveText}>Download</Text>
        </TouchableOpacity>
      </View>
    </React.Fragment>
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
  },
  title: {
    fontSize: 18,
    fontFamily: AppFontFamily.JOSEFIN_REGULAR,
    color: colors.textPrimary,
    flex: 1,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.borderColor,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 10,
    fontFamily: AppFontFamily.JOSEFIN_MEDIUM,
  },
  subtitle: {
    fontSize: 14,
    color: colors.subtitle,
  },

  inputContainer: {
    marginBottom: 10,
  },

  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.background,
  },
  input: {
    fontSize: 16,
    color: colors.textPrimary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: colors.inputBorder,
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

export default DownloadScreen;
