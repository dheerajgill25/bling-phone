import React, { useLayoutEffect, useState } from "react";
import { View, TouchableOpacity, StyleSheet, Image } from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { useNavigation } from "@react-navigation/native";
import MatIcon from "react-native-vector-icons/MaterialIcons";
import AppText from "../../../components/UI/AppText";
import DocumentPicker, {
  DocumentPickerResponse,
  types,
} from "react-native-document-picker";
import Papa from "papaparse";
import { AppColor } from "../../../theme/AppColor";
const colors = {
  primary: AppColor.purple,
  white: AppColor.white,
  grey: AppColor.lightGray333,
  black: AppColor.black,
  borderColor: AppColor.lightGrey,
  textSecondary: AppColor.slate700,
};

const UploadFileScreen = () => {
  const navigation = useNavigation();
  const [csv, setCSV] = useState<DocumentPickerResponse>();
  const [isFileUploaded, setIsFileUploaded] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <View style={styles.row}>
          <TouchableOpacity
            onPress={navigation.goBack}
            style={styles.backButton}
          >
            <MatIcon name="arrow-back" size={24} color={colors.black} />
          </TouchableOpacity>
          <AppText style={styles.headerTitle}>Download File</AppText>
        </View>
      ),
    });
  }, [navigation]);

  const handleUpload = async () => {
    try {
      const res = await DocumentPicker.pickSingle({
        type: [types.csv], // Only CSV files
      });
      if (res) {
        const file = res;
        const fileUri = file.uri;

        const response = await fetch(fileUri);
        const text = await response.text();
        setCSV(file);
        // Parse CSV
        Papa.parse(text, {
          header: true,
          complete: (results) => {
            console.log("Parsed CSV Data:", results.data);
          },
          error: (error: any) => {
            console.error("Error parsing CSV:", error);
          },
        });
      }
      setIsFileUploaded(true);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log("Canceled from picker");
      } else {
        console.log("Unknown Error: ", err);
      }
    }
  };

  return (
    <View style={styles.container}>
      <AppText style={styles.title}>Upload CSV File</AppText>

      <TouchableOpacity style={styles.uploadContainer} onPress={handleUpload}>
        <Icon name="upload" size={20} color={colors.grey} />
        <AppText style={styles.uploadText}>
          Click to upload{" "}
          <AppText style={styles.dragDrop}>or drag and drop</AppText>
        </AppText>
        <AppText style={styles.uploadSubText}>
          SVG, PNG, JPG or GIF (max. 800x400px)
        </AppText>
      </TouchableOpacity>

      {isFileUploaded && (
        <View style={styles.fileContainer}>
          <Image
            source={{ uri: "https://img.icons8.com/color/48/000000/csv.png" }}
            style={styles.fileIcon}
          />
          <View>
            <AppText style={styles.fileName}>{csv?.name}</AppText>
            <AppText style={styles.fileSize}>200 KB - 100% uploaded</AppText>
          </View>
          <Icon
            name="check-square"
            size={24}
            color={colors.primary}
            style={styles.checkIcon}
          />
        </View>
      )}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        >
          <AppText style={styles.cancelButtonText}>Cancel</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() =>
            //@ts-ignore
            navigation.navigate("SelectColumnsScreen", { req: csv })
          }
          style={[
            styles.nextButton,
            { backgroundColor: isFileUploaded ? colors.primary : colors.grey },
          ]}
          disabled={!isFileUploaded}
        >
          <AppText style={styles.buttonText}>Next</AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.white,
  },
  title: {
    fontSize: 18,
    marginBottom: 16,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  uploadContainer: {
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.grey,
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  uploadText: {
    fontSize: 16,
    color: colors.primary,
    marginTop: 10,
  },
  uploadSubText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  fileContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.grey,
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
  },
  fileIcon: {
    width: 30,
    height: 30,
    marginRight: 10,
  },
  fileName: {
    fontSize: 16,
    color: colors.black,
  },
  fileSize: {
    fontSize: 12,
    color: colors.grey,
  },
  checkIcon: {
    marginLeft: "auto",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    position: "absolute",
    bottom: 0,
    left: 20,
    right: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderColor: AppColor.lightGrey,
  },
  cancelButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    padding: 5,
    marginRight: 10,
  },
  nextButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    padding: 6,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
  },
  cancelButtonText: {
    color: colors.primary,
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.borderColor,
  },
  backButton: {
    flex: 1,
    maxWidth: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: AppFontFamily.INTER_REGULAR,
    color: colors.black,
    flex: 1,
    textAlign: "center",
  },
  dragDrop: {
    color: colors.textSecondary,
  },
});

export default UploadFileScreen;
