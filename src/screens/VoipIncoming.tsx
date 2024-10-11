import { useEffect } from "react";
import { useIsFocused } from "@react-navigation/native";
import { State } from "../store/app";
import { CallInviteEntity } from "../store/voice/call/callInvite";
import { useDispatch, useSelector } from "react-redux";
import { useCallInvite } from "./CallInvite/hooks";
const VoipIncoming = () => {
  const { handleAccept } = useCallInvite();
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
    if (isfocus) acceptCall();
  }, [isfocus]);

  const acceptCall = async () => {
    handleAccept();
    // const _user = await AsyncStorage.getItem("loggedInUser");
    // const _payload = await AsyncStorage.getItem("payload");
    // const payload = JSON.parse(String(_payload));
    // const _userData = JSON.parse(String(_user));
    // const token = defaultStore.getState().voice.accessToken;

    // const phoneNumberResult = await settlePromise(
    //   auth.getPhone(_userData?.userId)
    // );
    // if (phoneNumberResult.status === "rejected") {
    //   return isRejectedWithValue({
    //     reason: "PROFILE_ERROR",
    //     error: miniSerializeError(phoneNumberResult.reason),
    //   });
    // }
    // const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
    // if (token && token.status == "fulfilled") {
    //   dispatch(setConfId(payload?.confId));

    //   const acceptResult = await settlePromise(
    //     voice.connect(token.value, {
    //       params: {
    //         To: `+${phoneNumber}`,
    //         uuId: payload?.confId,
    //         ClientId: _userData.userId,
    //         name: _userData.name,
    //         operatorId: _userData?.agentId,
    //         From: `+${payload?.customerNumber}`,
    //         accept: "true",
    //         callNotFromCampaign: "true",
    //         operatorName: _userData?.name,
    //       },
    //     })
    //   );
    //   console.log("acceptResult-acceptResult------", acceptResult);
    //   defaultStore.dispatch(showloader(false));
    //   if (
    //     acceptResult &&
    //     acceptResult.status == "fulfilled" &&
    //     callInviteEntity
    //   ) {
    //     const call = acceptResult.value;
    //     console.log("call0-00------", call);
    //     defaultStore.dispatch(handleCall({ call: call }));
    //     setTimeout(() => {
    //       navigationRef.navigate("Call", { callSid: payload?.confId });
    //     }, 2000);
    //   }
    // }
  };
  return null;
};

export default VoipIncoming;
