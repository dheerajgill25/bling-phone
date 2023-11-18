import React, { useState, useEffect } from "react";
import { Image, StyleSheet } from "react-native";
import Button from "../../components/Button";
import { voice } from "../../util/voice";
import { AudioDevice } from "@twilio/voice-react-native-sdk";

const SelectAudioDeviceSource = require("../../../assets/icons/speaker.png");
const ActiveSelectAudioDeviceSource = require("../../../assets/icons/speaker-active.png");

const SelectAudioOutputDeviceButton = ({
  selectedDevice,
  fetchAudioDevices,
}: {
  selectedDevice: any;
  fetchAudioDevices: () => void;
}) => {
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
