import React, { useEffect, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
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
  setHasAccept,
  setMuteCall,
  setRemoveMultipleCallInvity,
} from "../../store/appUser";
import { AudioDevice } from "@twilio/voice-react-native-sdk";
import AppText from "../../components/UI/AppText";
import { navigationRef } from "../../util/navigation";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";
import TransferButton from "./TransferButton";
import EndCallModal from "../Transfer-Call/components/EndCallModal";
import { setCallSid, setOwnNumberPushed } from "../../store/transfer";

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
  const transferCallInfo = useSelector(
    (state: State) => state.transferListSlice.transferCallInfo
  );
  const incomingCount = useSelector(
    (state: State) => state.appUser.incomingCount
  );
  const hasAccept = useSelector((state: State) => state.appUser.hasAccept);
  const isHold = useSelector((state: State) => state.appUser.isHold);
  const [selectedDevice, setSelectedDevice] = useState<boolean>(false);
  const [audioDeviceIdx, setAudioDeviceIdx] = useState<number>(1);
  const [openEndTransferModal, setOpenEndTransferModal] =
    useState<boolean>(false);
  const currentCall = useSelector(
    (state: State) => state.voice.call.activeCall
  );
  const digits = useSelector((state: State) => state.appUser.digits);
  const userData = useSelector((state: State) => state.appUser.userData);
  const phoneNumber = useSelector((state: State) => state.callHistory.phoneNumber);
  const user = useSelector((state: State) => state.user);
  useEffect(() => {
    if (activeCall?.id) {
      const call = callMap.get(String(activeCall?.id));
      AsyncStorage.setItem("callSid", String(call?.getSid()));
      dispatch(setCallSid(String(call?.getSid())));
    }
  }, [activeCall?.id]);
  const profile = useSelector((state: State) => state.profile);
  const [isMuted, setIsMuted] = useState(false);
  const isFocused = useIsFocused();
  useEffect(() => {
    setSelectedDevice(false);
    dispatch(resetDigits());
    //@ts-ignore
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
  useEffect(() => {
    if (callStatus === "disconnected") {
      navigationRef.navigate("App");
    }
  }, [callStatus]);

  const handleMute = async () => {
    const call = callMap.get(String(activeCall?.id));
    const _isMute = await call?.mute(!isMuted);
    setIsMuted(Boolean(_isMute));
    dispatch(setMuteCall(Boolean(_isMute)));
  };

  const handleHold = async () => {
    const call = callMap.get(String(activeCall?.id)); 
    const _payload = await AsyncStorage.getItem("payload");
    const payload = JSON.parse(_payload || "{}");
    if (call) {
      const callInfo = getCallInfo(call); 
      if (!isHold) {
        auth.doHoldCall(
          getQuery({
            customer: phoneNumber || profile?.data?.phone,
            clientId: (userData?.client?.status ? userData?.client.status === "fulfilled" : user.status === "fulfilled")  && userData.client.id || profile?.data?.clientId,
            confId: payload?.confId || currentCall?.confId,
            callSid: callInfo?.sid,
          }) 
        );
      } else {
        auth.doUnhold(
          getQuery({
            customer: phoneNumber || profile?.data?.phone,
            clientId: (userData?.client?.status ? userData?.client.status === "fulfilled" : user.status === "fulfilled") && userData.client.id || profile?.data?.clientId,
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
  useEffect(() => {
    if (transferCallInfo && transferCallInfo.length == 0) {
      appDispatch(setOwnNumberPushed(false));
    }
  }, [transferCallInfo]);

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
            setOpenEndTransferModal={setOpenEndTransferModal}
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
          transferCallInfo={transferCallInfo}
          setOpenEndTransferModal={setOpenEndTransferModal}
        />
      )}
      <View style={styles.containerSpacer} />
      {openEndTransferModal && (
        <EndCallModal
          modalVisible={openEndTransferModal}
          setModalVisible={() => setOpenEndTransferModal(false)}
          callReceipt={callReceipt}
        />
      )}
    </View>
  );
};

const DialpadView = ({
  dialpad,
  hangup,
  handleEndCall,
  setOpenEndTransferModal,
}: {
  dialpad: {
    isDisabled: boolean;
    setIsVisible: (isVisible: boolean) => void;
    handle: () => void;
  };
  hangup: { isDisabled: boolean; handle: () => void };
  handleEndCall: () => void;
  setOpenEndTransferModal: React.Dispatch<React.SetStateAction<boolean>>;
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
  transferCallInfo,
  setOpenEndTransferModal,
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
  transferCallInfo: any[];
  setOpenEndTransferModal: React.Dispatch<React.SetStateAction<boolean>>;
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
      </View>
      <View style={styles.buttonBox}>
        <HoldButton active={isHold} onPress={handleHold} />
        <TransferButton
          isTransferred={transferCallInfo && transferCallInfo.length > 0}
          disabled={false}
          onPress={() =>
            navigationRef.current?.navigate("TransferCallContainer")
          }
        />
      </View>

      <EndCallButton
        disabled={hangup.isDisabled}
        onPress={() =>
          transferCallInfo && transferCallInfo.length > 1 ? setOpenEndTransferModal(true)
            : handleEndCall()
        }
      />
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
    columnGap: 30,
    rowGap: 30,
    marginBottom: 20,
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
  transferEndButton: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
  },
  endText: {
    textAlign: "center",
    fontSize: 15,
    color: "red",
    textDecorationLine: "underline",
  },
});

export default ActiveCall;
