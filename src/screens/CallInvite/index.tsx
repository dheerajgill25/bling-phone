import React from "react";
import { Image, StyleSheet, View } from "react-native";
import RemoteParticipant from "../../components/Call/RemoteParticipant";
import MakeCallButton from "../../components/Call/MakeCallButton";
import EndCallButton from "../../components/Call/EndCallButton";
import { useCallInvite } from "./hooks";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import { navigationRef } from "../../util/navigation";

const TwilioLogo = require("../../../assets/icons/bling_logo.png");

const CallInvite: React.FC = () => {
  const { callInviteEntity, handleAccept, handleReject } = useCallInvite();
  const { incomingCount, hasAccept } = useSelector(
    (state: State) => state.appUser
  );
  if (callInviteEntity && incomingCount > 1 && !hasAccept) {
    navigationRef.current?.navigate("Multiple Incoming Call");
    return;
  }
  if (!callInviteEntity) {
    return null;
  }

  return (
    <View style={styles.container} testID="call_invite">
      <Image style={styles.logo} source={TwilioLogo} resizeMode="contain" />
      <RemoteParticipant
        title={"+" + callInviteEntity?.info?.from}
        subtitle="Incoming Call"
      />
      <View />
      <View style={styles.buttonContainer}>
        <MakeCallButton onPress={handleAccept} disabled={undefined} />
        <EndCallButton onPress={handleReject} disabled={undefined} />
      </View>
    </View>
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

export default CallInvite;
