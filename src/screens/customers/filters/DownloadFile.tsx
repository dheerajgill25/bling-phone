import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Linking,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import Share from "react-native-share";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { useNavigation } from "@react-navigation/native";
import AppText from "../../../components/UI/AppText";
import { getCustomerTableData } from "../../../util/customers";
import RNFS from "react-native-fs";
import { AppColor } from "../../../theme/AppColor";
const colors = {
  primary: AppColor.purple,
  background: AppColor.white,
  textPrimary: AppColor.Charcoal,
  textSecondary: AppColor.Charcoal,
  inputBorder: AppColor.inputBorder,
  linkColor: AppColor.BrilliantAzure,
  borderColor: AppColor.lightGrey,
  placeholderText: "gray",
  iconColor: "gray",
  subtitle: AppColor.slate700,
};

const DownloadScreen = () => {
  const navigation = useNavigation();
  const [customerData, setCustomerData] = useState<any>({});
  const [filters, setFilters] = useState({
    currentPage: "0",
    totalNumber: 20,
  });

  useEffect(() => {
    getTableData();
  }, []);

  const getTableData = async () => {
    const _data = await getCustomerTableData(Number(filters.currentPage));
    setCustomerData(_data);
  };

  const convertToCSV = (data: object[]): string => {
    if (!data || data.length === 0) {
      return "";
    }

    const headers = Object.keys(data[0]).join(",") + "\n";
    const rows = data.map((row) => Object.values(row).join(",")).join("\n");

    return headers + rows;
  };
  const downloadCSV = async () => {
    const csvData = convertToCSV(customerData?.content || []);
    if (!csvData) {
      Alert.alert("Error", "No data available to download.");
      return;
    }

    const filePath = `${RNFS.DocumentDirectoryPath}/customerData.csv`;

    try {
      await RNFS.writeFile(filePath, csvData, "utf8");
      if (Platform.OS === "android") {
        const url = `file://${filePath}`;
        const canOpen = await Linking.canOpenURL(url);

        if (canOpen) {
          await Linking.openURL(url);
        } else {
          Alert.alert("Error", "No app found to open this file.");
        }
      } else {
        const options = {
          title: "Open CSV",
          url: `file://${filePath}`,
          type: "text/csv",
        };

        await Share.open(options);
      }
    } catch (error) {
      console.error("Error writing file: ", error);
      Alert.alert("Error", "Failed to save or open the file.");
    }
  };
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <View style={{ flex: 1 }}>
        <View style={styles.inputContainer}>
          <AppText style={styles.label}>Current Pages</AppText>
          <TextInput
            keyboardType="number-pad"
            style={[styles.input]}
            value={filters?.currentPage?.toString()}
            onChangeText={(text) => {
              setFilters({
                ...filters,
                currentPage: text,
              });
            }}
          />
          <AppText style={styles.label}>Total Number of Records</AppText>
          <TextInput style={[styles.input]} value="20" editable={false} />
          <AppText style={styles.subtitle}>
            Downloaded file will be in CSV format
          </AppText>
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={downloadCSV}>
          <Text style={styles.saveText}>Download</Text>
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
  },
  title: {
    fontSize: 18,
    fontFamily: AppFontFamily.INTER_REGULAR,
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
    fontFamily: AppFontFamily.INTER_MEDIUM,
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
    backgroundColor: colors.background,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: AppColor.lightGrey,
  },
  input: {
    fontSize: 16,
    color: colors.textPrimary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: colors.inputBorder,
    marginBottom: 10,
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
});

export default DownloadScreen;
