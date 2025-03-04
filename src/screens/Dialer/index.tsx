import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Platform,
} from "react-native";
import Clipboard from "@react-native-clipboard/clipboard";
import { useIsFocused } from "@react-navigation/native";
import RNRestart from "react-native-restart";
import { useSelector } from "react-redux";

// Components
import { AppText } from "../../components";
import BackspaceButton from "./BackspaceButton";
import MakeCallButton from "../../components/Call/MakeCallButton";
import Dialpad from "../../components/Dialpad";
import OutgoingRemoteParticipant from "./OutgoingRemoteParticipant";

// Hooks & Store
import useDialer from "./hooks";
import { appDispatch, defaultStore, State } from "../../store/app";
import { setTimeout } from "../../util/setTimeout";
import { showAlert } from "../../components/Alert";
import { getLimit } from "../../util/customers";
import { getProfile } from "../../store/profile";
import { auth } from "../../util/auth";
import { setFirstTimeLoad } from "../../store/appUser";

// Constants
import { AppColor } from "../../theme/AppColor";

const Dialer: React.FC = () => {
  const { dialpad, makeCall, outgoing, recipientToggle } = useDialer();
  const user = useSelector((state: State) => state.user);
  const firstTimeLoad = useSelector(
    (state: State) => state.appUser.firstTimeLoad
  );
  const isFocused = useIsFocused();

  const [loading, setLoading] = useState(firstTimeLoad);
  const [isDisabled, setIsDisabled] = useState(false);
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);

  useEffect(() => {
    if (firstTimeLoad) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        showAlert({
          message:
            "Your profile is being set up. Please restart the app to continue without interruption.",
          buttons: [{ title: "Okay", onPress: handleRestartApp }],
        });
      }, 2000);
    }

    getLimit().then((res) => setSubscriptionExpired(res?.subscription_expired));
    defaultStore.dispatch(getProfile());

    Platform.OS === "ios" ? auth.saveIosToken() : auth.verifyPlayerId();
  }, [firstTimeLoad]);

  const handleRestartApp = useCallback(() => {
    appDispatch(setFirstTimeLoad(false));
    RNRestart.restart();
  }, []);

  const handleDoCall = useCallback(() => {
    if (subscriptionExpired) {
      return showAlert({
        message:
          "Your subscription has ended. Please log in to your account from Bling’s browser application and upgrade to Bling Gold.",
      });
    }

    if (user?.worker) {
      setIsDisabled(true);
      makeCall.handle();
      setTimeout(() => setIsDisabled(false), 1000);
    }
  }, [subscriptionExpired, user, makeCall]);

  const doPaste = useCallback(async () => {
    const text = await Clipboard.getString();
    const cleanedText = text.replace(/\D/g, ""); // Remove non-numeric characters

    if (!cleanedText) {
      showAlert({ message: "Invalid input. Please enter a valid number." });
    } else {
      outgoing.number.setValue(cleanedText);
    }
  }, [outgoing]);

  const backspaceButton = useMemo(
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
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={AppColor.primary} />
          <AppText style={styles.loaderText}>
            We are setting up your profile...
          </AppText>
        </View>
      ) : (
        <>
          <View style={styles.spacer} />
          <View style={styles.remoteParticipant}>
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
                isDisabled || makeCall.isDisabled || !(user && user.worker)
              }
              onPress={handleDoCall}
            />
            {backspaceButton}
          </View>
          <View style={styles.spacer} />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flex: 1,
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
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loaderText: {
    marginTop: 10,
    fontSize: 16,
    color: AppColor.primary,
  },
});

export default Dialer;
