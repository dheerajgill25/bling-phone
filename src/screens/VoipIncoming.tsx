import React, { useEffect, useState } from "react";
import { Text, ActivityIndicator, AppState } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import moment from "moment";
import { useSelector } from "react-redux";

//
import { useCallInvite } from "./CallInvite/hooks";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LinearGradient from "react-native-linear-gradient";
import { showAlert } from "../components/Alert";

import { State } from "../store/app";

const VoipIncoming = (): React.JSX.Element => {
  //

  const timestamp = useSelector((state: State) => state.appUser.timestamp);

  const { handleAccept } = useCallInvite();
  const isfocus = useIsFocused();
  const [showLoader, setShowLoader] = useState(false);
  const messages = [
    "Checking network",
    "Establishing connection",
    "Connecting call",
  ];

  const [currentMessage, setCurrentMessage] = useState<string>(messages[0]);

  useEffect(() => {
    if (isfocus) {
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

  const handleCall = async (): Promise<void> => {
    handleAccept();
  };

  return (
    <React.Fragment>
      {showLoader && (
        <LinearGradient
          colors={["#7e66cf", "#9281c2", "#8b63d3"]}
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: "#fff", marginTop: 10 }}>{currentMessage}</Text>
        </LinearGradient>
      )}
    </React.Fragment>
  );
};

export default VoipIncoming;
