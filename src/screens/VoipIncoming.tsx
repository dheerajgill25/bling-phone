import React, { useEffect, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
import { useCallInvite } from "./CallInvite/hooks";
import moment from "moment";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, Text, ActivityIndicator, AppState } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { showAlert } from "../components/Alert";
import RNCallKeep from "react-native-callkeep";
import useUUID from "../hooks/useUUID";
import { useSelector } from "react-redux";
import { State } from "../store/app";
import { AppColor } from "../theme/AppColor";

const VoipIncoming = () => {
  const { uuid } = useUUID();
  const timestamp = useSelector((state: State) => state.appUser.timestamp);

  const { handleAccept } = useCallInvite();
  const isfocus = useIsFocused();
  const [showLoader, setShowLoader] = useState(false);
  const messages = [
    "Checking network",
    "Establishing connection",
    "Connecting call",
  ];
  const [currentMessage, setCurrentMessage] = useState(messages[0]);
  useEffect(() => {
    if (isfocus) {
      RNCallKeep.backToForeground();
      initiateCallForAndroid();
    }
  }, [isfocus]);

  const initiateCallForAndroid = async () => {
    const duration = moment.duration(moment().diff(timestamp)).asSeconds();

    if (duration < 60) {
      setShowLoader(true);
      const appState = AppState.currentState;
      const timeoutDuration =
        appState === "active" || appState === "background" ? 2000 : 5000;

      const timer = setTimeout(() => {
        setShowLoader(false);
        handleCall();
      }, timeoutDuration);

      return () => clearTimeout(timer);
    } else {
      showAlert({ message: "Call Ended" });
    }
  };

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setCurrentMessage(messages[index]);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const getTimestamp = async () => {
    try {
      const _payload = await AsyncStorage.getItem("payload");
      const payload = JSON.parse(String(_payload));
      const timestamp = moment(payload?.timestamp);
      const duration = moment.duration(moment().diff(timestamp)).asSeconds();
      return duration;
    } catch (error) {
      console.error("Error fetching timestamp:", error);
      return 0;
    }
  };

  const handleCall = async () => {
    handleAccept();
  };

  return (
    showLoader && (
      <LinearGradient
        colors={[AppColor.violet600, AppColor.softViolet, AppColor.richViolet]}
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={AppColor.white} />
        <Text style={{ color: AppColor.white, marginTop: 10 }}>{currentMessage}</Text>
      </LinearGradient>
    )
  );
};

export default VoipIncoming;
