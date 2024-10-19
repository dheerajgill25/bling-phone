import { useEffect } from "react";
import { useIsFocused, useRoute } from "@react-navigation/native";
import { useCallInvite } from "./CallInvite/hooks";
import RNCallKeep from "react-native-callkeep";
const VoipIncoming = () => {
  const { params }: any = useRoute();
  const { handleAccept, handleReject } = useCallInvite();
  const isfocus = useIsFocused();
  useEffect(() => {
    if (isfocus) handleCall();
  }, [isfocus]);

  const handleCall = async () => {
    if (params && params?.type == "accept") {
      handleAccept();
    } else {
      handleReject();
      RNCallKeep.endCall(params?.uuid);
    }
  };
  return null;
};

export default VoipIncoming;
