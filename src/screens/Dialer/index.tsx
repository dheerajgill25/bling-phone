import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import BackspaceButton from "./BackspaceButton";
import MakeCallButton from "../../components/Call/MakeCallButton";
import Dialpad from "../../components/Dialpad";
import OutgoingRemoteParticipant from "./OutgoingRemoteParticipant";
import useDialer from "./hooks";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import { AppColor } from "../../theme/AppColor";
import Clipboard from "@react-native-clipboard/clipboard";
import { setTimeout } from "../../util/setTimeout";
import Button from "../../components/Button";
import { showAlert } from "../../components/Alert";
import AppText from "../../components/UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { getLimit } from "../../util/customers";
const Dialer: React.FC = () => {
  const { dialpad, makeCall, outgoing, recipientToggle } = useDialer();
  const user = useSelector((state: State) => state.user);
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);
  useEffect(() => {
    getLimit().then((res) => setSubscriptionExpired(res?.subscription_expired));
  }, []);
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
        <View style={styles.pasteButton}>
          <Button onPress={doPaste} size={60}>
            <AppText style={styles.pasteText}>Paste</AppText>
            {/* <Fontisto name="paste" size={20} color={AppColor.primary} /> */}
          </Button>
        </View>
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
    right: 20,
    top: 35,
  },
  pasteText: {
    color: AppColor.textSecondary,
    fontSize: 12,
    textTransform: "uppercase",
    fontFamily: AppFontFamily.JOSEFIN_BOLD,
  },
});

export default Dialer;
