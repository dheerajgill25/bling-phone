import { View, Text, StyleSheet, ScrollView } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { AppColor } from "../../theme/AppColor";
import { Button, List } from "react-native-paper";
import AppTextInput from "../../components/UI/AppTextInput";
import Select from "../../components/Select";
import { auth } from "../../util/auth";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import AppText from "../../components/UI/AppText";
import Player from "../../components/Player";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { getAccessToken } from "../../store/voice/accessToken";
import { useDispatch } from "react-redux";
import { Dispatch } from "../../store/app";
import { type RecipientType } from "../../store/voice/call";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../store/voice/call/outgoingCall";
import { StackNavigationProp } from "../types";
import Sound from "react-native-sound";
const CallDetails = ({ route }: any) => {
  const style = useStyle();
  const params = route?.params?.data;
  const [selectedValue, setSelectedValue] = useState<any>(null);
  const [crmDetails, setCrmDetails] = useState<any>({});
  const [recordingUrl, setRecordingUrl] = useState("");
  const dispatch = useDispatch<Dispatch>();
  const [isDisabled, setIsDisabled] = React.useState(false);
  const navigation = useNavigation<StackNavigationProp<"App">>();
  const isFocus = useIsFocused();

  const [sound, setSound] = useState<Sound | null>(null);
  useEffect(() => {
    getCrmDetails();
    getRecording();
    return () => {
      sound?.stop();
    };
  }, [isFocus, sound]);
  const getCrmDetails = useCallback(async () => {
    const _crmDetails = await auth.getCrmPhoneDetails(
      params?.clientId,
      params?.customerNumber,
      params?.callType
    );
    setCrmDetails(_crmDetails?.crm);
  }, [params]);
  const getRecording = useCallback(async () => {
    const recordingUrl = await auth.getRecording(
      params?.clientId,
      params?.conferenceId
    );
    setRecordingUrl(recordingUrl);
  }, [params]);
  const options = [
    { label: "Hot Lead", value: "Hot Lead" },
    { label: "Cold Lead", value: "Cold Lead" },
    { label: "Warm Lead", value: "Warm Lead" },
    { label: "Spam", value: "Spam" },
  ];

  const handleSelect = (value: any) => {
    setSelectedValue(value);
  };
  const handlePress = (item: { to: string; recipientType: RecipientType }) => {
    if (!isDisabled) {
      setIsDisabled(true);
      doMakeCall({ to: item?.to, recipientType: "number" });
    }
  };

  const doMakeCall = async (item: {
    to: string;
    recipientType: RecipientType;
  }) => {
    const { to, recipientType } = item;
    const tokenAction = await dispatch(getAccessToken());
    if (getAccessToken.rejected.match(tokenAction)) {
      console.error(tokenAction.payload || tokenAction.error);
      return;
    }

    const callAction = await dispatch(
      makeOutgoingCallAction({
        recipientType,
        to,
      })
    );
    if (makeOutgoingCallAction.rejected.match(callAction)) {
      console.error(callAction.payload || callAction.error);
      return;
    }

    navigation.navigate("Call", {});
    setIsDisabled(false);
  };

  return (
    <View style={style.container}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        <Player
          sound={sound}
          setSound={setSound}
          initialTrack="Recording"
          recordingUrl={recordingUrl}
        />
        <List.Accordion
          theme={{
            colors: { background: "white", primary: "#000" },
            dark: false,
          }}
          style={{ backgroundColor: "white", marginBottom: 0 }}
          title={<AppText style={{ color: "#000" }}>Basic Information</AppText>}
        >
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            <AppTextInput
              label="Name"
              placeholder="Add Name"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.fullName}
              editable={false}
            />
            <AppTextInput
              label="Phone"
              placeholder="Phone"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.phone}
              editable={false}
            />
            <AppTextInput
              label="Email"
              placeholder="Email"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.email}
              editable={false}
            />
            <Select
              label="Tags"
              disabled
              options={options}
              onSelect={handleSelect}
              value={crmDetails?.tag}
            />
            <Select
              label="Labels"
              disabled
              options={options}
              onSelect={handleSelect}
              value={crmDetails?.labels}
            />
            <Select
              label="Status"
              disabled
              options={options}
              onSelect={handleSelect}
              value={crmDetails?.status}
            />
            <AppTextInput
              label="Website"
              placeholder="Website"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.website}
              editable={false}
            />
            <AppTextInput
              label="Linkedin"
              placeholder="Linkedin"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.linkedin}
              editable={false}
            />
          </ScrollView>
        </List.Accordion>
        <List.Accordion
          theme={{
            colors: { background: "white", primary: "#000" },
            dark: false,
          }}
          title={
            <AppText style={{ color: "#000" }}>Address Information</AppText>
          }
        >
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            <AppTextInput
              label="Street"
              placeholder="Street"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.address}
              editable={false}
            />
            <AppTextInput
              label="City"
              placeholder="City"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.city}
              editable={false}
            />
            <AppTextInput
              label="Country"
              placeholder="Country"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.country}
              editable={false}
            />
            <AppTextInput
              label="State"
              placeholder="State"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.state}
              editable={false}
            />
            <AppTextInput
              label="Zipcode"
              placeholder="Zipcode"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.zipcode}
              editable={false}
            />
          </ScrollView>
        </List.Accordion>
        <List.Accordion
          theme={{
            colors: { background: "white", primary: "#000" },
            dark: false,
          }}
          title={
            <AppText style={{ color: "#000" }}>Additional Details</AppText>
          }
        >
          <AppText style={style.nofields}>No Fields Found</AppText>
          {/* <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            <AppTextInput
              label="Website"
              placeholder="Website"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.website}
              editable={false}
            />
            <AppTextInput
              label="Full Name"
              placeholder="Full Name"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.fullName}
              editable={false}
            />
            <AppTextInput
              label="Notes"
              placeholder="Notes"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.notes}
              editable={false}
            />
            <AppTextInput
              label="Tag"
              placeholder="Tag"
              placeholderTextColor={AppColor.textSecondary}
              value={crmDetails?.tag}
              editable={false}
            />
            <AppTextInput
              label="CITY"
              placeholder="CITY"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="STATE"
              placeholder="STATE"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="LOCATION"
              placeholder="LOCATION"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="REGION"
              placeholder="REGION"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="CHAPTER"
              placeholder="CHAPTER"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="Type of Lead"
              placeholder="Type of Lead"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="Source"
              placeholder="Source"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="Last Contact"
              placeholder="Last Contact"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="Address"
              placeholder="Address"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="Buyer Number"
              placeholder="Buyer Number"
              placeholderTextColor={AppColor.textSecondary}
            />
            <AppTextInput
              label="Selling Number"
              placeholder="Selling Number"
              placeholderTextColor={AppColor.textSecondary}
            />
          </ScrollView> */}
        </List.Accordion>
      </ScrollView>
      <View style={style.buttonContainer}>
        <Button
          disabled={isDisabled}
          onPress={() => {
            handlePress({
              to: params?.customerNumber,
              recipientType: "number",
            });
          }}
          icon={"phone"}
          style={style.buttonCall}
          mode="contained"
          textColor="white"
        >
          <AppText>Call</AppText>
        </Button>
        {/* <Button style={style.buttonEdit} mode="outlined" icon={"account-edit"}>
          {""}
        </Button> */}
      </View>
    </View>
  );
};

export default CallDetails;
function useStyle() {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 15,
      paddingTop: 10,
      backgroundColor: AppColor.white,
    },
    textInput: {
      backgroundColor: AppColor.white,
      borderWidth: 1,
      borderColor: "blue",
      borderRadius: 10,
      marginBottom: 20,
    },
    nofields: {
      fontSize: 11,
    },
    buttonContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    buttonCall: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flex: 1,
      backgroundColor: AppColor.primary,
      marginBottom: 20,
    },
    buttonEdit: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flex: 1,
    },
  });
}
