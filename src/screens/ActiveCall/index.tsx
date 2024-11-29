import React, { useEffect, useState } from "react";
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
import { useDispatch, useSelector } from "react-redux";
import { State, appDispatch } from "../../store/app";
import { StackScreenProps } from "../types";
import HoldButton from "./HoldButton";
import { auth } from "../../util/auth";
import { getCallInfo } from "../../store/voice/call";
import {
  sendDigitsActiveCall,
  setConfId,
} from "../../store/voice/call/activeCall";
import { getQuery } from "../../util/query";
import {
  resetDigits,
  setCallDisConnect,
  setCallHold,
  setCallReceipt,
  setDigits,
  setHasAccept,
  setRemoveMultipleCallInvity,
} from "../../store/appUser";
import { AudioDevice } from "@twilio/voice-react-native-sdk";
import AppText from "../../components/UI/AppText";
import RNCallKeep from "react-native-callkeep";
import { navigationRef } from "../../util/navigation";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";
import DeviceInfo from "react-native-device-info";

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
  const dispatch = useDispatch();
  const callReceipt = useSelector((state: State) => state.appUser.callReceipt);
  const callInvites = useSelector((state: State) => state.appUser.callInvites);
  const incomingCount = useSelector(
    (state: State) => state.appUser.incomingCount
  );
  const hasAccept = useSelector((state: State) => state.appUser.hasAccept);
  const uuid = useSelector((state: State) => state.appUser.uuid);
  const isHold = useSelector((state: State) => state.appUser.isHold);
  const [selectedDevice, setSelectedDevice] = useState<boolean>(false);
  const [audioDeviceIdx, setAudioDeviceIdx] = useState<number>(1);
  const currentCall = useSelector(
    (state: State) => state.voice.call.activeCall
  );
  const digits = useSelector((state: State) => state.appUser.digits);
  const callDisconnect = useSelector(
    (state: State) => state.appUser.callDisconnect
  );
  const profile = useSelector((state: State) => state.profile);
  const [isMuted, setIsMuted] = useState(false);
  const isFocused = useIsFocused();
  useEffect(() => {
    setSelectedDevice(false);
    dispatch(resetDigits());
    dispatch(sendDigitsActiveCall({ id: "", digits: "" }));
  }, [isFocused]);

  useEffect(() => {
    if (
      hasAccept &&
      incomingCount == 1 &&
      !callInvites?.some((element) => element?.type?.toLowerCase() == "queue")
    ) {
      appDispatch(setRemoveMultipleCallInvity(callReceipt?.phoneNumber));
    }
  }, [incomingCount, hasAccept]);
  const handleEndCall = async () => {
    const { audioDevices, selectedDevice: _selectedDevice } =
      await voice.getAudioDevices();
    const idx = 0;
    const dev = audioDevices[idx % audioDevices.length];
    const { type = AudioDevice.Type.Earpiece } = dev;
    setSelectedDevice(
      type?.toLowerCase() === AudioDevice.Type.Earpiece?.toLowerCase()
    );
    await dev.select();
    setAudioDeviceIdx(0);
    hangup.handle();
    dispatch(setConfId(""));
    dispatch(setCallHold(false));
    dispatch(resetDigits());
    //@ts-ignore
    dispatch(sendDigitsActiveCall({ id: "", digits: "" }));
    dispatch(setCallReceipt({ phoneNumber: "", name: "" }));
    setIsMuted(false);
    dialpad.handle(String(activeCall?.id));
    dialpad.setIsVisible(false);
    dispatch(setCallDisConnect(false));
    dispatch(setHasAccept(false));
  };
  // useEffect(() => {
  //   if (callDisconnect) {
  //     handleEndCall();
  //   }
  // }, [callDisconnect]);
  useEffect(() => {
    if (callStatus === "disconnected") {
      navigationRef.navigate("App");
    }
  }, [callStatus]);

  const handleMute = async () => {
    const call = callMap.get(String(activeCall?.id));
    const _isMute = await call?.mute(!isMuted);
    setIsMuted(Boolean(_isMute));
  };
  const handleHold = async () => {
    const call = callMap.get(String(activeCall?.id));
    const _payload = await AsyncStorage.getItem("payload");
    const payload = JSON.parse(_payload || "{}");
    if (call) {
      const callInfo = getCallInfo(call);
      console.log("call=====", call);
      console.log("callInfo=====", callInfo);
      if (!isHold) {
        auth.doHoldCall(
          getQuery({
            customer: profile?.data?.phone,
            clientId: profile?.data?.clientId,
            confId: payload?.confId || currentCall?.confId,
            callSid: callInfo?.sid,
          })
        );
      } else {
        auth.doUnhold(
          getQuery({
            customer: profile?.data?.phone,
            clientId: profile?.data?.clientId,
            confId: payload?.confId || currentCall?.confId,
          })
        );
      }
    }
  };
  async function fetchAudioDevices() {
    try {
      const { audioDevices, selectedDevice: _selectedDevice } =
        await voice.getAudioDevices();
      if (audioDevices.length === 0) {
        console.error("No available audio devices.");
        return;
      }
      const idx = audioDeviceIdx + 1;
      const dev = audioDevices[idx % audioDevices.length];
      const { type } = dev;
      setSelectedDevice(
        type?.toLowerCase() === AudioDevice.Type.Speaker?.toLocaleLowerCase()
      );
      setAudioDeviceIdx(idx);
      await dev.select();
    } catch (error) {
      console.error("Error selecting audio device:", error);
    }
  }
  console.log("digits", digits);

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
        <React.Fragment>
          <AppText style={styles.digits}>{digits}</AppText>
          <DialpadView
            //@ts-ignore
            dialpad={dialpad}
            hangup={hangup}
            handleEndCall={handleEndCall}
          />
        </React.Fragment>
      ) : (
        <CallControlView
          isMuted={isMuted}
          handleMute={handleMute}
          dialpad={dialpad}
          hangup={hangup}
          handleHold={handleHold}
          isHold={isHold}
          selectedDevice={selectedDevice}
          fetchAudioDevices={fetchAudioDevices}
          handleEndCall={handleEndCall}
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
      <HideDialpadButton
        onPress={() => dialpad.setIsVisible(false)}
        disabled={undefined}
      />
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
  selectedDevice,
  fetchAudioDevices,
  handleEndCall,
}: {
  isMuted: boolean;
  isHold: boolean;
  handleMute: () => void;
  dialpad: { isDisabled: boolean; setIsVisible: (isVisible: boolean) => void };
  hangup: { isDisabled: boolean; handle: () => void };
  handleHold: () => void;
  selectedDevice: any;
  fetchAudioDevices: () => void;
  handleEndCall: () => void;
}) => {
  return (
    <>
      <View style={styles.buttonBox}>
        <MuteButton
          active={isMuted}
          onPress={handleMute}
          disabled={undefined}
        />
        <ShowDialpadButton
          disabled={dialpad.isDisabled}
          onPress={() => dialpad.setIsVisible(true)}
        />
        <SelectAudioOutputDeviceButton
          selectedDevice={selectedDevice}
          fetchAudioDevices={fetchAudioDevices}
        />
        <HoldButton active={isHold} onPress={handleHold} />
      </View>
      <EndCallButton disabled={hangup.isDisabled} onPress={handleEndCall} />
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
  digits: {
    fontSize: 14,
    textAlign: "center",
    marginVertical: 10,
    color: "black",
  },
});

export default ActiveCall;
