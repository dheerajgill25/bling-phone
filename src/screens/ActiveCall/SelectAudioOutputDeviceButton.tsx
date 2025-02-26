import React from "react";
import { Image, StyleSheet } from "react-native";

import { Button } from "../../components";

const SelectAudioDeviceSource = require("../../../assets/icons/speaker.png");
const ActiveSelectAudioDeviceSource = require("../../../assets/icons/speaker-active.png");

type SelectAudioOutputDeviceButtonProp = {
  selectedDevice: any;
  fetchAudioDevices: () => void;
};

const SelectAudioOutputDeviceButton = ({
  selectedDevice,
  fetchAudioDevices,
}: SelectAudioOutputDeviceButtonProp): React.JSX.Element => {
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
