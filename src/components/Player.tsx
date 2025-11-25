// import React, { useEffect, useState } from "react";
// import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// import Icon from "react-native-vector-icons/Ionicons";
// import Slider from "@react-native-community/slider";
// import TrackPlayer, {
//   Capability,
//   State,
//   usePlaybackState,
//   useProgress,
// } from "react-native-track-player";
// import { AppColor } from "../theme/AppColor";
// import { showAlert } from "./Alert";
// import TrackPlayerService from "../service/TrackPlayerService";
// import { ActivityIndicator } from "react-native-paper";
// import AppText from "./UI/AppText";

// interface PlayerProps {
//   recordingUrl: string;
// }

// const Player: React.FC<PlayerProps> = ({ recordingUrl }) => {
//   const playbackState = usePlaybackState();
//   const { position } = useProgress();
//   const [duration, setDuration] = useState(0);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const trackPlayer = new TrackPlayerService();
//   useEffect(() => {
//     setupPlayer();
//     return () => {
//       TrackPlayer.stop();
//     };
//   }, [recordingUrl]);

//   const setupPlayer = async () => {
//     try {
//       trackPlayer.addTracks([
//         {
//           url: recordingUrl,
//         },
//       ]);
//       setTimeout(() => {
//         trackPlayer.getDuration().then((duration) => {
//           setDuration(duration);
//           console.log("Track duration:", duration);
//         });
//       }, 400);
//     } catch (error) {
//       console.log("Error setting up player:", error);
//     }
//   };
//   useEffect(() => {
//     if (recordingUrl) {
//       setIsLoading(true);
//       const timeout = setTimeout(() => {
//         setIsLoading(false);
//       }, 2400);
//       return () => {
//         clearTimeout(timeout);
//         setIsLoading(false);
//       };
//     }
//   }, [recordingUrl]);
//   useEffect(() => {
//     if (position >= duration && duration > 0) {
//       setIsPlaying(false);
//     }
//   }, [position, duration]);

//   const togglePlay = async () => {
//     if (!recordingUrl) {
//       showAlert({ message: "This Recording is not available" });
//       return;
//     }

