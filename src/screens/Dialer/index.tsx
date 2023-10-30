import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import BackspaceButton from "./BackspaceButton";
import MakeCallButton from "../../components/Call/MakeCallButton";
import Dialpad from "../../components/Dialpad";
import OutgoingRemoteParticipant from "./OutgoingRemoteParticipant";
import useDialer from "./hooks";
import { useSelector } from "react-redux";
import { State, appDispatch } from "../../store/app";
import { showToast } from "../../store/toast";
import { AppColor } from "../../theme/AppColor";
import Clipboard from "@react-native-clipboard/clipboard";
import { setTimeout } from "../../util/setTimeout";
const Dialer: React.FC = () => {
  const { dialpad, makeCall, outgoing, recipientToggle } = useDialer();
  const user = useSelector((state: State) => state.user);
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const backspaceButton = React.useMemo(
    () =>
      dialpad.backspace.isDisabled ? (
        <View style={styles.emptyButton} />
      ) : (
        <BackspaceButton
          onLongPress={() => outgoing.number.setValue("")}
          onPress={dialpad.backspace.handle}
        />
      ),
    [dialpad.backspace.isDisabled, dialpad.backspace.handle]
  );
  const handleDoCall = () => {
    if (user && user?.worker) {
      setIsDisabled(true);
      makeCall.handle();
      setTimeout(() => setIsDisabled(false), 1000);
    } else {
      appDispatch(
        showToast({
          visible: true,
          message:
            "Setup one time Bling phone number on our web portal. Then come back and start using the app",
        })
      );
    }
  };
  const doPaste = async () => {
    const text = await Clipboard.getString();
    outgoing.number.setValue(text);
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
          disabled={isDisabled || makeCall.isDisabled}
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
  },
  buttons: {
    display: "flex",
    flexDirection: "row",
    paddingLeft: 100,
  },
  emptyButton: {
    width: 96,
  },
});

export default Dialer;
