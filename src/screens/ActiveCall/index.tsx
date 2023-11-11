import React, { useState, useEffect, useCallback } from "react";
import { StyleSheet, View } from "react-native";
import Dialpad from "../../components/Dialpad";
import RemoteParticipant from "../../components/Call/RemoteParticipant";
import EndCallButton from "../../components/Call/EndCallButton";
import MuteButton from "./MuteButton";
import SelectAudioOutputDeviceButton from "./SelectAudioOutputDeviceButton";
import ShowDialpadButton from "./ShowDialpadButton";
import HideDialpadButton from "./HideDialpadButton";
import useActiveCallScreen from "./hooks";
import { callMap, voice } from "../../util/voice";
import { useSelector } from "react-redux";
import { State, appDispatch } from "../../store/app";
import { StackScreenProps } from "../types";
import { Voice } from "@twilio/voice-react-native-sdk";
import HoldButton from "./HoldButton";
import { auth } from "../../util/auth";
import { getCallInfo } from "../../store/voice/call";
import { setConfId } from "../../store/voice/call/activeCall";
import { getQuery } from "../../util/query";
import { setCallHold } from "../../store/appUser";

export type Props = StackScreenProps<"Call"> & {
  callSid?: string;
};

const ActiveCall: React.FC<Props> = ({
  route: {
    params: { callSid },
  },
}) => {
  const {
    button: { dialpad, hangup },
    callStatus,
    remoteParticipant,
    activeCall,
  } = useActiveCallScreen(callSid);

  const callReceipt = useSelector((state: State) => state.appUser.callReceipt);
  const isHold = useSelector((state: State) => state.appUser.isHold);
  const currentCall = useSelector(
    (state: State) => state.voice.call.activeCall
  );
  const profile = useSelector((state: State) => state.profile);
  const [isMuted, setIsMuted] = useState(false);
  const handleEndCall = () => {
    hangup.handle();
    appDispatch(setConfId(""));
    appDispatch(setCallHold(false));
  };
  const handleMute = async () => {
    const call = callMap.get(String(activeCall?.id));
    const _isMute = await call?.mute(!isMuted);
    setIsMuted(Boolean(_isMute));
  };

  const handleHold = async () => {
    const call = callMap.get(String(activeCall?.id));
    if (call) {
      const callInfo = getCallInfo(call);
      if (!isHold) {
        auth.doHoldCall(
          getQuery({
            customer: profile?.phone,
            clientId: profile?.clientId,
            confId: currentCall?.confId,
            callSid: callInfo?.sid,
          })
        );
      } else {
        auth.doUnhold(
          getQuery({
            customer: profile?.phone,
            clientId: profile?.clientId,
            confId: currentCall?.confId,
          })
        );
      }
    }
  };

  return (
    <View style={styles.container} testID="active_call">
      <View style={styles.containerSpacer} />
      <View style={styles.remoteParticipant}>
        <RemoteParticipant
          title={remoteParticipant || callReceipt?.phoneNumber}
          subtitle={callStatus}
        />
      </View>
      {dialpad.isVisible ? (
        <DialpadView
          //@ts-ignore
          dialpad={dialpad}
          hangup={hangup}
          handleEndCall={handleEndCall}
        />
      ) : (
        <CallControlView
          isMuted={isMuted}
          handleMute={handleMute}
          dialpad={dialpad}
          hangup={hangup}
          handleHold={handleHold}
          isHold={isHold}
        />
      )}
      <View style={styles.containerSpacer} />
    </View>
  );
};

const DialpadView = ({
  dialpad,
  hangup,
  handleEndCall,
}: {
  dialpad: {
    isDisabled: boolean;
    setIsVisible: (isVisible: boolean) => void;
    handle: () => void;
  };
  hangup: { isDisabled: boolean; handle: () => void };
  handleEndCall: () => void;
}) => (
  <>
    <Dialpad disabled={dialpad.isDisabled} onPress={dialpad.handle} />
    <View style={styles.buttonBox}>
      <HideDialpadButton onPress={() => dialpad.setIsVisible(false)} />
      <EndCallButton disabled={hangup.isDisabled} onPress={handleEndCall} />
      <View style={styles.buttonSpacer} />
    </View>
  </>
);

const CallControlView = ({
  isMuted,
  handleMute,
  dialpad,
  hangup,
  handleHold,
  isHold,
}: {
  isMuted: boolean;
  isHold: boolean;
  handleMute: () => void;
  dialpad: { isDisabled: boolean; setIsVisible: (isVisible: boolean) => void };
  hangup: { isDisabled: boolean; handle: () => void };
  handleHold: () => void;
}) => {
  return (
    <>
      <View style={styles.buttonBox}>
        <MuteButton active={isMuted} onPress={handleMute} />
        <ShowDialpadButton
          disabled={dialpad.isDisabled}
          onPress={() => dialpad.setIsVisible(true)}
        />
        <SelectAudioOutputDeviceButton />
        <HoldButton active={isHold} onPress={handleHold} />
      </View>
      <EndCallButton disabled={hangup.isDisabled} onPress={hangup.handle} />
    </>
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
    flexWrap: "wrap",
    alignItems: "center",
  },
  buttonSpacer: {
    width: 96,
  },
});

export default ActiveCall;
