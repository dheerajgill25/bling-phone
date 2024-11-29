import React, { useEffect, useState } from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import BackspaceButton from "./BackspaceButton";
import MakeCallButton from "../../components/Call/MakeCallButton";
import Dialpad from "../../components/Dialpad";
import OutgoingRemoteParticipant from "./OutgoingRemoteParticipant";
import useDialer from "./hooks";
import { useSelector } from "react-redux";
import { defaultStore, State } from "../../store/app";
import { AppColor } from "../../theme/AppColor";
import Clipboard from "@react-native-clipboard/clipboard";
import { setTimeout } from "../../util/setTimeout";
import { showAlert } from "../../components/Alert";
import AppText from "../../components/UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { getLimit } from "../../util/customers";
import { getProfile } from "../../store/profile";
import { useIsFocused } from "@react-navigation/native";
const Dialer: React.FC = () => {
  const PasteIcon = require("../../../assets/icons/clipboard.png");
  const { dialpad, makeCall, outgoing, recipientToggle } = useDialer();
  const user = useSelector((state: State) => state.user);
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);
  const isFocus = useIsFocused();
  useEffect(() => {
    getLimit().then((res) => setSubscriptionExpired(res?.subscription_expired));
    defaultStore.dispatch(getProfile());
  }, [isFocus]);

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

  return (
    <View style={styles.container} testID="dialer">
      <View style={styles.spacer} />
      <View style={styles.remoteParticipant}>
        <OutgoingRemoteParticipant
          outgoingIdentity={outgoing.client.value}
          outgoingNumber={outgoing.number.value}
          recipientType={recipientToggle.type}
          setOutgoingIdentity={outgoing.client.setValue}
          onLongPress={() => Clipboard.setString(outgoing.number.value)}
          onPaste={doPaste}
        />
        <TouchableOpacity style={styles.pasteButton} onPress={doPaste}>
          <Image source={PasteIcon} style={styles.pasteIcon} />
          <AppText style={styles.pasteText}>Paste</AppText>
        </TouchableOpacity>
      </View>
      <Dialpad
        disabled={dialpad.input.isDisabled}
        onPress={dialpad.input.handle}
      />
      <View style={styles.buttons}>
        {/* <ToggleClientInputButton
          disabled={recipientToggle.isDisabled}
          onPress={recipientToggle.handle}
          recipientType={recipientToggle.type}
        /> */}
        <MakeCallButton
          disabled={
            isDisabled || makeCall.isDisabled || !(user && user?.worker)
          }
          onPress={handleDoCall}
        />
        {backspaceButton}
      </View>
      <View style={styles.spacer} />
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
    top: 65,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderColor: "#D0D5DD",
    marginHorizontal: 150,
  },
  pasteIcon: {},
  pasteText: {
    color: "#344054",
    fontSize: 12,
    textTransform: "uppercase",
    fontFamily: AppFontFamily.JOSEFIN_BOLD,
  },
});

export default Dialer;
