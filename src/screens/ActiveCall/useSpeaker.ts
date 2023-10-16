import { AudioDevice } from "@twilio/voice-react-native-sdk";
import { useCallback, useState } from "react";
import { voice } from "../../util/voice";

function useSpeaker(
  setSelectedDevice: (value: boolean) => void,
  selectedDevice: boolean
) {
  const [audioDeviceIdx, setAudioDeviceIdx] = useState<number>(0);
  const selectAudioDeviceHandler = useCallback(async () => {
    try {
      const { audioDevices } = await voice.getAudioDevices();
      if (audioDevices.length === 0) {
        console.error('No available audio devices.');
        return;
      }

      const idx = audioDeviceIdx + 1;
      const dev = audioDevices[idx % audioDevices.length];
      const { type } = dev;
      let _isSpeaker = type == AudioDevice.Type.Speaker
      console.log('type', type);
      setSelectedDevice(_isSpeaker);
      setAudioDeviceIdx(idx);
      await dev.select();
    } catch (error) {
      console.error('Error selecting audio device:', error);
    }
  }, [voice, audioDeviceIdx, setAudioDeviceIdx, setSelectedDevice]);

  return { selectedDevice, selectAudioDeviceHandler };
}

export default useSpeaker;
