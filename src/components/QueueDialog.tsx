import { View, Text, StyleSheet, Image } from "react-native";
import React from "react";
import { Dialog } from "react-native-paper";
import { useSelector } from "react-redux";
import { State, appDispatch } from "../store/app";
import { useCallInvite } from "../screens/CallInvite/hooks";
import RemoteParticipant from "./Call/RemoteParticipant";
import MakeCallButton from "../components/Call/MakeCallButton";
import EndCallButton from "../components/Call/EndCallButton";
import { setQueueDialog } from "../store/appUser";
const TwilioLogo = require("../../assets/icons/bling_logo.png");
const QueueDialog = () => {
  const queueDialog = useSelector((state: State) => state.appUser.queueDialog);
  const { callInviteEntity, handleAccept, handleReject } = useCallInvite();
  if (!callInviteEntity) {
    appDispatch(setQueueDialog(false));
  }
  console.log("queueDialog", queueDialog);

  return (
    <Dialog visible={queueDialog}>
      <View style={{ maxHeight: 300 }}>
        <View style={styles.container} testID="call_invite">
          <Image style={styles.logo} source={TwilioLogo} resizeMode="contain" />
          <RemoteParticipant
            title={"+" + callInviteEntity?.info?.from}
            subtitle="Incoming Call"
          />
          <View />
          <View style={styles.buttonContainer}>
            <MakeCallButton onPress={handleAccept} />
            <EndCallButton onPress={handleReject} />
          </View>
        </View>
      </View>
    </Dialog>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-around",
    alignSelf: "stretch",
  },
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    height: "100%",
    justifyContent: "space-around",
  },
  logo: {
    maxWidth: "40%",
  },
});
export default QueueDialog;
