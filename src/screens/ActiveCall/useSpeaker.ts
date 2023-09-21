import { AudioDevice } from "@twilio/voice-react-native-sdk";
import { useCallback, useState } from "react";
import { voice } from "../../util/voice";
function useSpeaker() {
  const [audioDeviceIdx, setAudioDeviceIdx] = useState<number>(0);
  const [selectedDevice, setSelectedDevice] = useState<boolean>(false);

  const selectAudioDeviceHandler = useCallback(() => {
    const idx = audioDeviceIdx + 1;
    voice.getAudioDevices().then(({ audioDevices }) => {
      const dev = audioDevices[idx % audioDevices.length];
      const { type } = dev;
      dev.select();
      setSelectedDevice(type === AudioDevice.Type.Speaker);
    });
    setAudioDeviceIdx(idx);
  }, [voice, audioDeviceIdx, setAudioDeviceIdx, setSelectedDevice]);

  return { selectedDevice, selectAudioDeviceHandler, setSelectedDevice };
}
export default useSpeaker;