//     try {
//       if (playbackState.state === State.Playing) {
//         await TrackPlayer.pause();
//         setIsPlaying(false);
//       } else {
//         await TrackPlayer.play();
//         setIsPlaying(true);
//       }
//     } catch (error) {
//       console.error("Playback error:", error);
//     }
//   };
//   return (
//     <View style={styles.container}>
//       {isLoading ? (
//         <>
//           <ActivityIndicator />
//           <AppText style={{ color: AppColor.textPrimary, fontSize: 12 }}>
//             Please wait while your recording is loading
//           </AppText>
//         </>
//       ) : (
//         <>
//           {recordingUrl && duration > 0 ? (
//             <View style={styles.rowContainer}>
//               <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
//                 <Icon
//                   name={isPlaying ? "pause" : "play-outline"}
//                   color="white"
//                   size={18}
//                 />
//               </TouchableOpacity>
//               <Slider
//                 style={styles.slider}
//                 maximumValue={duration || 1}
//                 value={position}
//                 onSlidingComplete={async (value) => {
//                   await TrackPlayer.seekTo(value);
//                 }}
//               />
//               <Text style={styles.timeText}>
//                 {formatTime(duration - position)}
//               </Text>
//             </View>
//           ) : (
//             <Text style={styles.trackTitle}>Recording is not available</Text>
//           )}
//         </>
//       )}
//     </View>
//   );
// };
// const formatTime = (time: number) => {
//   if (isNaN(time) || time < 0) return "00:00";
//   const minutes = Math.floor(time / 60);
//   const seconds = Math.floor(time % 60);
//   return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
//     2,
//     "0"
//   )}`;
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   trackTitle: {
//     fontSize: 14,
//     color: "black",
//   },
//   slider: {
//     flex: 1,
//     marginRight: 10,
//   },
//   playButton: {
//     backgroundColor: AppColor.primary,
//     padding: 10,
//     borderRadius: 5,
//     marginRight: 10,
//   },
//   timeText: {
//     fontSize: 16,
//     color: "black",
//   },
//   rowContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
// });

// export default Player;
import React, { useEffect, useState, useRef } from "react";

import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

import Icon from "react-native-vector-icons/Ionicons";

import Slider from "@react-native-community/slider";

import TrackPlayer, {
  Capability,
  State,
  usePlaybackState,
  useProgress,
  RepeatMode,
} from "react-native-track-player";

import { AppColor } from "../theme/AppColor";

import { showAlert } from "./Alert";

import TrackPlayerService from "../service/TrackPlayerService";

import { ActivityIndicator } from "react-native-paper";

import AppText from "./UI/AppText";

interface PlayerProps {
  recordingUrl: string;
}

const Player: React.FC<PlayerProps> = ({ recordingUrl }) => {
  const playbackState = usePlaybackState();

  const { position } = useProgress();

  const [duration, setDuration] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);

  const [volume, setVolume] = useState(1.0);

  const [isRepeatEnabled, setIsRepeatEnabled] = useState(false);

  const trackPlayer = new TrackPlayerService();

  const wasPlayingBeforeSeek = useRef(false);

  useEffect(() => {
    setupPlayer();

    return () => {
      TrackPlayer.stop();

      TrackPlayer.reset();
    };
  }, [recordingUrl]);

  const setupPlayer = async () => {
    try {
      // Set up player capabilities

      await TrackPlayer.updateOptions({
        capabilities: [
          Capability.Play,

          Capability.Pause,

          Capability.SeekTo,

          Capability.Stop,

          Capability.SkipToNext,

          Capability.SkipToPrevious,
        ],

        compactCapabilities: [Capability.Play, Capability.Pause],
      });

      trackPlayer.addTracks([
        {
          url: recordingUrl,
        },
      ]);

      // Set initial volume and speed

      await TrackPlayer.setVolume(volume);

      await TrackPlayer.setRate(playbackSpeed);

      setTimeout(() => {
        trackPlayer.getDuration().then((duration) => {
          setDuration(duration);

          console.log("Track duration:", duration);
        });
      }, 400);
    } catch (error) {
      console.log("Error setting up player:", error);
    }
  };

  useEffect(() => {
    if (recordingUrl) {
      setIsLoading(true);

      const timeout = setTimeout(() => {
        setIsLoading(false);
      }, 2400);

      return () => {
        clearTimeout(timeout);

        setIsLoading(false);
      };
    }
  }, [recordingUrl]);

  useEffect(() => {
    if (position >= duration && duration > 0) {
      if (isRepeatEnabled) {
        // Restart playback if repeat is enabled

        TrackPlayer.seekTo(0);

        TrackPlayer.play();
      } else {
        setIsPlaying(false);
      }
    }
  }, [position, duration, isRepeatEnabled]);

  const togglePlay = async () => {
    if (!recordingUrl) {
      showAlert({ message: "This Recording is not available" });

      return;
    }

    try {
      if (playbackState.state === State.Playing) {
        await TrackPlayer.pause();

        setIsPlaying(false);
      } else {
        await TrackPlayer.play();

        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Playback error:", error);
    }
  };

  const skipForward = async () => {
    try {
      const newPosition = Math.min(position + 10, duration);

      await TrackPlayer.seekTo(newPosition);
    } catch (error) {
      console.error("Skip forward error:", error);
    }
  };

  const skipBackward = async () => {
    try {
      const newPosition = Math.max(position - 10, 0);

      await TrackPlayer.seekTo(newPosition);
    } catch (error) {
      console.error("Skip backward error:", error);
    }
  };

  const changePlaybackSpeed = async () => {
    const speeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

    const currentIndex = speeds.indexOf(playbackSpeed);

    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];

    try {
      await TrackPlayer.setRate(nextSpeed);

      setPlaybackSpeed(nextSpeed);
    } catch (error) {
      console.error("Speed change error:", error);
    }
  };

  const toggleRepeat = async () => {
    try {
      const newRepeatMode = isRepeatEnabled ? RepeatMode.Off : RepeatMode.Track;

      await TrackPlayer.setRepeatMode(newRepeatMode);

      setIsRepeatEnabled(!isRepeatEnabled);
    } catch (error) {
      console.error("Repeat toggle error:", error);
    }
  };

  const handleVolumeChange = async (value: number) => {
    try {
      await TrackPlayer.setVolume(value);

      setVolume(value);
    } catch (error) {
      console.error("Volume change error:", error);
    }
  };

  const handleSliderStart = async () => {
    if (playbackState.state === State.Playing) {
      wasPlayingBeforeSeek.current = true;

      await TrackPlayer.pause();
    } else {
      wasPlayingBeforeSeek.current = false;
    }
  };

  const handleSliderComplete = async (value: number) => {
    await TrackPlayer.seekTo(value);

    if (wasPlayingBeforeSeek.current) {
      await TrackPlayer.play();
    }
  };

  const restart = async () => {
    try {
      await TrackPlayer.seekTo(0);

      if (!isPlaying) {
        await TrackPlayer.play();

        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Restart error:", error);
    }
  };

  return (
    <View style={styles.container}>
      {isLoading ? (
        <>
          <ActivityIndicator />
          <AppText style={{ color: AppColor.textPrimary, fontSize: 12 }}>
            Please wait while your recording is loading
          </AppText>
        </>
      ) : (
        <>
          {recordingUrl && duration > 0 ? (
            <View style={styles.rowContainer}>
              <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
                <Icon
                  name={isPlaying ? "pause" : "play-outline"}
                  color="white"
                  size={18}
                />
              </TouchableOpacity>
              <Slider
                style={styles.slider}
                maximumValue={duration || 1}
                value={position}
                onSlidingStart={handleSliderStart}
                onSlidingComplete={handleSliderComplete}
              />
              <Text style={styles.timeText}>
                {formatTime(duration - position)}
              </Text>
            </View>
          ) : (
            <Text style={styles.trackTitle}>Recording is not available</Text>
          )}
        </>
      )}
    </View>
  );
};

const formatTime = (time: number) => {
  if (isNaN(time) || time < 0) return "00:00";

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
    fontSize: 14,

    color: "black",
  },

  slider: {
    flex: 1,

    marginRight: 10,
  },

  playButton: {
    backgroundColor: AppColor.primary,

    padding: 10,

    borderRadius: 5,

    marginRight: 10,
  },

  timeText: {
    fontSize: 16,

    color: "black",
  },

  rowContainer: {
    flexDirection: "row",

    alignItems: "center",
  },
});

export default Player;
