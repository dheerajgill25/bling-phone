import { useEffect, useState, useCallback } from "react";
import { Platform } from "react-native";
import messaging from "@react-native-firebase/messaging";
import RNCallKeep from "react-native-callkeep";

import { auth } from "../util/auth";
import { generateUUID } from "../util/behavior";

interface CallDetails {
  callerId: string;
  callerName: string;
  uuid: string;
}

export const useRnCallKeep = () => {
  const [currentCall, setCurrentCall] = useState<CallDetails | null>(null);

  const handleIncomingCall = (callDetails: CallDetails) => {
    const { callerId, callerName, uuid } = callDetails;
    console.log("callerId, callerName, uuid", callerId, callerName, uuid);
    RNCallKeep.displayIncomingCall(uuid, callerName, callerId, "number", true);
    setCurrentCall(callDetails);
  };
  const endCurrentCall = useCallback(() => {
    if (currentCall) {
      RNCallKeep.endCall(currentCall.uuid);
      setCurrentCall(null);
    }
  }, [currentCall]);
  useEffect(() => {
    if (Platform.OS !== "android") return;
    console.log("CallKeep hook initialized for Android");
    auth.verifyPlayerId();

    const setupRnCallKeep = () => {
      try {
        const callKeepOptions = {
          android: {
            alertTitle: "Permissions required",
            alertDescription:
              "This application needs to access your phone accounts",
            cancelButton: "Cancel",
            okButton: "OK",
          },
        };
        RNCallKeep.setAvailable(true);
        RNCallKeep.registerPhoneAccount(callKeepOptions as any);
        RNCallKeep.registerAndroidEvents();

        RNCallKeep.setup(callKeepOptions as any).then((v) => {});
        RNCallKeep.setAvailable(true);
      } catch (error) {
        console.log("erorr", error);
      }
    };
    setupRnCallKeep();
  }, []);
  const handleNotification = (remoteMessage: any) => {
    const body = remoteMessage?.notification?.body;
    console.log("par=", remoteMessage);
    let parsedBody: any = null;
    try {
      parsedBody = body ? JSON.parse(body) : null;
    } catch (error) {
      console.error("Failed to parse notification body:", error);
    }
    const uuid = generateUUID();
    if (parsedBody && parsedBody?.payload?.type === "incoming") {
      const callDetails: CallDetails = {
        callerId: parsedBody?.payload?.customerNumber || "Unknown Caller",
        callerName: parsedBody?.payload?.customerNumber || "Unknown Name",
        uuid: uuid,
      };
      handleIncomingCall(callDetails);
    }
  };

  useEffect(() => {
    const unsubscribeForeground = messaging().onMessage(handleNotification);

    const unsubscribeBackground =
      messaging().onNotificationOpenedApp(handleNotification);

    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log("hrvkscs", remoteMessage);
          handleNotification(remoteMessage);
        }
      });

    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
    };
  }, []);

  useEffect(() => {
    const onAnswerCall = ({ callUUID }: { callUUID: string }) => {
      //
    };

    const onEndCall = ({ callUUID }: { callUUID: string }) => {
      setCurrentCall(null);
    };

    RNCallKeep.addEventListener("didDisplayIncomingCall", (e) => {
      //
    });
    RNCallKeep.addEventListener("answerCall", onAnswerCall);
    RNCallKeep.addEventListener("endCall", onEndCall);

    return () => {
      RNCallKeep.removeEventListener("answerCall");
      RNCallKeep.removeEventListener("endCall");
      RNCallKeep.removeEventListener("didDisplayIncomingCall");
    };
  }, []);

  return {
    handleIncomingCall,
    endCurrentCall,
    currentCall,
  };
};
