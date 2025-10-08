import { miniSerializeError, type SerializedError } from "@reduxjs/toolkit";
import { Call as TwilioCall } from "@twilio/voice-react-native-sdk";
import { voice, callMap } from "../../../util/voice";
import { settlePromise } from "../../../util/settlePromise";
import { createTypedAsyncThunk, generateThunkActionTypes } from "../../common";
import { type CallInfo, getCallInfo, type RecipientType } from "./";
import { connectEvent, setActiveCallInfo, setConfId } from "./activeCall";
import { auth } from "../../../util/auth";
import { defaultUrl } from "../../../util/fetch";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { appDispatch } from "../../app";
import { showToast } from "../../toast";
import { setOutgoing } from "../../transfer";
import { setConferenceId } from "../../appUser";

export type MakeOutgoingCallRejectValue =
  | {
      reason: "TOKEN_UNFULFILLED";
    }
  | {
      reason: "NATIVE_MODULE_REJECTED";
      error: SerializedError;
    }
  | {
      reason: "PROFILE_NOT_SETUP";
    };
export const makeOutgoingCallActionTypes =
  generateThunkActionTypes("call/makeOutgoing");
export const makeOutgoingCall = createTypedAsyncThunk<
  CallInfo,
  { recipientType: RecipientType; to: string },
  { rejectValue: MakeOutgoingCallRejectValue }
>(
  makeOutgoingCallActionTypes.prefix,
  //@ts-ignore
  async (
    { to, recipientType },
    { getState, dispatch, rejectWithValue, requestId }
  ) => {
    const _user = await AsyncStorage.getItem("loggedInUser");
    const _userData = JSON.parse(String(_user));

    const token = getState().voice.accessToken;
    const userData = getState().user;
    const profile = getState().profile;
    console.log("userData", userData);
    console.log("profile", profile);
    if (token?.status !== "fulfilled") {
      return rejectWithValue({ reason: "TOKEN_UNFULFILLED" });
    }
    const conferenceId =
      (await Math.random().toString(36).slice(2)) +
      Math.random().toString(36).slice(8);
    if (profile.status !== "fulfilled") {
      return rejectWithValue({ reason: "PROFILE_NOT_SETUP" });
    }
    const phone = profile.status == "fulfilled" && profile.data?.phone;
    try {
      const response = await fetch(defaultUrl + "/platform/twilio/outgoing", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        },
        body: `To=${to}&customer=${to}&confId=${conferenceId}&outbound=true&clientId=${userData?.userId}&name=${userData?.name}&blingNumber=+${phone}&operatorId=${_userData.agentId}`,
      });
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }
      if (response && response.status !== 200) {
        const { data } = await response.json();
        await auth.doPostError({ message: `OUTGOING_CALL ${data?.status}` });
        return;
      }
      dispatch(setOutgoing(true));
    } catch (error: any) {
      await auth.doPostError({
        message: `OUTGOING_CALL ${miniSerializeError(error)}`,
      });
      appDispatch(
        showToast({ message: error?.response?.data?.message, visible: true })
      );
      return rejectWithValue({
        reason: "API_CALL_FAILED",
        error: miniSerializeError(error),
      });
    }
    dispatch(setConfId(conferenceId));
    dispatch(setConferenceId(conferenceId));
    const outgoingCallResult = await settlePromise(
      voice.connect(token.value, {
        params: {
          To: `${to}`,
          recipientType,
          uuId: conferenceId,
          outbound: "true",
          clientId:
            (userData && userData.status == "fulfilled" && userData.userId) ||
            "",
          name:
            (userData && userData.status == "fulfilled" && userData.name) || "",
          operatorId: _userData.agentId,
          blingNumber: `+${phone}`,
          From: `+${phone}`,
          session: _userData?.token,
          id: _userData?.agentId,
        },
      })
    );

    // console.log('outgoingCallResult.value', outgoingCallResult.value);

    if (outgoingCallResult.status === "rejected") {
      await auth.doPostError({
        message: `OUTGOING_CALL REJECT METHOD ${outgoingCallResult?.status}`,
      });
      app;

      return rejectWithValue({
        reason: "NATIVE_MODULE_REJECTED",
        error: miniSerializeError(outgoingCallResult.reason),
      });
    }
    const outgoingCall = outgoingCallResult.value;

    const callInfo = getCallInfo(outgoingCall);
    callMap.set(requestId, outgoingCall);

    outgoingCall.on(TwilioCall.Event.ConnectFailure, async (error) => {
      await auth.doPostError({
        message: `OUTGOING_CALL CONNECTFAILURE ${error}`,
      });
      console.error("ConnectFailure:", error);
    });
    outgoingCall.on(TwilioCall.Event.Reconnecting, async (error) => {
      await auth.doPostError({
        message: `OUTGOING_CALL Reconnecting ${error}`,
      });
      console.error("Reconnecting:", error);
    });
    outgoingCall.on(TwilioCall.Event.Disconnected, async (error) => {
      // The type of error here is "TwilioError | undefined".
      if (error) {
        await auth.doPostError({
          message: `OUTGOING_CALL Disconnected ${error}`,
        });
        console.error("Disconnected:", error);
      }
    });

    Object.values(TwilioCall.Event).forEach((callEvent) => {
      outgoingCall.on(callEvent, () => {
        dispatch(
          setActiveCallInfo({ id: requestId, info: getCallInfo(outgoingCall) })
        );
      });
    });

    outgoingCall.once(TwilioCall.Event.Connected, () => {
      dispatch(connectEvent({ id: requestId, timestamp: Date.now() }));
    });

    return callInfo;
  }
);
