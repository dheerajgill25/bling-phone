import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Slider } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import Sound from "react-native-sound";
import { AppColor } from "../theme/AppColor";

interface PlayerProps {
  initialTrack: string;
  recordingUrl: string;
}

const Player: React.FC<PlayerProps> = ({ initialTrack, recordingUrl }) => {
  const [track, setTrack] = useState(initialTrack);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [sound, setSound] = useState<Sound | null>(null);

  const togglePlay = async () => {
    if (sound) {
      if (isPlaying) {
        await sound.pause();
      } else {
        await sound.play((success) => {
          if (success) {
            console.log("Sound played successfully");
          } else {
            console.log("Failed to play the sound");
          }
        });
      }
      setIsPlaying(!isPlaying);
    }
  };
  const onSliderValueChange = (value: number) => {
    setCurrentTime(value);
  };
  useEffect(() => {
    loadSound();
  }, [recordingUrl]);
  const loadSound = () => {
    if (sound) {
      sound.release();
    }
    const newSound = new Sound(recordingUrl, "", (error) => {
      if (error) {
        console.log("Failed to load the sound", error);
      } else {
        console.log("Sound loaded successfully");
        setSound(newSound);
      }
    });
    if (newSound) {
      setTotalTime(Number(newSound?.getDuration() || 0));
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (isPlaying) {
        if (sound) sound.getCurrentTime((seconds) => setCurrentTime(seconds));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);
  return (
    <View style={styles.container}>
      <Text style={styles.trackTitle}>{track}</Text>
      <View style={styles.rowContainer}>
        <View style={styles.controlsContainer}>
          <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
            <Icon name={!isPlaying ? "play-outline" : "pause"} color="white" />
          </TouchableOpacity>
        </View>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={totalTime}
          value={currentTime}
          onValueChange={onSliderValueChange}
          disabled={!isPlaying}
        />
        <View style={styles.controlsContainer}>
          <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
        </View>
      </View>
    </View>
  );
};

const formatTime = (time: number) => {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
    2,
    "0"
  )}`;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  trackTitle: {
    fontSize: 20,
  },
  slider: {
    flex: 1,
    marginRight: 10,
  },
  controlsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  playButton: {
    backgroundColor: AppColor.primary,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  playButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  timeText: {
    fontSize: 16,
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
});

export default Player;
