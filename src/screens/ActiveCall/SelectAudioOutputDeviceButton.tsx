import React from "react";
import { Image, StyleSheet } from "react-native";
import Button from "../../components/Button";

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
    <Button size={96} outline onPress={fetchAudioDevices}>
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
    height: 30,
    width: 30,
  },
});

export default SelectAudioOutputDeviceButton;
