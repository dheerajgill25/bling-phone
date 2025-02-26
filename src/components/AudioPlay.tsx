import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

const AudioPlayer = ({ url }: { url: string }) => {
  const [playing, setPlaying] = useState();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.playBtn}
        // onPress={playPause}
      >
        <Ionicons
          name={playing ? "ios-pause-outline" : "ios-play-outline"}
          size={36}
          color={"#fff"}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
  },
  playBtn: {
    padding: 20,
  },
});

export default AudioPlayer;
