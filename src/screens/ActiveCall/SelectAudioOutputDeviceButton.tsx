import React, { useState, useEffect } from "react";
import { Image, StyleSheet } from "react-native";
import Button from "../../components/Button";
import { voice } from "../../util/voice";
import { AudioDevice } from "@twilio/voice-react-native-sdk";

const SelectAudioDeviceSource = require("../../../assets/icons/speaker.png");
const ActiveSelectAudioDeviceSource = require("../../../assets/icons/speaker-active.png");

const SelectAudioOutputDeviceButton: React.FC = ({}) => {
  const [selectedDevice, setSelectedDevice] = useState<boolean>(false);
  let [audioDeviceIdx, setAudioDeviceIdx] = useState<number>(1);
  useEffect(() => {
    setAudioDeviceIdx(1);
    setSelectedDevice(false);
  }, []);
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
  return (
    <Button size={96} onPress={fetchAudioDevices}>
      {selectedDevice ? (
        <Image
          source={ActiveSelectAudioDeviceSource}
          resizeMode="contain"
          style={styles.image}
        />
      ) : (
        <Image
          source={SelectAudioDeviceSource}
          resizeMode="contain"
          style={styles.image}
        />
      )}
    </Button>
  );
};

const styles = StyleSheet.create({
  image: {
    maxHeight: "50%",
  },
});

export default SelectAudioOutputDeviceButton;
