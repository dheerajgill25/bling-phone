import { useEffect } from "react";
import { useIsFocused } from "@react-navigation/native";
import { useCallInvite } from "./CallInvite/hooks";
const VoipIncoming = () => {
  const { handleAccept } = useCallInvite();
  const isfocus = useIsFocused();
  useEffect(() => {
    if (isfocus) handleCall();
  }, [isfocus]);

  const handleCall = async () => {
    handleAccept();
  };
  return null;
};

export default VoipIncoming;
