import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import Sound from "react-native-sound";
import { AppColor } from "../theme/AppColor";
import { showAlert } from "./Alert";
import Slider from "@react-native-community/slider";

interface PlayerProps {
  initialTrack: string;
  recordingUrl: string;
  sound: Sound | null;
  setSound: any;
}

const Player: React.FC<PlayerProps> = ({
  initialTrack,
  recordingUrl,
  sound,
  setSound,
}) => {
  const [track, setTrack] = useState(initialTrack);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalTime, setTotalTime] = useState(0);

  const togglePlay = async () => {
    if (sound) {
      if (isPlaying) {
        await sound.pause();
      } else {
        if (recordingUrl) {
          await sound.play((success) => {
            if (success) {
              console.log("Sound played successfully");
            } else {
              console.log("Failed to play the sound");
            }
          });
        } else {
          showAlert({ message: "This Recording is not available" });
        }
      }
      setIsPlaying(!isPlaying);
    }
  };
  const onSliderValueChange = (value: number) => {
    setCurrentTime(value);
  };
  useEffect(() => {
    if (recordingUrl) loadSound();
  }, [recordingUrl]);
  useEffect(() => {
    return () => {
      if (isPlaying) sound?.stop();
    };
  }, []);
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
      if (sound && isPlaying) {
        sound.getCurrentTime((seconds) => {
          onSliderValueChange(seconds);
          setCurrentTime(seconds);
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [sound, isPlaying]);
  const PlayerSlider = useMemo(() => {
    return (
      <Slider
        style={styles.slider}
        maximumValue={Number(sound?.getDuration() || 0)}
        value={currentTime}
        onValueChange={onSliderValueChange}
        disabled={!isPlaying}
        step={currentTime}
      />
    );
  }, [currentTime]);
  return (
    <View style={styles.container}>
      {recordingUrl ? (
        <React.Fragment>
          <Text style={styles.trackTitle}>{track}</Text>
          <View style={styles.rowContainer}>
            <View style={styles.controlsContainer}>
              <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
                <Icon
                  name={!isPlaying ? "play-outline" : "pause"}
                  color="white"
                />
              </TouchableOpacity>
            </View>
            {PlayerSlider}
            <View style={styles.controlsContainer}>
              <Text style={styles.timeText}>
                -
                {formatTime(
                  Number(sound?.getDuration() || 0) - Number(currentTime || 0)
                )}
              </Text>
            </View>
          </View>
        </React.Fragment>
      ) : (
        <Text style={styles.trackTitle}>Recording is not available</Text>
      )}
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
    color: "black",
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
    color: "black",
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },
});

export default Player;
