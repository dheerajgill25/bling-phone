// store/voicemailSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface VoicemailState {
  enabled: boolean;
}

const initialState: VoicemailState = {
  enabled: false,
};

const voicemailSlice = createSlice({
  name: "voicemail",
  initialState,
  reducers: {
    setVoicemailState: (state, action: PayloadAction<boolean>) => {
      state.enabled = action.payload;
    },
  },
});

export const { setVoicemailState } = voicemailSlice.actions;
export default voicemailSlice.reducer;
