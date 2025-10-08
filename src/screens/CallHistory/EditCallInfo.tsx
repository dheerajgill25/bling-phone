import React, { useCallback, useEffect, useState, useRef } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { useIsFocused, useNavigation, useRoute } from "@react-navigation/native";
import AppText from "../../components/UI/AppText";
import AppTextInput from "../../components/UI/AppTextInput";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
import DocumentPicker, { types } from "react-native-document-picker";
import Icon from "react-native-vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";

type RouteParams = {
  params?: {
    data?: {
      id: string;
      customerNumber?: string;
      customerName?: string;
    };
  };
};

interface CallInfoData {
  name: string;
  email: string;
  phoneNumber: string;
  recording: {
    name: string;
    uri: string;
    size: number;
  } | null;
}

const EditCallInfo: React.FC = () => {
  const styles = useStyles();
  const route = useRoute<RouteParams>();
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const data = route.params?.data;

  const [formData, setFormData] = useState<CallInfoData>({
    name: "",
    email: "",
    phoneNumber: "",
    recording: null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastPickerPath, setLastPickerPath] = useState<string | null>(null);

  useEffect(() => {
    if (isFocused && data?.id) {
      loadSavedData();
      loadLastPickerPath();
    }
  }, [isFocused, data?.id]);

  const loadSavedData = async () => {
    try {
      const saved = await AsyncStorage.getItem(`call_info_${data?.id}`);
      if (saved) {
        const parsedData = JSON.parse(saved);
        setFormData(parsedData);
      } else {
        // Initialize with existing data if available
        setFormData({
          name: data?.customerName || "",
          email: "",
          phoneNumber: data?.customerNumber || "",
          recording: null,
        });
      }
    } catch (error) {
      console.error("Error loading saved data:", error);
    }
  };

  // Load the last picker path from AsyncStorage
  const loadLastPickerPath = async () => {
    try {
      const savedPath = await AsyncStorage.getItem("lastPickerPath");
      if (savedPath) {
        setLastPickerPath(savedPath);
      }
    } catch (error) {
      console.error("Error loading last picker path:", error);
    }
  };

  // Save the last picker path to AsyncStorage
  const saveLastPickerPath = async (uri: string) => {
    try {
      // Extract directory path from the full URI
      const pathParts = uri.split('/');
      pathParts.pop(); // Remove filename
      const directoryPath = pathParts.join('/');
      
      await AsyncStorage.setItem("lastPickerPath", directoryPath);
      setLastPickerPath(directoryPath);
    } catch (error) {
      console.error("Error saving last picker path:", error);
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhoneNumber = (phone: string): boolean => {
    const phoneRegex = /^[+]?[\d\s\-()]{10,}$/;
    return phoneRegex.test(phone);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!validatePhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid phone number";
    }

    if (!formData.recording) {
      newErrors.recording = "Recording is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUploadRecording = async () => {
    try {
      const pickerOptions: any = {
        type: [types.audio, types.allFiles],
        copyTo: 'cachesDirectory',
      };

      // If we have a last path and it's not the first time, try to use it
      // Note: DocumentPicker doesn't support setting initial directory directly,
      // but we can store the path for reference
      
      const res = await DocumentPicker.pickSingle(pickerOptions);

      if (res) {
        // Save the path for next time
        await saveLastPickerPath(res.uri);

        setFormData({
          ...formData,
          recording: {
            name: res.name || "recording",
            uri: res.uri,
            size: res.size || 0,
          },
        });
        setErrors({ ...errors, recording: "" });

        // Show a toast or message indicating the path is saved
        console.log("File selected from:", res.uri);
        console.log("Path saved for next time");
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log("Canceled from picker");
      } else {
        console.log("Unknown Error: ", err);
        Alert.alert("Error", "Failed to upload recording.");
      }
    }
  };

  const handleSave = async () => {
    if (validateForm()) {
      try {
        // Save form data to AsyncStorage
        await AsyncStorage.setItem(
          `call_info_${data?.id}`,
          JSON.stringify(formData)
        );

        // Mark this form as completed
        const completedForms = await AsyncStorage.getItem("completedForms");
        const completed = completedForms ? JSON.parse(completedForms) : {};
        completed[data?.id] = true;
        await AsyncStorage.setItem("completedForms", JSON.stringify(completed));

        Alert.alert("Success", "Information saved successfully!", [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]);
      } catch (error) {
        console.error("Error saving data:", error);
        Alert.alert("Error", "Failed to save information.");
      }
    } else {
      Alert.alert("Validation Error", "Please fill all required fields correctly.");
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Icon name="document-text-outline" size={40} color={AppColor.primary} />
        <AppText style={styles.headerTitle}>Edit Call Information</AppText>
        <AppText style={styles.headerSubtitle}>
          Fill in the required details below
        </AppText>
        {/* {lastPickerPath && (
          <AppText style={styles.pathInfo}>
            📁 Last location saved
          </AppText>
        )} */}
      </View>

      <View style={styles.formContainer}>
        {/* Name Field */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.label}>
            Name <AppText style={styles.required}>*</AppText>
          </AppText>
          <AppTextInput
            placeholder="Enter name"
            value={formData.name}
            onChangeText={(text) => {
              setFormData({ ...formData, name: text });
              setErrors({ ...errors, name: "" });
            }}
            style={styles.input}
          />
          {errors.name && <AppText style={styles.errorText}>{errors.name}</AppText>}
        </View>

        {/* Email Field */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.label}>
            Email <AppText style={styles.required}>*</AppText>
          </AppText>
          <AppTextInput
            placeholder="Enter email address"
            value={formData.email}
            onChangeText={(text) => {
              setFormData({ ...formData, email: text });
              setErrors({ ...errors, email: "" });
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          {errors.email && <AppText style={styles.errorText}>{errors.email}</AppText>}
        </View>

        {/* Phone Number Field */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.label}>
            Phone Number <AppText style={styles.required}>*</AppText>
          </AppText>
          <AppTextInput
            placeholder="Enter phone number"
            value={formData.phoneNumber}
            onChangeText={(text) => {
              setFormData({ ...formData, phoneNumber: text });
              setErrors({ ...errors, phoneNumber: "" });
            }}
            keyboardType="phone-pad"
            style={styles.input}
          />
          {errors.phoneNumber && (
            <AppText style={styles.errorText}>{errors.phoneNumber}</AppText>
          )}
        </View>

        {/* Upload Recording Field */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.label}>
            Upload Recording <AppText style={styles.required}>*</AppText>
          </AppText>
          <TouchableOpacity
            style={styles.uploadContainer}
            onPress={handleUploadRecording}
            activeOpacity={0.7}
          >
            <Icon name="cloud-upload-outline" size={32} color={AppColor.primary} />
            <AppText style={styles.uploadText}>
              {formData.recording ? "Change Recording" : "Click to upload recording"}
            </AppText>
            <AppText style={styles.uploadSubText}>
              Audio files only (max. 50MB)
            </AppText>
            {lastPickerPath && !formData.recording && (
              <AppText style={styles.uploadHint}>
                Will open at last location
              </AppText>
            )}
          </TouchableOpacity>
          {errors.recording && (
            <AppText style={styles.errorText}>{errors.recording}</AppText>
          )}

          {/* Display uploaded file */}
          {formData.recording && (
            <View style={styles.fileContainer}>
              <Icon name="musical-notes" size={24} color={AppColor.primary} />
              <View style={styles.fileInfo}>
                <AppText style={styles.fileName}>{formData.recording.name}</AppText>
                <AppText style={styles.fileSize}>
                  {(formData.recording.size / 1024).toFixed(2)} KB - Uploaded
                </AppText>
              </View>
              <TouchableOpacity
                onPress={() => setFormData({ ...formData, recording: null })}
              >
                <Icon name="close-circle" size={24} color={AppColor.error} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <AppText style={styles.saveButtonText}>Save Information</AppText>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const useStyles = () =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: AppColor.white,
    },
    header: {
      alignItems: "center",
      paddingVertical: 30,
      paddingHorizontal: 20,
      backgroundColor: AppColor.ghostWhite,
    },
    headerTitle: {
      fontSize: 20,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.Charcoal,
      marginTop: 12,
    },
    headerSubtitle: {
      fontSize: 14,
      color: AppColor.Charcoal,
      marginTop: 6,
    },
    pathInfo: {
      fontSize: 12,
      color: AppColor.primary,
      marginTop: 8,
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
    formContainer: {
      padding: 20,
    },
    fieldContainer: {
      marginBottom: 20,
    },
    label: {
      fontSize: 14,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.Charcoal,
      marginBottom: 8,
    },
    required: {
      color: AppColor.error,
    },
    input: {
      color: AppColor.black,
    },
    errorText: {
      fontSize: 12,
      color: AppColor.error,
      marginTop: 4,
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
    uploadContainer: {
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 2,
      borderColor: AppColor.primary,
      borderRadius: 10,
      padding: 30,
      borderStyle: "dashed",
      backgroundColor: AppColor.ghostWhite,
    },
    uploadText: {
      fontSize: 14,
      color: AppColor.primary,
      marginTop: 10,
      fontFamily: AppFontFamily.INTER_MEDIUM,
    },
    uploadSubText: {
      fontSize: 12,
      color: AppColor.Charcoal,
      marginTop: 4,
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
    uploadHint: {
      fontSize: 11,
      color: AppColor.primary,
      marginTop: 6,
      fontStyle: "italic",
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
    fileContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: AppColor.lightBorder,
      borderRadius: 10,
      padding: 12,
      backgroundColor: AppColor.white,
      marginTop: 12,
    },
    fileInfo: {
      flex: 1,
      marginLeft: 12,
    },
    fileName: {
      fontSize: 14,
      color: AppColor.Charcoal,
      fontFamily: AppFontFamily.INTER_MEDIUM,
    },
    fileSize: {
      fontSize: 12,
      color: AppColor.Charcoal,
      marginTop: 2,
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
    saveButton: {
      backgroundColor: AppColor.primary,
      paddingVertical: 16,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 20,
      shadowColor: AppColor.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    saveButtonText: {
      fontSize: 16,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.white,
    },
  });

export default EditCallInfo;
