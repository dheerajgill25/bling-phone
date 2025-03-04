import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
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
import { getCallTypeColor } from ".";
import moment from "moment";
import { setMessageModal } from "../../store/appUser";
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

type CrmDetails = {
  email?: string;
  website?: string;
  linkedin?: string;
  address?: string;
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
  const [sound, setSound] = useState<Sound | null>(null);
  const [recordingUrl, setRecordingUrl] = useState("");
  const [selectedValue, setSelectedValue] = useState<any>(null);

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
  const getCallTypeColor = (callType: string) => {
    const colors: any = {
      "Missed Call": "#B42318",
      reject_incoming_call: "#B42318",
      incoming_call: "#344054",
      outgoing_call: "#344054",
      Voicemail: "#344054",
    };
    return colors[callType] || "#344054";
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
          {data?.callType === "Missed Call" && (
            <MatIcon
              name="call-missed"
              color={getCallTypeColor(data?.callType)}
              size={15}
            />
          )}

          {data?.callType === "incoming_call" && (
            <MatCIcon
              name="phone-incoming"
              color={getCallTypeColor(data?.callType)}
              size={15}
            />
          )}

          {data?.callType === "outgoing_call" && (
            <MatCIcon
              name="phone-outgoing"
              color={getCallTypeColor(data?.callType)}
              size={15}
            />
          )}
          {data?.callType === "Voicemail" && (
            <MatIcon
              name="voicemail"
              color={getCallTypeColor(data?.callType)}
              size={15}
            />
          )}
          <AppText style={styles.inboundText}>
            {data?.callType?.replace("_", " ")}
          </AppText>
        </View>
      </View>
      <View style={[styles.rowContainer, styles.iconTextWrapper, { flex: 1 }]}>
        <Player recordingUrl={recordingUrl} />
        {/* <AppText style={styles.inboundText}>No recordings to show</AppText> */}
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
          {/* <Pressable>
            <AppText style={styles.editText}>Edit</AppText>
          </Pressable> */}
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
                  inputContainerStyle={styles.inputContainerStyle}
                />
              ))}
            </ScrollView>
          ))}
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
      color: "#344054",
    },
    textSubtitle: {
      fontSize: 14,
      fontFamily: AppFontFamily.INTER_REGULAR,
      color: "#344054",
    },
    callHistoryText: {
      fontSize: 12,
      color: "#344054",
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
      color: "#344054",
    },
    inboundText: {
      fontSize: 13,
      color: "#344054",
      fontFamily: AppFontFamily.INTER_MEDIUM,
    },
    contactHeader: {
      marginVertical: 15,
      marginHorizontal: 16,
    },
    contactHeaderText: {
      color: "#344054",
      fontFamily: AppFontFamily.INTER_MEDIUM,
      fontSize: 12,
    },
    editText: {
      color: "#714AF6",
      fontFamily: AppFontFamily.INTER_MEDIUM,
      fontSize: 12,
      textDecorationLine: "underline",
    },
    contactWrap: {
      backgroundColor: "#FAF9FF",
      paddingTop: 15,
      paddingHorizontal: 10,
      paddingBottom: 36,
      borderRadius: 10,
    },
    inputStyle: {},
    inputContainerStyle: {
      paddingLeft: 10,
      paddingRight: 0,
      borderWidth: 0,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 1,
      elevation: 0,
      borderRadius: 5,
      backgroundColor: "#fff",
    },
    recordingWrapper: {
      marginBottom: 15,
    },
    iconTextWrapper: {
      gap: 5,
    },
  });

export default CallDetails;
