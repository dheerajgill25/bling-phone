import Sound from "react-native-sound";

// Define a variable to store the sound instance.
let sound: Sound | null = null;

class SoundRepo {
  constructor() {
    Sound.setCategory("Playback", true);
    sound = new Sound("ringg.wav", Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.error("Error loading sound:", error);
      }
    });
  }

  play() {
    if (sound) {
      sound.play((success) => {
        if (success) {
          console.log("Sound played successfully");
        } else {
          console.error("Error playing sound");
        }
      });
    }
  }
  stop() {
    if (sound) {
      sound.stop(() => {
        console.log("Sound stopped");
      });
    }
  }
}

export default new SoundRepo();
