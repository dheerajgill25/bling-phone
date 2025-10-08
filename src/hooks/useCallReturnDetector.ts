import { useEffect, useState } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const useCallReturnDetector = () => {
  const [showCallLogInterface, setShowCallLogInterface] = useState(false);
  const [lastDialedContact, setLastDialedContact] = useState(null);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (nextAppState === "active") {
          // Check if user was on a call
          const callInProgress = await AsyncStorage.getItem("call_in_progress");
          const lastContact = await AsyncStorage.getItem("last_dialed_contact");

          if (callInProgress === "true" && lastContact) {
            setLastDialedContact(JSON.parse(lastContact));
            setShowCallLogInterface(true);

            // Clear the flag
            await AsyncStorage.removeItem("call_in_progress");
          }
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  return { showCallLogInterface, lastDialedContact, setShowCallLogInterface };
};
