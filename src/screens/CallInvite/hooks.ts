import { useNavigation } from "@react-navigation/native";
import React from "react";
import { useSelector } from "react-redux";
import { appDispatch, type State } from "../../store/app";
import { useTypedDispatch } from "../../store/common";
import {
  acceptCallInvite,
  type CallInviteEntity,
  rejectCallInvite,
} from "../../store/voice/call/callInvite";
import { StackNavigationProp } from "../types";
import { callInviteMap } from "../../util/voice";
import SoundRepo from "../../repo/SoundRepo";
import { setConfId } from "../../store/voice/call/activeCall";
import { setCallHold, setQueueDialog } from "../../store/appUser";
import { settlePromise } from "../../util/settlePromise";
import { auth } from "../../util/auth";
import { navigationRef } from "../../util/navigation";
import useActiveCallScreen from "../ActiveCall/hooks";
type HookReturnValue = {
  callInviteEntity?: CallInviteEntity;
  handleAccept: () => Promise<void>;
  handleReject: () => Promise<void>;
};

export const useCallInvite = (): HookReturnValue => {
  const dispatch = useTypedDispatch();
  const navigation = useNavigation<StackNavigationProp<"Incoming Call">>();
  const user = useSelector((state: State) => state.user);
  const {
    button: { hangup },
  } = useActiveCallScreen();

  // Get the first incoming call invite.
  const callInviteEntity: CallInviteEntity | undefined = useSelector(
    (state: State) => {
      if (state.voice.call.callInvite.ids.length === 0) {
        return undefined;
      }
      const [id] = state.voice.call.callInvite.ids;
      return state.voice.call.callInvite.entities[id];
    }
  );
  const handleAccept = React.useCallback(async () => {
    SoundRepo.stop();
    hangup.handle()
    if (callInviteEntity?.id) {
      await dispatch(acceptCallInvite({ id: callInviteEntity.id }));
      dispatch(setQueueDialog(false))
      navigation.navigate("Call", {});
    }
  }, [callInviteEntity, dispatch, navigation]);

  const handleReject = React.useCallback(async () => {
    if (callInviteEntity?.id) {
      //@ts-ignore
      const userId = user.userId as string;
      const response = await settlePromise(
        auth.rejectCall(userId, callInviteEntity.info.callSid)
      );
      dispatch(setQueueDialog(false))
      await dispatch(rejectCallInvite({ id: callInviteEntity.id }));
      //@ts-ignore
      navigationRef.current?.navigate("Drawer", { screen: "App" });
    }
  }, [callInviteEntity, dispatch, navigation]);
  React.useEffect(() => {
    if (typeof callInviteEntity !== "undefined") {
      return;
    }
    navigation.goBack();
  }, [callInviteEntity, navigation]);

  return {
    callInviteEntity,
    handleAccept,
    handleReject,
  };
};
