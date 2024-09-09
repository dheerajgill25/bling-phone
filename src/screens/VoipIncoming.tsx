import { View, Text } from "react-native";
import React, { useEffect } from "react";
import { useCallInvite } from "./CallInvite/hooks";
import { useIsFocused } from "@react-navigation/native";

const VoipIncoming = () => {
  const { handleAccept } = useCallInvite();
  const isfocus = useIsFocused();
  useEffect(() => {
    handleAccept();
  }, [isfocus]);
  return null;
};

export default VoipIncoming;
