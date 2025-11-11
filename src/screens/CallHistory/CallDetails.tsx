import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import {
  useIsFocused,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { useDispatch } from "react-redux";
import { Divider } from "react-native-paper";
import AppText from "../../components/UI/AppText";
import AppTextInput from "../../components/UI/AppTextInput";
import CallMessageButton from "./Components/CallMessageButton";
import InboundIcon from "../../components/Icons/InboundIcon";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
import {
  formatCallHistoryTime,
  formatPhoneNumber,
  isSame,
} from "../../util/behavior";
import { auth } from "../../util/auth";
import { navigationRef } from "../../util/navigation";
import { Dispatch } from "../../store/app";
import { RecipientType } from "../../store/voice/call";
import { getAccessToken } from "../../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../store/voice/call/outgoingCall";
import Player from "../../components/Player";
import Sound from "react-native-sound";
import UserIcon from "../../components/Icons/User.icon";
import Icon from "react-native-vector-icons/Ionicons";
import MatIcon from "react-native-vector-icons/MaterialIcons";
import MatCIcon from "react-native-vector-icons/MaterialCommunityIcons";
import FeatherIcon from "react-native-vector-icons/Feather";
import { getCallTypeColor } from ".";
import moment from "moment";
import { setMessageModal } from "../../store/appUser";
import DocumentPicker, {
  DocumentPickerResponse,
  types,
} from "react-native-document-picker";
import Papa from "papaparse";

type RouteParams = {
  params?: {
    data?: {
      clientId?: string;
      customerNumber?: string;
      callType?: string;
      image?: string;
      customerName?: string;
      startTime?: string;
    };
  };
};

const CallDetails: React.FC = () => {
  const styles = useStyles();
  const route = useRoute<RouteParams | any>();
  const isFocused = useIsFocused();
  const dispatch = useDispatch<Dispatch>();
  const navigation = useNavigation();

  const data = route.params?.data;
  const [crmDetails, setCrmDetails] = useState<any>({});
  const [isDisabled, setIsDisabled] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState("");
  const [csv, setCSV] = useState<DocumentPickerResponse>();
  const [isFileUploaded, setIsFileUploaded] = useState(false);

  useEffect(() => {
    if (isFocused) {
      fetchCrmDetails();
      getRecording();
    }
  }, [isFocused]);

  const getRecording = useCallback(async () => {
    const recordingUrl = await auth.getRecording(
      data?.clientId,
      data?.conferenceId
    );
    setRecordingUrl(recordingUrl);
  }, [data]);

  const fetchCrmDetails = useCallback(async () => {

    if (data?.clientId && data?.customerNumber && data?.callType) {
      const response = await auth.getCrmPhoneDetails(
        data.clientId,
        data.customerNumber,
        data.callType
      );
      setCrmDetails(response?.crm || {});
    }
  }, [data]);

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

  const handleUpload = async () => {
    try {
      const res = await DocumentPicker.pickSingle({
        type: [types.csv],
      });
      if (res) {
        const file = res;
        const fileUri = file.uri;

        const response = await fetch(fileUri);
        const text = await response.text();
        setCSV(file);

        Papa.parse(text, {
          header: true,
          complete: (results) => {
            console.log("Parsed CSV Data:", results.data);
            Alert.alert("Success", "CSV file uploaded successfully!");
          },
          error: (error: any) => {
            console.error("Error parsing CSV:", error);
            Alert.alert("Error", "Failed to parse CSV file.");
          },
        });
      }
      setIsFileUploaded(true);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log("Canceled from picker");
      } else {
        console.log("Unknown Error: ", err);
        Alert.alert("Error", "Failed to upload file.");
      }
    }
  };

  const RecordingWrapper: React.FC = () => (
    <View style={[styles.rowContainer, styles.recordingWrapper]}>
      <View style={{ flex: 1, gap: 4 }}>
        {!isSame(String(data?.startTime)) ? (
          <AppText style={styles.timing}>
            {formatCallHistoryTime(String(data?.startTime))}
          </AppText>
        ) : (
          <AppText style={styles.timing}>
            {moment(String(data?.startTime)).format("hh:mm A")}
          </AppText>
        )}

        <View style={[styles.rowContainer, styles.iconTextWrapper]}>
          {data.callType === "Missed Call" && (
            <MatIcon
              name="call-missed"
              color={getCallTypeColor(data.callType)}
              size={15}
            />
          )}

          {data.callType === "incoming_call" && (
            <MatCIcon
              name="phone-incoming"
              color={getCallTypeColor(data.callType)}
              size={15}
            />
          )}

          {data.callType === "outgoing_call" && (
            <MatCIcon
              name="phone-outgoing"
              color={getCallTypeColor(data.callType)}
              size={15}
            />
          )}
          {data.callType === "Voicemail" && (
            <MatIcon
              name="voicemail"
              color={getCallTypeColor(data.callType)}
              size={15}
            />
          )}
          <AppText style={styles.inboundText}>
            {data.callType?.replace("_", " ")}
          </AppText>
        </View>
      </View>
      <View style={[styles.rowContainer, styles.iconTextWrapper, { flex: 1 }]}>
        <Player recordingUrl={recordingUrl} />
      </View>
    </View>
  );

  const sections = [
    {
      title: "Basic Information",
      fields: [
        { label: "Name", key: "fullName" },
        { label: "Phone", key: "phone" },
        { label: "Email", key: "email" },
        { label: "Tags", key: "tag", type: "select" },
        { label: "Labels", key: "labels", type: "select" },
        { label: "Status", key: "status", type: "select" },
        { label: "Website", key: "website" },
        { label: "Linkedin", key: "linkedin" },
      ],
    },
    {
      title: "Address Information",
      fields: [
        { label: "Street", key: "address" },
        { label: "City", key: "city" },
        { label: "Country", key: "country" },
        { label: "State", key: "state" },
        { label: "Zipcode", key: "zipcode" },
      ],
    },
  ];

  useEffect(() => {
    if (data?.customerName) {
      const [firstName = "", lastName = ""] = data?.customerName?.split(" ");
    }
  }, [data?.customerName]);

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.imageContainer}>
          <TouchableOpacity>
            <View style={styles.imageWrapper}>
              {data?.image ? (
                <Image
                  source={{ uri: `data:image/png;base64, ${data.image}` }}
                  style={styles.image}
                />
              ) : (
                <UserIcon size={70} />
              )}
            </View>
          </TouchableOpacity>
          <AppText style={styles.textTitle}>
            {data?.customerName || "Unsaved Contact"}
          </AppText>
          <AppText style={styles.textSubtitle}>
            {formatPhoneNumber(String(data?.customerNumber))}
          </AppText>
        </View>

        <CallMessageButton
          onPressCall={() =>
            handlePress({
              to: data?.customerNumber || "",
              recipientType: "number",
            })
          }
          onPressMessage={() => {
            dispatch(
              setMessageModal({
                show: true,
                customerNo: data?.customerNumber,
              })
            );
            navigationRef.current?.navigate("ChatSupport", {
              data: {},
            });
          }}
        />

        <AppText style={styles.callHistoryText}>Call History</AppText>
        <RecordingWrapper />
        <Divider />

        <View
          style={[
            styles.rowContainer,
            styles.justifyBetween,
            styles.contactHeader,
          ]}
        >
          <AppText style={styles.contactHeaderText}>Contact Details</AppText>
        </View>

        <View style={styles.contactWrap}>
          {sections.map((section, index) => (
            <ScrollView
              key={index}
              bounces={false}
              showsVerticalScrollIndicator={false}
            >
              {section.fields.map((field, idx) => (
                <AppTextInput
                  key={idx}
                  label={field.label}
                  placeholder={field.label}
                  placeholderTextColor={AppColor.textSecondary}
                  value={crmDetails?.[field.key]}
                  editable={false}
                  inputStyle={styles.inputStyle}
                />
              ))}
            </ScrollView>
          ))}

          {/* Upload CSV File Section */}
          <View style={styles.uploadSection}>
            <AppText style={styles.uploadLabel}>Upload CSV File</AppText>
            <TouchableOpacity
              style={styles.uploadContainer}
              onPress={handleUpload}
            >
              <FeatherIcon
                name="upload"
                size={20}
                color={AppColor.textSecondary}
              />
              <AppText style={styles.uploadText}>
                Click to upload{" "}
                <AppText style={styles.dragDrop}>CSV file</AppText>
              </AppText>
              <AppText style={styles.uploadSubText}>
                CSV files only (max. 5MB)
              </AppText>
            </TouchableOpacity>

            {isFileUploaded && csv && (
              <View style={styles.fileContainer}>
                <Image
                  source={{
                    uri: "https://img.icons8.com/color/48/000000/csv.png",
                  }}
                  style={styles.fileIcon}
                />
                <View style={styles.fileInfo}>
                  <AppText style={styles.fileName}>{csv?.name}</AppText>
                  <AppText style={styles.fileSize}>
                    {(csv?.size! / 1024).toFixed(2)} KB - 100% uploaded
                  </AppText>
                </View>
                <FeatherIcon
                  name="check-circle"
                  size={24}
                  color={AppColor.purple}
                />
              </View>
            )}
          </View>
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
      paddingVertical: 30,
      paddingHorizontal: 22,
    },
    imageContainer: {
      alignItems: "center",
      marginBottom: 20,
    },
    imageWrapper: {
      width: 70,
      height: 70,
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
      color: AppColor.primary,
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
    callHistoryText: {
      fontSize: 12,
      color: AppColor.Charcoal,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      marginLeft: 13,
      marginBottom: 30,
    },
    rowContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    justifyBetween: {
      justifyContent: "space-between",
    },
    timing: {
      fontSize: 13,
      color: AppColor.Charcoal,
    },
    inboundText: {
      fontSize: 13,
      color: AppColor.Charcoal,
      fontFamily: AppFontFamily.INTER_MEDIUM,
    },
    contactHeader: {
      marginVertical: 15,
      marginHorizontal: 16,
    },
    contactHeaderText: {
      color: AppColor.Charcoal,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      fontSize: 12,
    },
    editText: {
      color: AppColor.link,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      fontSize: 12,
      textDecorationLine: "underline",
    },
    contactWrap: {
      backgroundColor: AppColor.ghostWhite,
      paddingTop: 15,
      paddingHorizontal: 10,
      paddingBottom: 36,
      borderRadius: 10,
    },
    inputStyle: {},
    recordingWrapper: {
      marginBottom: 15,
    },
    iconTextWrapper: {
      gap: 5,
    },
    uploadSection: {
      marginTop: 20,
      paddingHorizontal: 5,
    },
    uploadLabel: {
      fontSize: 14,
      fontFamily: AppFontFamily.INTER_MEDIUM,
      color: AppColor.textPrimary,
      marginBottom: 8,
    },
    uploadContainer: {
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 1,
      borderColor: AppColor.lightGrey,
      borderRadius: 10,
      padding: 20,
      marginBottom: 10,
      borderStyle: "dashed",
      backgroundColor: AppColor.white,
    },
    uploadText: {
      fontSize: 14,
      color: AppColor.purple,
      marginTop: 10,
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
    uploadSubText: {
      fontSize: 12,
      color: AppColor.textSecondary,
      marginTop: 4,
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
    dragDrop: {
      color: AppColor.textSecondary,
    },
    fileContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: AppColor.lightGrey,
      borderRadius: 10,
      padding: 12,
      backgroundColor: AppColor.white,
    },
    fileIcon: {
      width: 32,
      height: 32,
      marginRight: 12,
    },
    fileInfo: {
      flex: 1,
    },
    fileName: {
      fontSize: 14,
      color: AppColor.textPrimary,
      fontFamily: AppFontFamily.INTER_MEDIUM,
    },
    fileSize: {
      fontSize: 12,
      color: AppColor.textSecondary,
      marginTop: 2,
      fontFamily: AppFontFamily.INTER_REGULAR,
    },
  });

export default CallDetails;
