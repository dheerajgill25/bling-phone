import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  Animated,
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
      callType?: string;
      startTime?: string;
      endTime?: string;
      duration?: number;
      callStatus?: string;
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
  notes: string;
  callPurpose: string;
}

const EditCallInfo: React.FC = () => {
  const styles = useStyles();
  const route = useRoute<any>();
  const navigation: any = useNavigation();
  const isFocused = useIsFocused();
  const data = route.params?.data;

  const [formData, setFormData] = useState<CallInfoData>({
    name: "",
    email: "",
    phoneNumber: "",
    recording: null,
    notes: "",
    callPurpose: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastPickerPath, setLastPickerPath] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);

  useEffect(() => {
    if (isFocused && data?.id) {
      loadSavedData();
      loadLastPickerPath();
      setShowConfirmModal(true);
    }
  }, [isFocused, data?.id]);

  const loadSavedData = async () => {
    try {
      const saved = await AsyncStorage.getItem(`call_info_${data?.id}`);
      if (saved) {
        const parsedData = JSON.parse(saved);
        setFormData(parsedData);
      } else {
        setFormData({
          name: data?.customerName || "",
          email: "",
          phoneNumber: data?.customerNumber || "",
          recording: null,
          notes: "",
          callPurpose: "",
        });
      }
    } catch (error) {
      console.error("Error loading saved data:", error);
    }
  };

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

  const saveLastPickerPath = async (uri: string) => {
    try {
      const pathParts = uri.split("/");
      pathParts.pop();
      const directoryPath = pathParts.join("/");
      await AsyncStorage.setItem("lastPickerPath", directoryPath);
      setLastPickerPath(directoryPath);
    } catch (error) {
      console.error("Error saving last picker path:", error);
    }
  };

  const validateEmail = (email: string): boolean => {
    if (!email.trim()) return true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.email && !validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.recording) {
      newErrors.recording = "Recording is required";
    }

    if (!formData.callPurpose.trim()) {
      newErrors.callPurpose = "Call purpose is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUploadRecording = async () => {
    try {
      const res = await DocumentPicker.pickSingle({
        type: [types.audio, types.allFiles],
      });

      if (res) {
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
        console.log("File selected from:", res.uri);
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

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleDeleteLog = async () => {
    try {
      const id = data?.id;
      if (!id) return;
      const stored = await AsyncStorage.getItem("callHistory");
      if (stored) {
        const history = JSON.parse(stored);
        const updatedHistory = history.filter((call: any) => call.id !== id);
        await AsyncStorage.setItem("callHistory", JSON.stringify(updatedHistory));
        await AsyncStorage.removeItem(`call_info_${id}`);

        const completedForms = await AsyncStorage.getItem("completedForms");
        if (completedForms) {
          const completed = JSON.parse(completedForms);
          delete completed[id];
          await AsyncStorage.setItem("completedForms", JSON.stringify(completed));
        }

        Alert.alert("Deleted", "Call log has been removed successfully", [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    } catch (error) {
      console.error("Error deleting log:", error);
      Alert.alert("Error", "Failed to delete call log");
    }
  };

  const handleSaveConfirmation = () => {
    if (validateForm()) {
      Alert.alert(
        "Confirm Save",
        "Do you want to save the details or continue editing?",
        [
          {
            text: "Continue Editing",
            style: "cancel",
          },
          {
            text: "Save Details",
            onPress: handleSave,
          },
        ]
      );
    } else {
      Alert.alert("Validation Error", "Please fill all required fields correctly.");
    }
  };

  const handleSave = async () => {
    try {
      const id = data?.id;
      if (!id) return;
      await AsyncStorage.setItem(`call_info_${id}`, JSON.stringify(formData));

      const completedForms = await AsyncStorage.getItem("completedForms");
      const completed = completedForms ? JSON.parse(completedForms) : {};
      completed[id] = true;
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
  };

  // Enhanced First Modal: Did this call happen?
  const CallConfirmationModal = () => (
    <Modal
      visible={showConfirmModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {}}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Icon with background circle */}
          <View style={styles.iconCircle}>
            <Icon name="call" size={32} color={AppColor.primary} />
          </View>

          {/* Title and Message */}
          <AppText style={styles.modalTitle}>Call Verification</AppText>
          <AppText style={styles.modalMessage}>
            Did this call actually happen?
          </AppText>
          <AppText style={styles.modalSubMessage}>
            This helps maintain accurate call records
          </AppText>

          {/* Action Buttons - Full Width Stack */}
          <View style={styles.modalButtonStack}>
            <TouchableOpacity
              style={[styles.modalButtonFull, styles.modalButtonPrimary]}
              onPress={() => setShowConfirmModal(false)}
              activeOpacity={0.8}
            >
              <Icon name="checkmark-circle" size={20} color={AppColor.white} />
              <AppText style={styles.modalButtonTextPrimary}>Yes, Call Happened</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButtonFull, styles.modalButtonSecondary]}
              onPress={() => {
                setShowConfirmModal(false);
                setShowDeleteWarning(true);
              }}
              activeOpacity={0.8}
            >
              <Icon name="close-circle-outline" size={20} color={AppColor.error} />
              <AppText style={styles.modalButtonTextSecondary}>No, Delete This Log</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Enhanced Second Modal: Delete Warning
  const DeleteWarningModal = () => (
    <Modal
      visible={showDeleteWarning}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {}}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Warning Icon with background */}
          <View style={[styles.iconCircle, styles.iconCircleWarning]}>
            <Icon name="warning" size={32} color={AppColor.error} />
          </View>

          {/* Title and Message */}
          <AppText style={styles.modalTitle}>Delete Call Log?</AppText>
          <AppText style={styles.modalMessage}>
            This will permanently remove this call from your history
          </AppText>
          <AppText style={styles.modalWarningNote}>
            This action cannot be undone
          </AppText>

          {/* Action Buttons - Side by Side */}
          <View style={styles.modalButtonRow}>
            <TouchableOpacity
              style={[styles.modalButton, styles.modalButtonCancel]}
              onPress={() => {
                setShowDeleteWarning(false);
                // Navigate to Call History screen in Drawer
                navigation.navigate("Drawer", { screen: "Call History" });
              }}
              activeOpacity={0.8}
            >
              <AppText style={styles.modalButtonTextCancel}>Keep It</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.modalButtonDelete]}
              onPress={() => {
                setShowDeleteWarning(false);
                handleDeleteLog();
              }}
              activeOpacity={0.8}
            >
              <AppText style={styles.modalButtonTextDelete}>Delete</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <CallConfirmationModal />
      <DeleteWarningModal />

      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Icon name="document-text" size={40} color={AppColor.primary} />
          <AppText style={styles.headerTitle}>Edit Call Information</AppText>
          <AppText style={styles.headerSubtitle}>
            Fill in the required details below
          </AppText>
          {data?.callStatus === "no_call_made" && (
            <View style={styles.warningBadge}>
              <Icon name="alert-circle" size={16} color={AppColor.error} />
              <AppText style={styles.warningText}>No call was made</AppText>
            </View>
          )}
        </View> 
        <View style={styles.formContainer}> 
          <View style={styles.callDetailsSection}>
            <AppText style={styles.sectionTitle}>Call Details</AppText>
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>Duration:</AppText>
              <AppText style={styles.detailValue}>
                {formatDuration(data?.duration)}
              </AppText>
            </View>
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>Call Type:</AppText>
              <AppText style={styles.detailValue}>
                {data?.callType?.replace("_", " ").toUpperCase()}
              </AppText>
            </View>
          </View>

          {/* Name Field (Read-only) */}
          <View style={styles.fieldContainer}>
            <AppText style={styles.label}>Name (Read-only)</AppText>
            <AppTextInput
              value={formData.name}
              editable={false}
              style={[styles.input, styles.readOnlyInput]}
            />
          </View>

          {/* Phone Number Field (Read-only) */}
          <View style={styles.fieldContainer}>
            <AppText style={styles.label}>Phone Number (Read-only)</AppText>
            <AppTextInput
              value={formData.phoneNumber}
              editable={false}
              style={[styles.input, styles.readOnlyInput]}
            />
          </View>

          {/* Email Field (Read-only) */}
          <View style={styles.fieldContainer}>
            <AppText style={styles.label}>Email (Optional, Read-only)</AppText>
            <AppTextInput
              value={formData.email}
              onChangeText={(text) => {
                setFormData({ ...formData, email: text });
                setErrors({ ...errors, email: "" });
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={false}
              style={[styles.input, styles.readOnlyInput]}
            />
            {errors.email && <AppText style={styles.errorText}>{errors.email}</AppText>}
          </View>

          {/* Call Purpose Field (Editable) */}
          <View style={styles.fieldContainer}>
            <AppText style={styles.label}>
              Call Purpose <AppText style={styles.required}>*</AppText>
            </AppText>
            <AppTextInput
              value={formData.callPurpose}
              onChangeText={(text) => {
                setFormData({ ...formData, callPurpose: text });
                setErrors({ ...errors, callPurpose: "" });
              }}
              style={styles.input}
              placeholder="E.g., Sales inquiry, Support request"
            />
            {errors.callPurpose && (
              <AppText style={styles.errorText}>{errors.callPurpose}</AppText>
            )}
          </View>

          {/* Notes Field (Editable) */}
          <View style={styles.fieldContainer}>
            <AppText style={styles.label}>Notes (Optional)</AppText>
            <AppTextInput
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              multiline
              numberOfLines={4}
              style={[styles.input, styles.textArea]}
              placeholder="Add any additional notes about this call"
            />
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
              <Icon name="cloud-upload-outline" size={40} color={AppColor.primary} />
              <AppText style={styles.uploadText}>
                {formData.recording ? "Change Recording" : "Tap to upload recording"}
              </AppText>
              <AppText style={styles.uploadSubText}>
                Audio files only • Max 50MB
              </AppText>
            </TouchableOpacity>
            {errors.recording && <AppText style={styles.errorText}>{errors.recording}</AppText>}
          </View>

          {/* Display uploaded file */}
          {formData.recording && (
            <View style={styles.fileContainer}>
              <View style={styles.fileIconContainer}>
                <Icon name="musical-notes" size={24} color={AppColor.primary} />
              </View>
              <View style={styles.fileInfo}>
                <AppText style={styles.fileName} numberOfLines={1}>
                  {formData.recording.name}
                </AppText>
                <AppText style={styles.fileSize}>
                  {(formData.recording.size / 1024).toFixed(2)} KB
                </AppText>
              </View>
              <TouchableOpacity
                onPress={() => setFormData({ ...formData, recording: null })}
                style={styles.fileDeleteButton}
                activeOpacity={0.7}
              >
                <Icon name="trash-outline" size={20} color={AppColor.error} />
              </TouchableOpacity>
            </View>
          )}

          {/* Save Button */}
          <TouchableOpacity 
            style={styles.saveButton} 
            onPress={handleSaveConfirmation}
            activeOpacity={0.8}
          >
            <Icon name="checkmark-circle" size={20} color={AppColor.white} />
            <AppText style={styles.saveButtonText}>Save Information</AppText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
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
    warningBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: AppColor.error + "20",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      marginTop: 10,
      gap: 5,
    },
    warningText: {
      fontSize: 12,
      color: AppColor.error,
      fontFamily: AppFontFamily.INTER_MEDIUM,
    },
    formContainer: {
      padding: 20,
    },
    callDetailsSection: {
      backgroundColor: AppColor.ghostWhite,
      padding: 15,
      borderRadius: 12,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: AppColor.lightBorder,
    },
    sectionTitle: {
      fontSize: 16,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.Charcoal,
      marginBottom: 10,
    },
    detailRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 8,
    },
    detailLabel: {
      fontSize: 14,
      color: AppColor.Charcoal,
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
    detailValue: {
      fontSize: 14,
      color: AppColor.primary,
      fontFamily: AppFontFamily.INTER_MEDIUM,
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
    readOnlyInput: {
      backgroundColor: AppColor.ghostWhite,
      opacity: 0.7,
    },
    textArea: {
      height: 100,
      textAlignVertical: "top",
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
      borderRadius: 12,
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
    fileContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: AppColor.lightBorder,
      borderRadius: 12,
      padding: 12,
      backgroundColor: AppColor.ghostWhite,
      marginTop: -8,
      marginBottom: 12,
    },
    fileIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: AppColor.primary + "20",
      justifyContent: "center",
      alignItems: "center",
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
    fileDeleteButton: {
      padding: 8,
    },
    saveButton: {
      flexDirection: "row",
      backgroundColor: AppColor.primary,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 20,
      gap: 8,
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
    
    // Enhanced Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.6)",
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    },
    modalContainer: {
      backgroundColor: AppColor.white,
      borderRadius: 20,
      padding: 28,
      width: "100%",
      maxWidth: 400,
      alignItems: "center",
      shadowColor: AppColor.black,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
    iconCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: AppColor.primary + "20",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 20,
    },
    iconCircleWarning: {
      backgroundColor: AppColor.error + "20",
    },
    modalTitle: {
      fontSize: 22,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.Charcoal,
      marginBottom: 12,
      textAlign: "center",
    },
    modalMessage: {
      fontSize: 16,
      fontFamily: AppFontFamily.INTER_REGULAR,
      color: AppColor.Charcoal,
      textAlign: "center",
      lineHeight: 24,
      marginBottom: 8,
    },
    modalSubMessage: {
      fontSize: 13,
      fontFamily: AppFontFamily.INTER_REGULAR,
      color: AppColor.Charcoal + "99",
      textAlign: "center",
      marginBottom: 28,
    },
    modalWarningNote: {
      fontSize: 13,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.error,
      textAlign: "center",
      marginBottom: 28,
    },
    
    // Full Width Stack Buttons (Confirmation Modal)
    modalButtonStack: {
      width: "100%",
      gap: 12,
    },
    modalButtonFull: {
      flexDirection: "row",
      width: "100%",
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    modalButtonPrimary: {
      backgroundColor: AppColor.primary,
      shadowColor: AppColor.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 3,
    },
    modalButtonSecondary: {
      backgroundColor: AppColor.white,
      borderWidth: 1.5,
      borderColor: AppColor.error,
    },
    modalButtonTextPrimary: {
      fontSize: 16,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.white,
    },
    modalButtonTextSecondary: {
      fontSize: 16,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.error,
    },
    
    // Side by Side Buttons (Delete Warning Modal)
    modalButtonRow: {
      flexDirection: "row",
      gap: 12,
      width: "100%",
    },
    modalButton: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    modalButtonCancel: {
      backgroundColor: AppColor.ghostWhite,
      borderWidth: 1.5,
      borderColor: AppColor.lightBorder,
    },
    modalButtonDelete: {
      backgroundColor: AppColor.error,
      shadowColor: AppColor.error,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 3,
    },
    modalButtonTextCancel: {
      fontSize: 15,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.Charcoal,
    },
    modalButtonTextDelete: {
      fontSize: 15,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.white,
    },
  });

export default EditCallInfo;
