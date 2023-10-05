import React from "react";
import { StyleSheet, View } from "react-native";
import Dialpad from "../../components/Dialpad";
import RemoteParticipant from "../../components/Call/RemoteParticipant";
import EndCallButton from "../../components/Call/EndCallButton";
import { type StackScreenProps } from "../types";
import MuteButton from "./MuteButton";
import SelectAudioOutputDeviceButton from "./SelectAudioOutputDeviceButton";
import ShowDialpadButton from "./ShowDialpadButton";
import HideDialpadButton from "./HideDialpadButton";
import useActiveCallScreen from "./hooks";
import { voice } from "../../util/voice";
import useSpeaker from "./useSpeaker";
import { useSelector } from "react-redux";
import { State } from "../../store/app";

export type Props = StackScreenProps<"Call"> & {
  callSid?: string;
};

const ActiveCall: React.FC<Props> = ({
  route: {
    params: { callSid },
  },
}) => {
  const {
    button: { dialpad, hangup, mute, selectAudioOutputDevice },
    callStatus,
    remoteParticipant,
  } = useActiveCallScreen(callSid);
  const { selectedDevice, selectAudioDeviceHandler, setSelectedDevice } = useSpeaker();
  const callReceipt = useSelector((state: State) => state.appUser.callReceipt);
  const handleEndCall = () => {
    hangup.handle();
    setSelectedDevice(false);
  };
  const dialpadView = React.useMemo(
    () => (
      <>
        <Dialpad disabled={dialpad.isDisabled} onPress={dialpad.handle} />
        <View style={styles.buttonBox}>
          <HideDialpadButton onPress={() => dialpad.setIsVisible(false)} />
          <EndCallButton disabled={hangup.isDisabled} onPress={handleEndCall} />
          <View style={styles.buttonSpacer} />
        </View>
      </>
    ),
    [dialpad, hangup]
  );

  const callControlView = React.useMemo(
    () => (
      <>
        <View style={styles.buttonBox}>
          <MuteButton active={mute.isActive} disabled={mute.isDisabled} onPress={mute.handle} />
          <ShowDialpadButton
            disabled={dialpad.isDisabled}
            onPress={() => dialpad.setIsVisible(true)}
          />
          <SelectAudioOutputDeviceButton
            active={selectedDevice}
            onPress={selectAudioDeviceHandler}
          />
        </View>
        <EndCallButton disabled={hangup.isDisabled} onPress={handleEndCall} />
      </>
    ),
    [dialpad, hangup, mute, selectedDevice]
  );
  return (
    <View style={styles.container} testID="active_call">
      <View style={styles.containerSpacer} />
      <View style={styles.remoteParticipant}>
        <RemoteParticipant
          title={remoteParticipant || callReceipt?.phoneNumber}
          subtitle={callStatus}
        />
      </View>
      {dialpad.isVisible ? dialpadView : callControlView}
      <View style={styles.containerSpacer} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    height: "100%",
  },
  containerSpacer: {
    flexGrow: 1,
  },
  remoteParticipant: {
    padding: 16,
  },
  buttonBox: {
    display: "flex",
    flexDirection: "row",
  },
  buttonSpacer: {
    width: 96,
  },
});

export default ActiveCall;
