import React, { useEffect, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
import { useCallInvite } from "./CallInvite/hooks";
import moment from "moment";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, Text, ActivityIndicator } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { showAlert } from "../components/Alert";
import RNCallKeep from "react-native-callkeep";
import useUUID from "../hooks/useUUID";

const VoipIncoming = () => {
  const { uuid } = useUUID();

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
      const initiateCall = async () => {
        const duration = await getTimestamp();
        if (duration < 60) {
          setShowLoader(true);
          if (uuid) {
            const isActive = await RNCallKeep.isCallActive(uuid);
            console.log("====================================");
            console.log(isActive);
            console.log("====================================");
          }
          const timer = setTimeout(() => {
            setShowLoader(false);
            handleCall();
          }, 5000);

          return () => clearTimeout(timer);
        } else {
          showAlert({ message: "Call Ended" });
        }
      };

      initiateCall();
    }
  }, [isfocus]);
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
    )
  );
};

export default VoipIncoming;
