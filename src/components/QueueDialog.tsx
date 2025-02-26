import { View, StyleSheet, Image, Dimensions } from "react-native";
import React from "react";
import { Dialog } from "react-native-paper";
import { useSelector } from "react-redux";

// components
import AppText from "./UI/AppText";
import MakeCallButton from "../components/Call/MakeCallButton";
import EndCallButton from "../components/Call/EndCallButton";
import { State } from "../store/app";
import { useCallInvite } from "../screens/CallInvite/hooks";
import RemoteParticipant from "./Call/RemoteParticipant";

const TwilioLogo = require("../../assets/icons/bling_logo.png");

const QueueDialog = (): React.JSX.Element => {
  //

  const queueDialog = useSelector((state: State) => state.appUser.queueDialog);
  const { callInviteEntity, handleAccept, handleReject } = useCallInvite();

  return (
    <React.Fragment>
      {callInviteEntity && (
        <Dialog style={styles.modal} visible={queueDialog}>
          <View>
            <Image
              style={styles.logo}
              source={TwilioLogo}
              resizeMode="contain"
            />
            <RemoteParticipant
              title={"+" + callInviteEntity?.info?.from}
              subtitle="Incoming Call"
            />
            <AppText style={styles.text}>
              Do you want Accept? if you Accept active call will be disconnect
            </AppText>
            <View style={styles.buttonContainer}>
              <MakeCallButton onPress={handleAccept} />
              <EndCallButton onPress={handleReject} />
            </View>
          </View>
        </Dialog>
      )}
    </React.Fragment>
  );
};

const styles = StyleSheet.create({
  modal: {
    overflow: "hidden",
    height: Dimensions.get("window").height / 2.2,
    backgroundColor: "#fff",
  },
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
    alignSelf: "center",
  },
  text: {
    textAlign: "center",
    color: "black",
    fontSize: 12,
    marginHorizontal: 20,
    marginVertical: 20,
  },
});
export default QueueDialog;
