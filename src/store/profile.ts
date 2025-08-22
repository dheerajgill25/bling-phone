import { generateThunkActionTypes, createTypedAsyncThunk } from "./common";
import {
  SerializedError,
  miniSerializeError,
  createSlice,
  createAction,
} from "@reduxjs/toolkit";
import { settlePromise } from "../util/settlePromise";
import { auth } from "../util/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

const sliceName = "profile" as const;
const profileActionTypes = generateThunkActionTypes(`${sliceName}/getProfile`);

export const resetProfile = createAction("RESET_PROFILE");

export type RejectValue = {
  reason: "PROFILE_ERROR";
  error: SerializedError;
};

export const getProfile = createTypedAsyncThunk<
  { phone: string; playerId: string | null; image: string; clientId: string },
  void,
  { rejectValue: RejectValue }
>(
  profileActionTypes.prefix,
  async (_, { getState, dispatch, rejectWithValue }) => {
    try {
      const user = getState().user;
      const userData = getState().appUser.userData;

      if (user.status !== "fulfilled") {
        return rejectWithValue({
          reason: "PROFILE_ERROR",
          error: miniSerializeError(new Error("User Not Exist")),
        });
      }

      console.log("userDataId", userData.client.id);
      const userId = user.userId as string;
      const userDataId = userData.client.id as string;

      const [profileResult, phoneNumberResult] = await Promise.all([
        settlePromise(auth.getProfile(userDataId ? userDataId : userId)),
        settlePromise(auth.getPhone(userDataId)),
      ]);
      // Handle the profileResult status check
      if (profileResult.status === "rejected") {
        const errorReason =
          typeof profileResult.reason === "string"
            ? profileResult.reason
            : "Unknown error occurred while fetching the profile";
        throw new Error(errorReason);
      }
      if (!profileResult.value) {
        throw new Error("Profile data is undefined");
      }
      if (phoneNumberResult.status === "rejected") {
        const errorReason =
          typeof phoneNumberResult.reason === "string"
            ? phoneNumberResult.reason
            : "Unknown error occurred while fetching the phone number";
        throw new Error(errorReason);
      }
      if (!phoneNumberResult.value) {
        throw new Error("Phone number data is undefined");
      }
      const clientId = profileResult.value.clientId;
      const profileImage = profileResult.value.image;
      const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
      const playerId = (await AsyncStorage.getItem("oneSignalId")) || null;
      const profileData = {
        ...profileResult.value,
        phoneNumber: phoneNumber,
      };
      AsyncStorage.setItem("profileData", JSON.stringify(profileData));
      return {
        clientId,
        phone: phoneNumber,
        image: profileImage,
        playerId,
      };
    } catch (error) {
      return rejectWithValue({
        reason: "PROFILE_ERROR",
        error: miniSerializeError(
          error instanceof Error ? error : new Error("Unknown error")
        ),
      });
    } finally {
    }
  }
);

interface ProfileStoreData {
  clientId: string;
  phone: string;
  image: string;
  playerId: string | null;
}

// Allow null for error
type ProfileInitialState = {
  status: "idle" | "pending" | "fulfilled" | "rejected";
  action: "getProfile";
  data?: ProfileStoreData; // Only exists when fulfilled
  error: SerializedError | null; // Allow null
};

// Set the initial state with a proper type
const initialState: ProfileInitialState = {
  status: "idle",
  action: "getProfile",
  error: null, // Initialize error to null
};

export const profileSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getProfile.pending, (state) => {
      state.status = "pending";
      state.action = "getProfile";
      state.error = null; // Ensure error is cleared when pending
    });
    builder.addCase(getProfile.fulfilled, (state, action) => {
      state.status = "fulfilled";
      state.action = "getProfile";
      state.data = action.payload; // This should now be correctly typed
      state.error = null; // Resetting error on success
    });
    builder.addCase(getProfile.rejected, (state, action) => {
      state.status = "rejected";
      state.action = "getProfile";
      state.error = action.payload?.error || null; // Allow null here if desired
      state.data = undefined; // Explicitly set data to undefined on rejection
    });
    builder.addCase(resetProfile, () => initialState);
  },
});
