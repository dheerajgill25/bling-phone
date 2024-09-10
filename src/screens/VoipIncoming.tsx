import { View, Text } from "react-native";
import React, { useEffect } from "react";
import { useCallInvite } from "./CallInvite/hooks";
import { useIsFocused } from "@react-navigation/native";
import { settlePromise } from "../util/settlePromise";
import { callMap, voice } from "../util/voice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultStore, State } from "../store/app";
import { getNavigate, navigationRef } from "../util/navigation";
import {
  CallInviteEntity,
  removeCallInvite,
} from "../store/voice/call/callInvite";
import { useDispatch, useSelector } from "react-redux";
import { getCallInfo } from "../store/voice/call";
import {
  Call as TwilioCall,
  Voice,
  type CallInvite as TwilioCallInvite,
} from "@twilio/voice-react-native-sdk";
import {
  connectEvent,
  handleCall,
  setActiveCallInfo,
  setConfId,
} from "../store/voice/call/activeCall";
import { isRejectedWithValue, miniSerializeError } from "@reduxjs/toolkit";
import { auth } from "../util/auth";
const VoipIncoming = () => {
  // const { handleAccept } = useCallInvite();
  const isfocus = useIsFocused();
  const dispatch = useDispatch();
  const callInviteEntity: CallInviteEntity | undefined = useSelector(
    (state: State) => {
      if (state.voice.call.callInvite.ids.length === 0) {
        return undefined;
      }
      const [id] = state.voice.call.callInvite.ids;
      return state.voice.call.callInvite.entities[id];
    }
  );
  useEffect(() => {
    acceptCall();
  }, [isfocus]);

  const acceptCall = async () => {
    const _user = await AsyncStorage.getItem("loggedInUser");
    const _payload = await AsyncStorage.getItem("payload");
    const payload = JSON.parse(String(_payload));
    const _userData = JSON.parse(String(_user));
    const token = defaultStore.getState().voice.accessToken;
    const phoneNumberResult = await settlePromise(
      auth.getPhone(_userData?.userId)
    );
    if (phoneNumberResult.status === "rejected") {
      return isRejectedWithValue({
        reason: "PROFILE_ERROR",
        error: miniSerializeError(phoneNumberResult.reason),
      });
    }
    const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
    if (token && token.status == "fulfilled") {
      dispatch(setConfId(payload?.confId));
      const acceptResult = await settlePromise(
        voice.connect(token.value, {
          params: {
            To: `+${phoneNumber}`,
            uuId: payload?.confId,
            ClientId: _userData.userId,
            name: _userData.name,
            operatorId: _userData?.agentId,
            From: `+${payload?.customerNumber}`,
            accept: "true",
            callNotFromCampaign: "true",
            operatorName: _userData?.name,
          },
        })
      );
      if (
        acceptResult &&
        acceptResult.status == "fulfilled" &&
        callInviteEntity
      ) {
        const call = acceptResult.value;
        //@ts-ignore
        dispatch(handleCall({ call: call }));
        // dispatch(removeCallInvite(callInviteEntity.id));
        setTimeout(() => {
          navigationRef.navigate("App");
        }, 2000);
      }
    }
  };
  return null;
};

export default VoipIncoming;
