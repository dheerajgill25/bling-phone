import { createSlice, type SerializedError } from "@reduxjs/toolkit";
import { match } from "ts-pattern";
import { getAccessToken } from "./voice/accessToken";
import { register } from "./voice/registration";
import { defaultStore, type AsyncStoreSlice } from "./app";
import { createTypedAsyncThunk, generateThunkActionTypes } from "./common";
import { login, logout, signup } from "./user";
import { showToast } from "./toast";
import { getProfile } from "./profile";
import { clearOriginalUserData } from "./appUser";
import AsyncStorage from "@react-native-async-storage/async-storage";
import UserRepo from "../service/UserRepo";
const sliceName = "authAndRegister" as const;

export type SignUpRegisterRejectValue =
  | {
    reason: "SIGNUP_REJECTED";
  }
  | {
    reason: "GET_ACCESS_TOKEN_REJECTED";
  }
  | {
    reason: "REGISTER_REJECTED";
  };

export type LoginAndRegisterRejectValue =
  | {
    reason: "LOGIN_REJECTED";
  }
  | {
    reason: "GET_ACCESS_TOKEN_REJECTED";
  }
  | {
    reason: "REGISTER_REJECTED";
  };

const loginAndRegisterActionTypes = generateThunkActionTypes(
  `${sliceName}/loginAndRegister`
);

export const loginAndRegister = createTypedAsyncThunk<
  void,
  { username: string; password: string },
  {
    rejectValue: LoginAndRegisterRejectValue;
  }
>(
  loginAndRegisterActionTypes.prefix,
  async (params, { dispatch, rejectWithValue }) => {
    dispatch(clearOriginalUserData());
    const loginActionResult = await dispatch(login(params));
    console.log(loginActionResult, "loginActionResult");
    if (login.rejected.match(loginActionResult)) {
      await dispatch(logout());
      return rejectWithValue({ reason: "LOGIN_REJECTED" });
    }
    const getAccessTokenResult = await dispatch(getAccessToken());
    defaultStore.dispatch(getProfile());
    if (getAccessToken.rejected.match(getAccessTokenResult)) {
      await dispatch(logout());
      dispatch(
        showToast({
          message: "Server error please wait sometime",
          visible: true,
        })
      );
      return rejectWithValue({
        reason: "GET_ACCESS_TOKEN_REJECTED",
      });
    }

    if (login.fulfilled.match(loginActionResult)) {
      const userData = loginActionResult.payload;
      if (userData) {
        console.log("✅ Setting original user data on login:", userData);
        try {
          await AsyncStorage.setItem("loggedInUser", JSON.stringify(userData));
          UserRepo.fetchUserData();
          defaultStore.dispatch(getProfile());
        } catch (err) {
          console.error("❌ Failed to save userData to AsyncStorage:", err);
        }
      }
    }
  }
);

const signupAndRegisterActionTypes = generateThunkActionTypes(
  `${sliceName}/signupAndRegister`
);

export const signupAndRegister = createTypedAsyncThunk<
  void,
  {
    fullname: string;
    password: string;
    email: string;
    referredBy: string;
    phoneNumber: string;
  },
  {
    rejectValue: SignUpRegisterRejectValue;
  }
>(
  signupAndRegisterActionTypes.prefix,
  async (params, { dispatch, rejectWithValue }) => {
    dispatch(clearOriginalUserData());
    const signupActionResult = await dispatch(signup(params));
    if (signup.rejected.match(signupActionResult)) {
      dispatch(showToast({ message: "Something went wrong", visible: true }));
      return rejectWithValue({ reason: "SIGNUP_REJECTED" });
    }

    const getAccessTokenResult = await dispatch(getAccessToken());
    if (getAccessToken.rejected.match(getAccessTokenResult)) {
      await dispatch(logout());
      dispatch(
        showToast({
          message: "Server error please wait sometime",
          visible: true,
        })
      );
      return rejectWithValue({
        reason: "GET_ACCESS_TOKEN_REJECTED",
      });
    }

    const registerActionResult = await dispatch(register());
    if (register.rejected.match(registerActionResult)) {
      dispatch(showToast({ message: "Something went wrong", visible: true }));
      return rejectWithValue({ reason: "REGISTER_REJECTED" });
    }
    if (signup.fulfilled.match(signupActionResult)) {
      const userData = signupActionResult.payload;
      if (userData) {
        console.log("✅ Setting original user data on signup:", userData);
        await AsyncStorage.setItem("loggedInUser", JSON.stringify(userData));
      }
    }
  }
);

type LoginAndRegisterSlice = {
  action: "loginAndRegister" | "signupAndRegister";
} & AsyncStoreSlice<
  {},
  | LoginAndRegisterRejectValue
  | { error: SerializedError; reason: "UNEXPECTED_ERROR" }
>;

export const loginAndRegisterSlice = createSlice({
  name: sliceName,
  initialState: { status: "idle" } as LoginAndRegisterSlice,
  reducers: {
    clear: () => ({ status: "idle" } as LoginAndRegisterSlice),
  },
  extraReducers(builder) {
    builder.addCase(loginAndRegister.pending, () => ({
      status: "pending",
      action: "loginAndRegister",
    }));

    builder.addCase(loginAndRegister.fulfilled, () => ({
      action: "loginAndRegister",
      status: "fulfilled",
    }));

    builder.addCase(loginAndRegister.rejected, (_, action) => {
      const { requestStatus } = action.meta;
      const actionType = "loginAndRegister" as const;

      return (
        match(action.payload)
          .with(
            { reason: "LOGIN_REJECTED", action: actionType },
            { reason: "GET_ACCESS_TOKEN_REJECTED", action: actionType },
            { reason: "REGISTER_REJECTED", action: actionType },
            ({ reason }) => ({
              status: requestStatus,
              reason,
              action: actionType,
            })
          )
          .with(undefined, () => ({
            status: requestStatus,
            error: action.error,
            reason: "UNEXPECTED_ERROR" as const,
            action: actionType,
          }))
          //@ts-ignore
          .exhaustive()
      );
    });
  },
});
