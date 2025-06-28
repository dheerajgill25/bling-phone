import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Platform,
} from "react-native";
import BackspaceButton from "./BackspaceButton";
import MakeCallButton from "../../components/Call/MakeCallButton";
import Dialpad from "../../components/Dialpad";
import OutgoingRemoteParticipant from "./OutgoingRemoteParticipant";
import useDialer from "./hooks";
import { useDispatch, useSelector } from "react-redux";
import { appDispatch, defaultStore, State } from "../../store/app";
import { AppColor } from "../../theme/AppColor";
import Clipboard from "@react-native-clipboard/clipboard";
import { setTimeout } from "../../util/setTimeout";
import AppText from "../../components/UI/AppText";
import { getLimit } from "../../util/customers";
import { getProfile } from "../../store/profile";
import { useIsFocused } from "@react-navigation/native";
import { auth } from "../../util/auth";
import { appendDialerDataToUser, setFirstTimeLoad } from "../../store/appUser";
import WelcomeModal from "../../components/WelcomeModal"; // Import the WelcomeModal
import { showAlert } from "../../components/Alert";
import VoipPushNotification from "react-native-voip-push-notification";
import AsyncStorage from "@react-native-async-storage/async-storage";
import SocketService from "../../service/socketService";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { setFeaturesError, setFeaturesSuccess } from "../../store/featuresSlice";
import { defaultUrl } from "../../util/fetch";
import UserRepo from "../../service/UserRepo";

const Dialer: React.FC = () => {
  const PasteIcon = require("../../../assets/icons/clipboard.png");
  const { dialpad, makeCall, outgoing, recipientToggle } = useDialer();
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData)
  const originalUserData = useSelector((state: State) => state.appUser.originalUserData)
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);
  const isFocus = useIsFocused();
  const firstTimeLoad = useSelector(
    (state: State) => state.appUser.firstTimeLoad
  ); 
  
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false); // Manage modal visibility

  useEffect(() => {
    if (firstTimeLoad) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setShowWelcomeModal(true); // Show Welcome Modal instead of alert
      }, 2000); // Show loader for 2 seconds
    }
    getLimit().then((res) => setSubscriptionExpired(res?.subscription_expired));
    defaultStore.dispatch(getProfile());
    if (Platform.OS == "ios") {
      auth.saveIosToken();
    } else {
      auth.verifyPlayerId();
    }
  }, [isFocus, firstTimeLoad]); 
  useEffect(()=>{
    // console.log("user?.userId, userData?.clientId, userData?.phoneNumber",user?.userId, userData.clientId, userData.phoneNumber) 
    UserRepo.fetchUserData(); 
    console.log("user?.userId, userData?.clientId, userData?.phoneNumber",user?.userId, originalUserData?.clientId , originalUserData?.phoneNumber)
    SocketService.connect(user?.userId, userData?.clientId, userData?.phoneNumber || "") 
},[userData?.clientId])

// Modified to handle dialer API call and append to userData
useEffect(() => {
  const loadFeatures = async () => {
    if (!userData?.clientId) return 
    try {
      const res = await fetch(`${defaultUrl}/platform/extend/client?clientId=${userData.clientId}`)
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      const json = await res.json()

      dispatch(appendDialerDataToUser(json))
      dispatch(setFeaturesSuccess(json))

      console.log("📞 Dialer features loaded and appended to userData.client:", json)
    } catch (err: any) {
      dispatch(setFeaturesError(err.message || "Fetch failed"))
      console.error("❌ Error loading dialer features:", err)
    }
  }

  loadFeatures()
}, [userData?.clientId, dispatch]);
 
  const handleRestartApp = () => {
    // VoipPushNotification.registerVoipToken();

    // VoipPushNotification.addEventListener("register", async (token) => {
    //   if (token) {
    //     await AsyncStorage.getItem("iosToken");
    //   }
    // });
    appDispatch(setFirstTimeLoad(false));
    if (Platform.OS == "ios") {
      auth.saveIosToken();
    }
    setShowWelcomeModal(false); // Hide Welcome Modal
  };
 
  const handleDoCall = () => {
    if (!subscriptionExpired) {
      if (user && user?.worker) {
        setIsDisabled(true);
        makeCall.handle();
        setTimeout(() => setIsDisabled(false), 1000);
      }
    } else {
      showAlert({
        message:
          "Your subscription has ended, please login to your account from Bling’s browser application and upgrade to Bling Gold.",
      });
    }
  };

  const doPaste = async () => {
    const text = await Clipboard.getString();
    const containsAlphabets = /[a-zA-Z]/.test(text);

    if (containsAlphabets) {
      showAlert({ message: "Invalid input. Please enter a valid number." });
    } else {
      const cleanedText = text.replace(/\s/g, "").replace(/[()\-]/g, "");
      outgoing.number.setValue(cleanedText);
    }
  };   
