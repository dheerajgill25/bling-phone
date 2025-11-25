import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useLayoutEffect,
} from "react";
import {
  View,
  ScrollView,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  useRoute,
  useNavigation,
  useFocusEffect,
} from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import DocumentPicker from "react-native-document-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import Sound from "react-native-sound";
import Icon from "react-native-vector-icons/Ionicons";
import AppText from "../../components/UI/AppText";
import AppTextInput from "../../components/UI/AppTextInput";
import AppButton from "../../components/UI/AppButton";
import AppModalDesign from "../../components/AppModalDesign";
import FileRecord from "../../components/FileRecord";
import { useUploadCallRecord } from "./hooks/uploadCallRecord";
import { useUploadRecording } from "./hooks/useUploadRecording";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { LocalStorage } from "../../util/LocalStorage";
import { auth } from "../../util/auth";
import RecordFileIcon from "../../../assets/Svgs/recordingFileIcon.svg";
import DeleteIcon from "../../../assets/Svgs/deleteRedIcon.svg";
import { format } from "date-fns";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import { useSearchContacts } from "./hooks/useSearchContacts";
import { navigationRef } from "../../util/navigation";
import SearchDropdown from "../../components/SearchBar";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import UserIcon from "../../components/Icons/User.icon";

interface CallData {
  id?: string;
  customerName?: string;
  customerNumber?: string;
  clientId?: string | number;
  toNumber?: string;
  callType?: string;
  operatorName?: string;
  recordUrl?: string;
  startTime?: string;
  endTime?: string;
  conferenceId?: string;
  operatorId?: string | number;
  notes?: string;
  duration?: number;
}

interface FormData {
  customerName: string;
  customerNumber: string;
  clientId: string | number | undefined;
  toNumber: string;
  callType: string;
  operatorName: string;
  recordUrl: string;
  startTime: string;
  endTime: string;
  conferenceId: string;
  operatorId: string | number;
  notes: string;
  crmId?: number | string;
}

interface FormErrors {
  [key: string]: string;
}
const CALL_TYPES = {
  OUTBOUND: "OUTBOUND" || "outgoing_call",
  MISSED: "Missed_call",
  INCOMING: "incoming_call",
} as const;

const REQUIRED_FIELDS = [
  "customerNumber",
  "clientId",
  "toNumber",
  "startTime",
  "endTime",
  "conferenceId",
] as const;

const sanitizePhone = (value?: string | number) =>
  (value ? String(value) : "").trim().replace(/\s+/g, "").replace(/\+/g, "");
