import TrackPlayer, {
      Capability,
      Event,
      State,
      Track,
} from "react-native-track-player";

export default class TrackPlayerService {
      async setupPlayer() {
            try {
                  await TrackPlayer.setupPlayer();
                  await TrackPlayer.updateOptions({
                        stoppingAppPausesPlayback: true,
                        capabilities: [
                              Capability.Play,
                              Capability.Pause,
                              Capability.SkipToNext,
                              Capability.SkipToPrevious,
                              Capability.Stop,
                        ],
                        compactCapabilities: [
                              Capability.Play,
                              Capability.Pause,
                              Capability.SkipToNext,
                        ],
                  });
                  TrackPlayerService.registerPlaybackListeners();
            } catch (error) {
                  console.error("Error setting up track player:", error);
            }
      }

      async addTracks(tracks: Track[]) {
            try {
                  await TrackPlayer.reset();
                  await TrackPlayer.add(tracks);
            } catch (error) {
                  console.error("Error adding tracks:", error);
            }
      }

      async play() {
            try {
                  await TrackPlayer.play();
            } catch (error) {
                  console.error("Error playing track:", error);
            }
      }

      async pause() {
            try {
                  await TrackPlayer.pause();
            } catch (error) {
                  console.error("Error pausing track:", error);
            }
      }

      async skipToNext() {
            try {
                  await TrackPlayer.skipToNext();
            } catch (error) {
                  console.error("Error skipping to next track:", error);
            }
      }

      async skipToPrevious() {
            try {
                  await TrackPlayer.skipToPrevious();
            } catch (error) {
                  console.error("Error skipping to previous track:", error);
            }
      }

      async stop() {
            try {
                  await TrackPlayer.stop();
            } catch (error) {
                  console.error("Error stopping track player:", error);
            }
      }

      async getPlaybackState() {
            try {
                  return await TrackPlayer.getState();
            } catch (error) {
                  console.error("Error getting playback state:", error);
                  return State.None;
            }
      }
      async getDuration() {
            try {
                  let duration = await TrackPlayer.getDuration();

                  if (duration === 0) {
                        await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait 2 sec
                        duration = await TrackPlayer.getDuration();
                  }

                  return duration;
            } catch (error) {
                  console.error("Error getting track duration:", error);
                  return 0;
            }
      }

      static async registerPlaybackListeners() {
            TrackPlayer.addEventListener(Event.PlaybackState, (state) => {
                  console.log("Playback state changed:", state);
            });

            TrackPlayer.addEventListener(Event.PlaybackTrackChanged, (track) => {
                  console.log("Track changed:", track);
            });

            TrackPlayer.addEventListener(Event.RemotePlay, async () => {
                  await TrackPlayer.play();
            });

            TrackPlayer.addEventListener(Event.RemotePause, async () => {
                  await TrackPlayer.pause();
            });

            TrackPlayer.addEventListener(Event.RemoteNext, async () => {
                  await TrackPlayer.skipToNext();
            });

            TrackPlayer.addEventListener(Event.RemotePrevious, async () => {
                  await TrackPlayer.skipToPrevious();
            });
      }
}