const backspaceButton = React.useMemo(
  () =>
    dialpad.backspace.isDisabled ? (
      <View style={styles.emptyButton} />
    ) : (
      <BackspaceButton
        onLongPress={() => outgoing.number.setValue("")}
        onPress={dialpad.backspace.handle}
        disabled={false}
      />
    ),
  [dialpad.backspace.isDisabled, dialpad.backspace.handle]
); 
  return (
    <View style={styles.container} testID="dialer">
      {loading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={AppColor.primary} />
          <AppText style={styles.loaderText}>
            We are setting up your profile...
          </AppText>
        </View>
      )}
      {!loading && (
        <>
          <View style={styles.spacer} />
          <View style={styles.remoteParticipant}>
            {/* {userData?.client?.isAiCustomerSupportEnabled && outgoing.number.value=== "" && (
              <TouchableOpacity style={styles.asistentBox} >
                <AppText style={styles.asistentText}>Voice Assistance is turned on, If you are not receiving incoming calls, then please check the settings for voice AI.</AppText>
              </TouchableOpacity>
        )}    */}
            <OutgoingRemoteParticipant
              outgoingIdentity={outgoing.client.value?.replace("+1", "")}
              outgoingNumber={outgoing.number.value}
              recipientType={recipientToggle.type}
              setOutgoingIdentity={outgoing.client.setValue}
              onLongPress={() => Clipboard.setString(outgoing.number.value)}
              onPaste={doPaste}
            />
            {!outgoing.number.value && (
              <TouchableOpacity style={styles.pasteButton} onPress={doPaste}>
                <AppText style={styles.pasteText}>Paste</AppText>
              </TouchableOpacity>
            )}
          </View>
          <Dialpad
            disabled={dialpad.input.isDisabled}
            onPress={dialpad.input.handle}
          />
          <View style={styles.buttons}>
            <MakeCallButton
              disabled={
                isDisabled || makeCall.isDisabled || !(user && user?.worker)
              }
              onPress={handleDoCall}
            />
            {backspaceButton}
          </View>
          <View style={styles.spacer} />
        </>
      )}

      <WelcomeModal visible={showWelcomeModal} hideModal={handleRestartApp} />
    </View>
  );
  
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    display: "flex",
    flexDirection: "column",
    height: "100%",
    backgroundColor: AppColor.white,
  },
  spacer: {
    flexGrow: 1,
  },
  remoteParticipant: {
    alignSelf: "stretch",
    padding: 16,
    position: "relative",
  },
  buttons: {
    display: "flex",
    flexDirection: "row",
    paddingLeft: 100,
  },
  emptyButton: {
    width: 96,
  },
  pasteButton: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderColor: "#D0D5DD",
    marginHorizontal: 100,
  },
  pasteText: {
    color: "#714AF6",
    fontSize: 18,
  },
  loaderContainer: {
    position: "absolute",
    top: "50%",
    left: "40%",
    transform: [{ translateX: -100 }, { translateY: -50 }],
    justifyContent: "center",
    alignItems: "center",
  },
  loaderText: {
    marginTop: 10,
    fontSize: 16,
    color: AppColor.primary,
  },
  asistentBox:{
    textAlign:"center"
  },
  asistentText:{ 
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 16,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    textAlign:"center"
  },
  restartButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: AppColor.primary,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: AppColor.primary,
  },
  restartButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
});
export default Dialer;
