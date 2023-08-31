import { generateThunkActionTypes, createTypedAsyncThunk } from "./common";
import {
  SerializedError,
  miniSerializeError,
  createSlice,
} from "@reduxjs/toolkit";
import { settlePromise } from "../util/settlePromise";
import { auth } from "../util/auth";
import { AsyncStoreSlice } from "./app";
import AsyncStorage from "@react-native-async-storage/async-storage";
import OneSignal from "react-native-onesignal";
const sliceName = "profile" as const;

const profileActionTypes = generateThunkActionTypes(`${sliceName}/getProfile`);

export type RejectValue = {
  reason: "PROFILE_ERROR";
  error: SerializedError;
};

export const getProfile = createTypedAsyncThunk<
  { phone: string; playerId: string; image: string; clientId: string },
  void,
  { rejectValue: RejectValue }
>(profileActionTypes.prefix, async (_, { getState, rejectWithValue }) => {
  const user = getState().user;
  if (user.status !== "fulfilled") {
    return rejectWithValue({
      reason: "PROFILE_ERROR",
      error: miniSerializeError("User Not Exist"),
    });
  }
  const userId = user.userId as string;
  const profileResult = await settlePromise(auth.getProfile(userId));
  if (profileResult.status === "rejected") {
    return rejectWithValue({
      reason: "PROFILE_ERROR",
      error: miniSerializeError(profileResult.reason),
    });
  }
  const clientId = profileResult.value.clientId;
  const profileImage = profileResult.value.image;
  console.log("client Id", clientId);
  const phoneNumberResult = await settlePromise(
    auth.getPhone(clientId, userId)
  );
  if (phoneNumberResult.status === "rejected") {
    return rejectWithValue({
      reason: "PROFILE_ERROR",
      error: miniSerializeError(phoneNumberResult.reason),
    });
  }
  const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
  console.log("this is the phone number", phoneNumber);
  let playerId = (await AsyncStorage.getItem("oneSignalId")) as
    | string
    | undefined;
  if (!playerId) {
    const deviceState = await OneSignal.getDeviceState();
    playerId = deviceState?.userId;
    const verifyDevice = await settlePromise(
      auth.verifyPlayerId(playerId, userId)
    );
    AsyncStorage.setItem("oneSignalId", playerId || "");
  }
  console.log("this is the player Id", playerId);
  return {
    clientId: clientId,
    phone: phoneNumber,
    image: profileImage,
    playerId: playerId,
  };
});

// export const verifyDeviceActionType = generateThunkActionTypes(`${sliceName}/verifyDevice`);
// export const verifyDevice = createTypedAsyncThunk<void, void, {rejectValue: RejectValue}>(verifyDeviceActionType.prefix, async (_, {}) => {
//   const value = await AsyncStorage.getItem("oneSignalId");
//   if (value === null) {
//     // value previously stored
//     const deviceState = await OneSignal.getDeviceState();
//     const playerId: string | undefined = deviceState?.userId;
//     const
//   }

// })

interface ProfileStoreData {
  clientId: string;
  phone: string;
  image: string;
  playerId: string;
}

type ProfileInitialState = {
  action: "getProfile";
} & AsyncStoreSlice<ProfileStoreData, RejectValue>;
export const profileSlice = createSlice({
  name: sliceName,
  reducers: {},
  initialState: { status: "idle" } as ProfileInitialState,
  extraReducers: (builder) => {
    builder.addCase(getProfile.pending, (state, action) => {
      return {
        status: "pending",
        action: "getProfile",
      };
    });
    builder.addCase(getProfile.fulfilled, (state, action) => {
      return {
        status: "fulfilled",
        action: "getProfile",
        ...action.payload,
      };
    });
  },
});