function formatUtcIsoToUtcString(isoString: string): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  const seconds = String(date.getUTCSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
  // return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

const buildCrmStorageKey = (
  phone?: string | number,
  clientId?: string | number
) => {
  const sanitizedPhone = sanitizePhone(phone);
  const id = clientId ?? "unknown";
  return `crm_phone_${sanitizedPhone}_${id}`;
};
const formatIsoToDisplay = (value: string): string => {
  if (!value) return value;
  try {
    const date = new Date(value); // ISO string → Date object (UTC → local)

    if (isNaN(date.getTime())) return value;
    return format(date, "MM/dd/yyyy hh:mm a");
  } catch (error) {
    console.log("Error formatting date:", error);
    return value;
  }
};
const formatToApiISO = (date: Date) => {
  // Always make it UTC for +0000
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const HH = String(date.getUTCHours()).padStart(2, "0");
  const MM = String(date.getUTCMinutes()).padStart(2, "0");
  const SS = String(date.getUTCSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${HH}:${MM}:${SS}.000+0000`;
};
const EditCallInfo: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const initialData = route.params?.data || {};
  const [errors, setErrors] = useState<FormErrors>({});
  const [isRecordingUploaded, setIsRecordingUploaded] = useState(false);
  const [recording, setRecording] = useState<any>(null);
  const [crmDetails, setCrmDetails] = useState<any>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showNoRecordingModal, setShowNoRecordingModal] = useState(false);
  const [showConfirmSaveModal, setShowConfirmSaveModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showApiErrorModal, setShowApiErrorModal] = useState(false);
  const [recordingFileName, setRecordingFileName] = useState("");
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null);
  const [selectedStartTime, setSelectedStartTime] = useState<Date | null>(null);
  const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null);
  const [selectedEndTime, setSelectedEndTime] = useState<Date | null>(null);
  const [startDateDisplay, setStartDateDisplay] = useState("");
  const [startTimeDisplay, setStartTimeDisplay] = useState("");
  const [endDateDisplay, setEndDateDisplay] = useState("");
  const [endTimeDisplay, setEndTimeDisplay] = useState("");
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [pendingValidation, setPendingValidation] = useState(false);
  const {
    searchLoading,
    filteredContacts,
    dropdownVisible,
    setDropdownVisible,
    handleSearch,
  } = useSearchContacts();
  const [formData, setFormData] = useState<FormData>({
    customerName: initialData.customerName || "",
    customerNumber: initialData.customerNumber || "",
    clientId: initialData.clientId || "",
    toNumber: initialData.toNumber || "",
    callType: initialData.cancelled
      ? "cancelled call"
      : initialData.callType || CALL_TYPES.OUTBOUND || "",
    operatorName: initialData.operatorName || "",
    recordUrl: initialData.recordUrl || "",
    startTime: formatIsoToDisplay(initialData.startTime || ""),
    endTime: formatIsoToDisplay(initialData.endTime || ""),
    conferenceId: initialData.conferenceId || "",
    operatorId: initialData.operatorId || "",
    notes: initialData.notes || "",
    crmId: crmDetails?.id,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [searchBoxLayout, setSearchBoxLayout] = useState(null);
  const hasExistingRecording = !!initialData?.recordUrl;
  const soundRef = useRef<Sound | null>(null);
  const { mutate: uploadCallRecord } = useUploadCallRecord();
  const { uploadRecording } = useUploadRecording(initialData);
  const userData = useSelector((state: State) => state.appUser.userData);
  const SwitchPhoneNumber = useSelector(
    (state: State) => state.callHistory.phoneNumber
  );
  const isReadOnly = !!initialData?.endTime;
  const isIncoming = formData.callType === "incoming_call";
  const isMissed =
    formData.callType === "Missed_call" || formData.callType === "Missed call";
  const isOutbound =
    formData.callType === "OUTBOUND" || formData.callType === "outgoing_call";
  const isCancelled =
    initialData?.cancelled || formData.callType === "cancelled call";
  const hasPhoneNumber = !!initialData?.customerNumber;
  const isStartTimeReadOnly = !hasPhoneNumber && isMissed;
  const searchBoxRef = useRef();

  const getFileNameFromUrl = (url: string): string => {
    try {
      const urlWithoutQuery = url.split("?")[0];
      const fileName = urlWithoutQuery.split("/").pop() || "recording";
      if (fileName.startsWith("call_")) {
        return `Call Recording - ${fileName.replace("call_", "")}`;
      }
      return fileName;
    } catch {
      return "Call Recording";
    }
  };

  const fetchCrmDetails = useCallback(async () => {
    const clientId =
      formData?.clientId || crmDetails?.clienId || userData?.client?.id;
    const cleanNumber = (val: string) =>
      val ? val.replace(/[^\d+]/g, "").trim() : "";
    const phoneNumber =
      cleanNumber(formData.customerNumber) ||
      cleanNumber(crmDetails?.customerNumber);

    if (!clientId || !phoneNumber) return;
    try {
      const response = await auth.getCrmPhoneDetailsProd({
        clientId,
        phone: phoneNumber,
        dataType: "",
        name: formData.customerName,
        blingNumber:
          SwitchPhoneNumber ||
          formData.toNumber ||
          userData?.client?.phoneNumber,
        // combineCrm: true,
        // agentCombineCrm: userData.agentCombineCrm || false,
        // agentCombineIds: userData.agentId,
      });

      const crmData =
        response?.crm ||
        response?.data?.crm ||
        response?.data ||
        response ||
        {};
      console.log("crmData", crmData);

      setCrmDetails(crmData);

      if (crmData && Object.keys(crmData).length > 0) {
        const key = buildCrmStorageKey(phoneNumber, clientId);
        await LocalStorage.setItem(key, crmData);
      }
    } catch (error) {
      setCrmDetails({});
      console.log("error", error);
    }
  }, [
    formData.clientId,
    formData.customerNumber,
    formData.callType,
    formData.toNumber,
    formData.customerName,
  ]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;
    REQUIRED_FIELDS.forEach((field) => {
      // Missed_call ke liye endTime skip karo
      if (formData.callType === "Missed_call" && field === "endTime") {
        return; // Skip
      }

      if (!formData[field as keyof FormData]) {
        newErrors[field] = "Required";
        isValid = false;
      }
    });

    if (!isValid) {
      Alert.alert("Error", "Please fill in all required fields.");
    }

    setErrors(newErrors);
    return isValid;
  };
  const validateDateTime = (): { isValid: boolean; message: string } => {
    if (!selectedStartDate || !selectedStartTime) {
      return { isValid: false, message: "Start date and time required" };
    }
    if (formData.callType === "Missed_call") {
      return { isValid: true, message: "" };
    }
    if (!selectedEndDate || !selectedEndTime) {
      return { isValid: false, message: "End date and time required" };
    }

    const startDateTime = new Date(selectedStartDate);
    startDateTime.setHours(selectedStartTime.getHours());
    startDateTime.setMinutes(selectedStartTime.getMinutes());
    startDateTime.setSeconds(0);

    const endDateTime = new Date(selectedEndDate);
    endDateTime.setHours(selectedEndTime.getHours());
    endDateTime.setMinutes(selectedEndTime.getMinutes());
    endDateTime.setSeconds(0);

    console.log("now ", endDateTime);
    if (endDateTime <= startDateTime) {
      return {
        isValid: false,
        message: "End time must be after start time",
      };
    }

    const now = new Date();
    console.log("now ", now, endDateTime);
    if (endDateTime > now) {
      console.log("now2", now);

      return {
        isValid: false,
        message: "End time must be before current time",
      };
    }

    return { isValid: true, message: "" };
  };
  const formatDateTimeForDisplay = (date: Date | null): string => {
    if (!date) return "";
    return format(date, "dd MMM yyyy"); // Example: "18 Nov 2025"
  };

  const formatTimeForDisplay = (date: Date | null): string => {
    if (!date) return "";
    return format(date, "HH:mm"); // Example: "14:30"
  };
  const handleStartDateChange = (event: any, selectedDate: any) => {
    console.log("selectedDate", selectedDate);
    setShowStartDatePicker(false);
    if (selectedDate) {
      setSelectedStartDate(selectedDate);
      setStartDateDisplay(formatDateTimeForDisplay(selectedDate));
    }
  };

  const handleStartTimeChange = (event: any, selectedTime: any) => {
    console.log("selectedTime", selectedTime);

    setShowStartTimePicker(false);
    if (selectedTime) {
      setSelectedStartTime(selectedTime);
      setStartTimeDisplay(formatTimeForDisplay(selectedTime));
    }
  };

  const handleEndDateChange = (event: any, selectedDate: any) => {
    setShowEndDatePicker(false);
    if (selectedDate) {
      setSelectedEndDate(selectedDate);
      setEndDateDisplay(formatDateTimeForDisplay(selectedDate));
    }
  };

  const handleEndTimeChange = (event: any, selectedTime: any) => {
    setShowEndTimePicker(false);
    if (selectedTime) {
      setSelectedEndTime(selectedTime);
      setEndTimeDisplay(formatTimeForDisplay(selectedTime));
    }
  };
  const convertToUTC = (date: Date, time: Date): string => {
    // Device timezone se UTC mein convert karna
    const combined = new Date(date);
    combined.setHours(time.getHours());
    combined.setMinutes(time.getMinutes());
    combined.setSeconds(0);

    // UTC format: "2025-11-18T14:30:00.000+0000"
    return formatToApiISO(combined);
  };

  const preparePayloadWithDateTime = () => {
    const validation = validateDateTime();

    if (!validation.isValid) {
      Alert.alert("Error", validation.message);
      return null;
    }

    const startTimeUTC = convertToUTC(selectedStartDate!, selectedStartTime!);
    const endTimeUTC =
      formData.callType === "Missed_call"
        ? ""
        : convertToUTC(selectedEndDate!, selectedEndTime!);
    console.log("startTimeUTC", startTimeUTC);

    return {
      startTime: startTimeUTC,
      endTime: endTimeUTC,
    };
  };

  const playRecording = async () => {
    let recordUrl = initialData?.recordUrl || formData.recordUrl;
    if (soundRef.current && isPaused) {
      soundRef.current.play(() => {
        setIsPlaying(false);
        setIsPaused(false);
      });
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    if (!recordUrl) {
      Alert.alert("Error", "No recording URL available");
      return;
    }

    try {
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current.release();
        soundRef.current = null;
        setIsPlaying(false);
      }

      Sound.setCategory("Playback");

      const sound = new Sound(recordUrl, "", (error) => {
        if (error) {
          console.log("Error loading sound:", error, recordUrl);
          Alert.alert(
            "Error",
            "Could not load audio file. Please check your internet connection."
          );
          setIsPlaying(false);
          return;
        }

        sound.play((success) => {
          if (success) {
            console.log("Successfully finished playing");
          } else {
            console.log("Playback failed due to audio decoding errors");
            Alert.alert(
              "Error",
              "Playback failed. The audio file may be corrupted."
            );
          }

          // Always release the sound and reset state when done
          sound.release();
          soundRef.current = null;
          setIsPlaying(false);
        });

        // Store the sound reference and update playing state
        soundRef.current = sound;
        setIsPlaying(true);
      });
    } catch (error: any) {
      console.log("Error playing audio:", error);
      // Alert.alert('Error', error?.message || 'Could not play audio file. Please try again.');
      setIsPlaying(false);
    }
  };
  const pauseRecording = () => {
    if (soundRef.current && isPlaying) {
      soundRef.current.pause();
      setIsPlaying(false);
      setIsPaused(true);
    }
  };
  const handleUploadPress = async () => {
    try {
      const result = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.audio],
      });
      const ext = result?.name?.split(".").pop() || "mp3";
      const newFileName = `recording_${Date.now()}.${ext}`;
      setRecordingFileName(newFileName); // <-- update state
      const newRecording = { ...result, name: newFileName };
      setRecording(newRecording);
      setFormData((prev) => ({
        ...prev,
        recordUrl: `bling-attachment/${prev.clientId}/call-recordings/${newFileName}`,
      }));
      setIsRecordingUploaded(true);
    } catch (error) {
      console.log("Document picker cancelled or error:", error);
    }
  };

  const handleDeleteRecording = () => {
    setRecording(null);
    setIsRecordingUploaded(false);
    setFormData({ ...formData, recordUrl: "" });
  };
  const toIsoStringFromLocal = (value: string): string => {
    if (!value) return value;

    // Already ISO format check
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) return value;

    // Match local format 'YYYY-MM-DD HH:mm' or 'YYYY-MM-DD HH:mm:ss'
    const match = value.match(
      /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})(?::(\d{2}))?$/
    );
    if (match) {
      const [, y, m, d, hh, mm, ss] = match;
      const sec = ss ?? "00";

      // Create date object in local timezone (not UTC)
      const date = new Date(
        parseInt(y),
        parseInt(m) - 1, // months 0-indexed
        parseInt(d),
        parseInt(hh),
        parseInt(mm),
        parseInt(sec)
      );

      return date.toISOString(); // Converts local time to UTC ISO string
    }

    // fallback
    const parsed = Date.parse(value);
    if (!isNaN(parsed)) {
      return new Date(parsed).toISOString();
    }
    return value;
  };

  const postCallRecord = async () => {
    let _recordUrl = formData.recordUrl;

    if (recording) {
      _recordUrl = `bling-attachment/${formData.clientId}/call-recordings/${recordingFileName}`;
    }

    const clientId =
      typeof formData.clientId === "string"
        ? parseInt(formData.clientId, 10) || 0
        : formData.clientId ?? 0;
    const operatorId =
      typeof formData.operatorId === "string"
        ? parseInt(formData.operatorId, 10) || 0
        : formData.operatorId;

    const crmId = crmDetails?.id || formData.crmId;

    const startTimeIso = toIsoStringFromLocal(formData.startTime);
    const endTimeIso = toIsoStringFromLocal(formData.endTime);

    const payload = {
      ...formData,
      startTime: startTimeIso,
      endTime: endTimeIso,
      clientId,
      operatorId,
      crmId,
      recordUrl: _recordUrl,
    };

    uploadCallRecord(payload, {
      onSuccess: async () => {
        if (formData.conferenceId) {
          const storageKey = `call_record_${formData.conferenceId}`;
          await LocalStorage.setItem(storageKey, payload);
        }
        setShowSuccessModal(true);
        setIsSaving(false);
      },
      onError: () => {
        setShowApiErrorModal(true);
      },
    });
  };

  const handleSave = async () => {
    const dateTimeData = preparePayloadWithDateTime();
    if (!dateTimeData) return;
    setFormData((prev) => ({
      ...prev,
      startTime: dateTimeData.startTime,
      endTime: dateTimeData.endTime,
    }));
    setPendingValidation(true);
  };
  useEffect(() => {
    if (!pendingValidation) return;
    if (!validateForm()) return;

    if (formData.callType === "Missed_call") {
      setShowConfirmSaveModal(true);
    } else if (hasExistingRecording || isRecordingUploaded) {
      setShowConfirmSaveModal(true);
    } else {
      setShowNoRecordingModal(true);
    }
    setPendingValidation(false);
  }, [formData, pendingValidation]);
  const handleNoRecordingSave = async () => {
    setShowNoRecordingModal(false);
    setShowConfirmSaveModal(true);
  };

  const handleConfirmSave = async () => {
    setShowConfirmSaveModal(false);
    setIsSaving(true);
    if (recording && !hasExistingRecording) {
      await uploadRecording(recording);
    }

    await postCallRecord();
  };

  const handleApiErrorClose = () => {
    setShowApiErrorModal(false);
    setIsSaving(false);
  };

  const renderCallType = () => {
    const isIncoming = formData.callType === "incoming_call";
    const isOutgoing =
      formData.callType === "outgoing_call" || formData.callType === "OUTBOUND";
    const isCancelledCall = formData.callType === "cancelled call";
    const iconSource = isIncoming
      ? require("../../../assets/icons/incomingCallIcon.png")
      : isOutgoing
      ? require("../../../assets/icons/outgoingCallIcon.png")
      : require("../../../assets/icons/missedCallIcon.png");

    const callTypeText = isIncoming
      ? "Incoming call"
      : isOutgoing
      ? "Outgoing call"
      : isCancelledCall
      ? "Cancelled call"
      : "Missed call";

    const callTypeColor = isIncoming
      ? AppColor.blueRYB
      : isOutgoing
      ? AppColor.greenCall
      : isCancelledCall
      ? AppColor.gray500
      : AppColor.red;

    return (
      <View style={styles.callTypeValueWrapper}>
        {isCancelled ? (
          <MaterialIcons
            name="call-missed-outgoing"
            size={14}
            color={AppColor.gray500}
            style={styles.callTypeIcon}
          />
        ) : (
          <Image
            source={iconSource}
            resizeMode="stretch"
            style={styles.callTypeIcon}
          />
        )}

        <AppText
          variant="caption"
          style={[styles.callTypeValue, { color: callTypeColor }]}
        >
          {callTypeText}
        </AppText>
      </View>
    );
  };

  const renderRecordingSection = () => {
    if (hasExistingRecording && initialData.recordUrl && isReadOnly) {
      return (
        <View>
          <FileRecord
            fileName={getFileNameFromUrl(initialData.recordUrl)}
            fileIcon={
              typeof RecordFileIcon === "function" ? (
                <RecordFileIcon width={24} height={24} />
              ) : (
                <Icon name="musical-notes" size={24} color={AppColor.primary} />
              )
            }
            showDelete={false}
            progress={100}
          />

          <View style={styles.audioControls}>
            {isPlaying ? (
              <TouchableOpacity
                onPress={pauseRecording}
                style={[styles.audioButton, styles.pauseButton]}
              >
                <Icon
                  name="pause"
                  size={22}
                  color="#fff"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.audioButtonText}>Pause</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={playRecording}
                style={[styles.audioButton, styles.playButton]}
              >
                <Icon
                  name="play"
                  size={22}
                  color="#fff"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.audioButtonText}>Play Recording</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      );
    }

    if (!isRecordingUploaded && !recording && !isReadOnly) {
      return (
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={handleUploadPress}
        >
          <Image
            style={styles.uploadIcon}
            source={require("../../../assets/icons/uploadFileIcon.png")}
          />
          <Text style={styles.uploadTitle}>Upload File</Text>
          <Text style={styles.uploadSubtitle}>
            your recording here, or Browse
          </Text>
        </TouchableOpacity>
      );
    }
    return (
      <>
        {!isReadOnly ? (
          <FileRecord
            fileName={recording?.name}
            fileSize={`${Math.round(recording?.size / 1024)} KB`}
            fileIcon={
              typeof RecordFileIcon === "function" ? (
                <RecordFileIcon width={24} height={24} />
              ) : (
                <Icon name="musical-notes" size={24} color={AppColor.primary} />
              )
            }
            deleteIcon={
              typeof DeleteIcon === "function" ? (
                <DeleteIcon width={18} height={18} />
              ) : (
                <Icon name="trash-outline" size={18} color={AppColor.error} />
              )
            }
            onDelete={handleDeleteRecording}
            progress={100}
          />
        ) : null}
      </>
    );
  };
  const handleSelectContact = (contact: any) => {
    setFormData((prev) => ({
      ...prev,
      customerName: contact.label || contact.name || "",
      customerNumber: contact.phone ?? "",
    }));
    setDropdownVisible(false);
    setSearchQuery("");
  };
  function parseDateTimeString(value?: string): {
    date: Date | null;
    time: Date | null;
  } {
    if (!value) return { date: null, time: null };
    const dt = new Date(value);
    if (isNaN(dt.getTime())) return { date: null, time: null };
    // Only for input: split into date and time parts
    return {
      date: new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()),
      time: new Date(2000, 0, 1, dt.getHours(), dt.getMinutes()),
    };
  }

  const handleAddContact = () => {
    ///@ts-ignore
    navigationRef.navigate("AddCallInformation", {
      req: {
        onContactCreated: (contact: any) => {
          console.log("contact", contact);
          setFormData((prev) => ({
            ...prev,
            customerName: contact.name ?? "",
            customerNumber: contact.phoneNumber ?? "",
          }));
          setDropdownVisible(false);
          setSearchQuery("");
        },
      },
    });
  };
  useEffect(() => {
    // Only OUTBOUND or INCOMING calls, StartTime hai, EndTime nahi, aur readonly nahi
    if (
      (formData.callType === "OUTBOUND" ||
        formData.callType === "incomingcall") &&
      !!formData.startTime &&
      !formData.endTime &&
      !isReadOnly
    ) {
      const parsed = parseDateTimeString(formData.startTime);
      if (parsed.date && parsed.time) {
        setSelectedStartDate(parsed.date);
        setStartDateDisplay(formatDateTimeForDisplay(parsed.date));
        setSelectedStartTime(parsed.time);
        setStartTimeDisplay(formatTimeForDisplay(parsed.time));
      }
    }
    // (Ye effect me dependencies me formData aur isReadOnly rakhna na bhoole)
  }, [formData.callType, formData.startTime, formData.endTime, isReadOnly]);

  useLayoutEffect(() => {
    fetchCrmDetails();
  }, [fetchCrmDetails]);

  useEffect(() => {
    if (crmDetails?.id) {
      setFormData((prev) => ({
        ...prev,
        crmId: crmDetails.id,
      }));
    }
  }, [crmDetails?.id]);

  useFocusEffect(
    useCallback(() => {
      // When this screen comes in focus, do nothing.
      return () => {
        if (soundRef.current) {
          soundRef.current.stop();
          soundRef.current.release();
          soundRef.current = null;
        }
      };
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      setDropdownVisible(false);
    }, [setDropdownVisible])
  );

  useEffect(() => {
    setSearchQuery("");
    setDropdownVisible(false);
  }, [setDropdownVisible]);
  const renderFormFields = () => {
    console.log("initialData.startTime", crmDetails);
    if (isCancelled) {
      // For cancelled calls, show only StartTime in readonly mode
      return (
        <View style={styles.timeContainer}>
          <View style={styles.timeCard}>
            <View style={styles.timeIconWrapper}>
              <Text style={styles.timeIcon}>🕐</Text>
            </View>
            <View style={styles.timeContent}>
              <Text style={styles.timeLabel}>Start Time</Text>
              <Text style={styles.timeValue}>
                {formData.startTime ? formData.startTime : "--"}
              </Text>
            </View>
          </View>
        </View>
      );
    }
    if (isMissed)
      return (
        <>
          {initialData.startTime ? (
            // <AppTextInput
            //   label="Start Time"
            //   required
            //   placeholder="Start time YYYY-MM-DD HH:mm"
            //   value={formData.startTime}
            //   onChangeText={(text) =>
            //     setFormData({ ...formData, startTime: text })
            //   }
            //   editable={isStartTimeReadOnly}
            //   errorText={errors.startTime}
            // />
            <View style={styles.timeContainer}>
              <View style={styles.timeCard}>
                <View style={styles.timeIconWrapper}>
                  <Text style={styles.timeIcon}>🕐</Text>
                </View>
                <View style={styles.timeContent}>
                  <Text style={styles.timeLabel}>Start Time</Text>
                  <Text style={styles.timeValue}>
                    {formData.startTime ? formData.startTime : "--"}
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <View>
              <TouchableOpacity
                style={[
                  styles.pickerButton,
                  errors.startTime && { borderColor: "red" },
                ]}
                onPress={() => {
                  setShowStartTimePicker(false);
                  setShowStartDatePicker(true);
                }}
              >
                <Text style={styles.pickerButtonText}>
                  {startDateDisplay || "Select Start Date"}
                </Text>
              </TouchableOpacity>

              {showStartDatePicker && (
                <DateTimePicker
                  value={selectedStartDate || new Date()}
                  mode="date"
                  display="inline"
                  onChange={handleStartDateChange}
                  maximumDate={new Date()}
                />
              )}
              <TouchableOpacity
                style={[
                  styles.pickerButton,
                  errors.startTime && { borderColor: "red" },
                ]}
                onPress={() => {
                  setShowStartDatePicker(false);
                  setShowStartTimePicker(true);
                }}
              >
                <Text style={styles.pickerButtonText}>
                  {startTimeDisplay || "Select Start Time"}
                </Text>
              </TouchableOpacity>
              {showStartTimePicker && (
                <DateTimePicker
                  value={selectedStartTime || new Date()}
                  mode="time"
                  display="spinner"
                  onChange={handleStartTimeChange}
                />
              )}
            </View>
          )}
        </>
      );
    if (isReadOnly) {
      return (
        <>
          <View style={styles.timeContainer}>
            <View style={styles.timeCard}>
              <View style={styles.timeIconWrapper}>
                <Text style={styles.timeIcon}>🕐</Text>
              </View>
              <View style={styles.timeContent}>
                <Text style={styles.timeLabel}>Start Time</Text>
                <Text style={styles.timeValue}>
                  {formData.startTime ? formData.startTime : "--"}
                </Text>
              </View>
            </View>

            <View style={styles.timeDivider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerIcon}>→</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.timeCard}>
              <View style={styles.timeIconWrapper}>
                <Text style={styles.timeIcon}>🕐</Text>
              </View>
              <View style={styles.timeContent}>
                <Text style={styles.timeLabel}>End Time</Text>
                <Text style={styles.timeValue}>
                  {formData.endTime ? formData.endTime : "--"}
                </Text>
              </View>
            </View>
          </View>

          {crmDetails?.crmNotes == null ? (
            <View style={styles.notesLoadingContainer}>
              <ActivityIndicator size="small" color="#845DF4" />
              <Text style={styles.loadingText}>Loading notes...</Text>
            </View>
          ) : crmDetails.crmNotes.length > 0 &&
            crmDetails.crmNotes.some(
              (noteObj: any) => noteObj.note && noteObj.note.trim() !== ""
            ) ? (
            <View style={styles.notesContainer}>
              <View style={styles.notesHeader}>
                <Text style={styles.notesHeaderText}>CRM Notes</Text>
                <View style={styles.notesCountBadge}>
                  <Text style={styles.notesCountText}>
                    {
                      crmDetails.crmNotes.filter(
                        (noteObj: any) =>
                          noteObj.note && noteObj.note.trim() !== ""
                      ).length
                    }
                  </Text>
                </View>
              </View>
              {crmDetails.crmNotes
                .filter(
                  (noteObj: any) => noteObj.note && noteObj.note.trim() !== ""
                )
                .map((noteObj: any) => {
                  const operatorName =
                    noteObj.operatorName?.trim() || "Unknown";
                  const avatarLetter =
                    operatorName.charAt(0).toUpperCase() || "?";

                  return (
                    <View
                      key={noteObj.id}
                      style={[
                        styles.noteCard,
                        noteObj.starred && styles.noteCardStarred,
                      ]}
                    >
                      {noteObj.starred && (
                        <View style={styles.starredBadge}>
                          <Text style={styles.starredIcon}>⭐</Text>
                        </View>
                      )}
                      <Text style={styles.noteText}>{noteObj.note}</Text>
                      <View style={styles.noteFooter}>
                        <View style={styles.noteAuthor}>
                          <View style={styles.avatarCircle}>
                            <Text style={styles.avatarText}>
                              {avatarLetter}
                            </Text>
                          </View>
                          <Text style={styles.operatorName}>
                            {operatorName}
                          </Text>
                        </View>
                        <Text style={styles.noteDate}>
                          {new Date(noteObj.createdDate).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </Text>
                      </View>
                    </View>
                  );
                })}
            </View>
          ) : (
            <View style={styles.emptyNotesContainer}>
              <Text style={styles.emptyNotesIcon}>📝</Text>
              <Text style={styles.emptyNotesText}>No notes available</Text>
              <Text style={styles.emptyNotesSubtext}>
                CRM notes will appear here once added
              </Text>
            </View>
          )}

          {hasExistingRecording && (
            <View style={styles.uploadSection}>
              <Text style={styles.formLabel}>Uploaded recording</Text>
              {renderRecordingSection()}
            </View>
          )}
        </>
      );
    }
    if (isIncoming || isOutbound) {
      return (
        <>
          {/* <AppTextInput
            label="Start Time"
            required
            placeholder="Start time(YYYY-MM-DD HH:mm)"
            value={formData.startTime}
            onChangeText={text => setFormData({ ...formData, startTime: text })}
            editable={!isReadOnly}
            errorText={errors.startTime}
          />
          <AppTextInput
            label="End Time"
            required
            placeholder="End time(YYYY-MM-DD HH:mm)"
            value={formData.endTime}
            onChangeText={text => setFormData({ ...formData, endTime: text })}
            editable={!isReadOnly}
            errorText={errors.endTime}
          /> */}
          <TouchableOpacity
            style={[
              styles.pickerButton,
              errors.startTime && { borderColor: "red" },
            ]}
            onPress={() => setShowStartDatePicker(true)}
          >
            <Text style={styles.pickerButtonText}>
              {startDateDisplay || "Select Start Date"}
            </Text>
          </TouchableOpacity>

          {showStartDatePicker && (
            <DateTimePicker
              value={selectedStartDate || new Date()}
              mode="date"
              display="calendar"
              onChange={handleStartDateChange}
              maximumDate={new Date()}
            />
          )}

          <TouchableOpacity
            style={[
              styles.pickerButton,
              errors.startTime && { borderColor: "red" },
            ]}
            onPress={() => setShowStartTimePicker(true)}
          >
            <Text style={styles.pickerButtonText}>
              {startTimeDisplay || "Select Start Time"}
            </Text>
          </TouchableOpacity>
          {showStartTimePicker && (
            <DateTimePicker
              value={selectedStartTime || new Date()}
              mode="time"
              display="clock"
              onChange={handleStartTimeChange}
            />
          )}

          {/* End Date */}
          <TouchableOpacity
            style={[
              styles.pickerButton,
              errors.endTime && { borderColor: "red" },
            ]}
            onPress={() => setShowEndDatePicker(true)}
          >
            <Text style={styles.pickerButtonText}>
              {endDateDisplay || "Select End Date"}
            </Text>
          </TouchableOpacity>

          {showEndDatePicker && (
            <DateTimePicker
              value={selectedEndDate || new Date()}
              mode="date"
              display="calendar"
              onChange={handleEndDateChange}
              maximumDate={new Date()}
            />
          )}

          {/* End Time */}
          <TouchableOpacity
            style={[
              styles.pickerButton,
              errors.endTime && { borderColor: "red" },
            ]}
            onPress={() => setShowEndTimePicker(true)}
          >
            <Text style={styles.pickerButtonText}>
              {endTimeDisplay || "Select End Time"}
            </Text>
          </TouchableOpacity>

          {showEndTimePicker && (
            <DateTimePicker
              value={selectedEndTime || new Date()}
              mode="time"
              display="clock"
              onChange={handleEndTimeChange}
            />
          )}

          {errors.endTime && (
            <Text style={styles.errorText}>{errors.endTime}</Text>
          )}

          <AppTextInput
            label="Notes"
            value={formData.notes}
            onChangeText={(text) => setFormData({ ...formData, notes: text })}
            editable={!isReadOnly}
            multiline
            scrollEnabled={true}
            placeholder="Add any additional notes about this call"
            style={[styles.input, styles.textArea]}
            numberOfLines={3}
          />
          <View style={styles.uploadSection}>
            <Text style={styles.formLabel}>
              Upload recording <Text style={{ color: "#888" }}>(optional)</Text>
            </Text>
            {renderRecordingSection()}
          </View>
        </>
      );
    }
    return null;
  };
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.headerContainer}>
          <View style={styles.headerContent}>
            {formData.customerName ? (
              <View style={styles.userAvatar}>
                <AppText variant="contactName" color={AppColor.white}>
                  {formData.customerName
                    .split(" ")
                    .slice(0, 2)
                    .map((n: string) => n.charAt(0))
                    .join("")
                    .toUpperCase()}
                </AppText>
              </View>
            ) : (
              <View style={styles.imageWrapper}>
                <UserIcon size={70} />
              </View>
            )}
            <AppText variant="headerTitle">Add call information</AppText>
            <AppText variant="caption" color={AppColor.gray500}>
              Fill in the required details below
            </AppText>
          </View>
        </View>
        {dropdownVisible &&
          searchBoxLayout &&
          typeof searchBoxLayout === "object" &&
          //@ts-ignore
          typeof searchBoxLayout.y === "number" &&
          typeof searchBoxLayout.height === "number" && (
            <TouchableOpacity
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 1,
              }}
              onPress={() => {
                setDropdownVisible(false);
                // @ts-ignore
                if (typeof Keyboard !== "undefined" && Keyboard.dismiss)
                  Keyboard.dismiss();
              }}
              activeOpacity={1}
              //@ts-ignore
              pointerEvents="box-none"
            >
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  //@ts-ignore
                  height: searchBoxLayout.y,
                }}
                pointerEvents="auto"
              />
              <View
                style={{
                  position: "absolute",
                  //@ts-ignore
                  top: searchBoxLayout.y + searchBoxLayout.height,
                  left: 0,
                  width: "100%",
                  bottom: 0,
                }}
                pointerEvents="auto"
              />
            </TouchableOpacity>
          )}

        {initialData.callType !== "OUTBOUND" && !initialData.customerNumber && (
          <View
            // @ts-ignore
            ref={searchBoxRef as any}
            onLayout={(e) => setSearchBoxLayout(e.nativeEvent.layout as any)}
            style={{ marginHorizontal: 15, marginTop: 10, zIndex: 2 }}
          >
            <SearchDropdown
              data={filteredContacts}
              searchQuery={searchQuery}
              onChangeSearch={(query: string) => {
                setSearchQuery(query);
                handleSearch(query);
              }}
              onSelect={handleSelectContact}
              onAddContact={handleAddContact}
              onDropdownVisibleChange={setDropdownVisible}
              loading={searchLoading}
              visible={dropdownVisible}
            />
          </View>
        )}

        <View style={styles.callDetailsContainer}>
          <View style={styles.callDetailsWrapper}>
            <AppText variant="body">Call details</AppText>
            <View style={styles.callTypeWrapper}>
              <View style={styles.callTypeLabel}>
                <AppText variant="caption" color={AppColor.gray500}>
                  Call type:
                </AppText>
              </View>
              {renderCallType()}
            </View>
          </View>

          <View style={styles.detailsCard}>
            <View style={styles.detailsRow}>
              <AppText variant="body" style={styles.detailsLabel}>
                Name:
              </AppText>
              <AppText variant="caption" style={styles.detailsText}>
                {formData.customerName || "Unknown Name"}
              </AppText>
            </View>
            <View style={styles.detailsRow}>
              <AppText variant="body" style={styles.detailsLabel}>
                Phone number:
              </AppText>
              <AppText variant="caption" style={styles.detailsText}>
                {formData.customerNumber || "N/A"}
              </AppText>
            </View>
          </View>
          {!formData.customerNumber?.trim() ? (
            <AppText style={{ textAlign: "center", marginVertical: 20 }}>
              Please select a contact first.
            </AppText>
          ) : (
            <View>{renderFormFields()}</View>
          )}

          {/* {!(initialData.callType === "Missed_call" && !!initialData.startTime) && !isReadOnly && <AppButton
            label="Save information"
            leftImageSource={require('../../../assets/icons/saveIcon.png')}
            onPress={handleSave}
            width="100%"
          />} */}
          {!(
            (formData.callType === "Missed_call" ||
              formData.callType === "Missed call") &&
            !!formData.startTime
          ) &&
            !isReadOnly &&
            !isCancelled &&
            (isSaving ? (
              <AppButton
                label="Saving..."
                width="100%"
                leftImageSource={require("../../../assets/icons/saveIcon.png")}
                disabled={true}
                buttonStyle={{ marginTop: 20 }}
              />
            ) : (
              <AppButton
                label="Save information"
                leftImageSource={require("../../../assets/icons/saveIcon.png")}
                onPress={handleSave}
                buttonStyle={{ marginTop: 20 }}
                width="100%"
              />
            ))}

          {showNoRecordingModal && (
            <AppModalDesign
              visible={showNoRecordingModal}
              imageSource={require("../../../assets/icons/No_Recording.png")}
              imageHeight={100}
              imageWidth={100}
              title="No recording selected!"
              subMessage=" Do you still want to save without a recording?"
              buttons={
                <View style={styles.modalButtonsContainer}>
                  <AppButton
                    label="Save"
                    variant="fill"
                    onPress={handleNoRecordingSave}
                    width="47%"
                    textStyle={{ color: AppColor.white }}
                  />
                  <AppButton
                    label="Cancel"
                    variant="outline"
                    onPress={() => setShowNoRecordingModal(false)}
                    width="47%"
                  />
                </View>
              }
            />
          )}

          {showConfirmSaveModal && (
            <AppModalDesign
              visible={showConfirmSaveModal}
              imageSource={require("../../../assets/icons/Folder.png")}
              imageHeight={100}
              imageWidth={100}
              title="Confirm save"
              message="Do you want to save the details or continue editing?"
              onRequestClose={() => setShowConfirmSaveModal(false)}
              buttons={
                <View style={styles.modalButtonsContainer}>
                  <AppButton
                    label="Save details"
                    variant="fill"
                    onPress={handleConfirmSave}
                    width="49%"
                    textStyle={{ color: AppColor.white }}
                  />
                  <AppButton
                    label="Keep editing"
                    variant="outline"
                    onPress={() => setShowConfirmSaveModal(false)}
                    width="49%"
                  />
                </View>
              }
            />
          )}

          {showSuccessModal && (
            <AppModalDesign
              visible={showSuccessModal}
              imageSource={require("../../../assets/icons/Success.png")}
              imageHeight={100}
              imageWidth={100}
              title="Success"
              titleColor="#004B4C"
              message="Information saved successfully"
              buttons={
                <AppButton
                  label="Close"
                  variant="fill"
                  onPress={() => {
                    setShowSuccessModal(false);
                    navigation.goBack();
                  }}
                  width="100%"
                  textStyle={{ color: AppColor.white }}
                />
              }
            />
          )}

          {showApiErrorModal && (
            <AppModalDesign
              visible={showApiErrorModal}
              imageSource={require("../../../assets/icons/No_Recording.png")}
              imageHeight={100}
              imageWidth={100}
              title="Error saving information"
              message="Could not save to server. Please try again."
              buttons={
                <AppButton
                  label="Close"
                  variant="outline"
                  onPress={handleApiErrorClose}
                  width="100%"
                />
              }
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColor.white,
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  imageWrapper: {
    width: 70,
    height: 70,
    borderRadius: 50,
    backgroundColor: AppColor.border,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColor.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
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
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  detailsCard: {
    backgroundColor: AppColor.ghostWhiteTwo,
    borderRadius: 12,
    paddingVertical: 15,
    paddingLeft: 15,
    paddingRight: 28,
    marginBottom: 15,
  },
  detailsRow: {
    flexDirection: "row",
    marginBottom: 15,
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  detailsLabel: {
    color: AppColor.Charcoal,
    alignSelf: "flex-start",
  },
  detailsText: {
    color: AppColor.Charcoal,
    alignSelf: "flex-start",
    width: "56%",
    lineHeight: 20.72,
    verticalAlign: "middle",
  },
  formWrapper: {
    marginBottom: 31,
  },
  formLabel: {
    color: "#344054",
    fontSize: 17,
    marginBottom: 10,
  },
  uploadSection: {
    paddingTop: 3,
  },
  uploadButton: {
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    borderColor: "#845DF4",
    borderStyle: "dashed",
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 24,
  },
  uploadIcon: {
    width: 49,
    height: 49,
    marginBottom: 20,
  },
  uploadTitle: {
    color: "#344054",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 5,
  },
  uploadSubtitle: {
    color: "#344054",
    fontSize: 14,
  },
  input: {
    marginBottom: 16,
  },
  textArea: {
    textAlignVertical: "top",
    width: "100%",
    minHeight: 80,
    maxHeight: 150,
  },
  audioControls: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },

  playButton: {
    backgroundColor: AppColor.purple,
  },
  stopButton: {
    backgroundColor: "#f44336",
  },
  audioButtonText: {
    color: AppColor.white,
    fontSize: 15,
    fontWeight: "600",
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  modalButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 4,
    marginHorizontal: -8,
  },
  pickerButton: {
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    justifyContent: "center",
  },
  pickerButtonText: {
    fontSize: 14,
    color: "#6B7280",
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: -12,
    marginBottom: 8,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  audioButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 27,
    backgroundColor: "#845DF4",
    shadowColor: "#845DF4",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  pauseButton: {
    backgroundColor: "#FFC43D",
  },
  timeContainer: {
    marginBottom: 16,
  },

  timeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F7FF",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E8E4FF",
    marginBottom: 8,
  },

  timeIconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#845DF4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  timeIcon: {
    fontSize: 20,
  },

  timeContent: {
    flex: 1,
  },

  timeLabel: {
    fontSize: 12,
    color: "#845DF4",
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  timeValue: {
    fontSize: 16,
    color: "#222",
    fontWeight: "600",
  },

  timeDivider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
    paddingHorizontal: 14,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E0E0E0",
  },

  dividerIcon: {
    fontSize: 16,
    color: "#845DF4",
    marginHorizontal: 8,
    fontWeight: "bold",
    marginBottom: 6,
  },
  // Loading state
  notesLoadingContainer: {
    alignItems: "center",
    marginVertical: 20,
    padding: 20,
  },

  loadingText: {
    marginTop: 8,
    color: "#666",
    fontSize: 14,
  },

  // Notes container
  notesContainer: {
    marginVertical: 16,
    marginHorizontal: 10,
  },

  notesHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingHorizontal: 4,
  },

  notesHeaderText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
  },

  notesCountBadge: {
    backgroundColor: "#845DF4",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: "center",
  },

  notesCountText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },

  // Individual note card
  noteCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },

  noteCardStarred: {
    borderColor: "#FFD700",
    borderWidth: 1.5,
    backgroundColor: "#FFFEF5",
  },

  starredBadge: {
    position: "absolute",
    top: 10,
    right: 10,
  },

  starredIcon: {
    fontSize: 18,
  },

  noteText: {
    fontSize: 15,
    color: "#333",
    lineHeight: 22,
    marginBottom: 12,
    paddingRight: 30, // Space for starred icon
  },

  noteFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },

  noteAuthor: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  avatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#845DF4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  avatarText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },

  operatorName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#444",
  },

  noteDate: {
    fontSize: 11,
    color: "#999",
    fontWeight: "500",
  },

  // Empty state
  emptyNotesContainer: {
    alignItems: "center",
    marginVertical: 30,
    paddingHorizontal: 20,
  },

  emptyNotesIcon: {
    fontSize: 48,
    marginBottom: 12,
    opacity: 0.5,
  },

  emptyNotesText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
    marginBottom: 4,
  },

  emptyNotesSubtext: {
    fontSize: 13,
    color: "#999",
    textAlign: "center",
  },
});

export default EditCallInfo;
