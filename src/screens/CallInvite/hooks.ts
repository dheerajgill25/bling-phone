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
type HookReturnValue = {
  callInviteEntity?: CallInviteEntity;
  handleAccept: () => Promise<void>;
  handleReject: () => Promise<void>;
};

export const useCallInvite = (): HookReturnValue => {
  const dispatch = useTypedDispatch();
  const navigation = useNavigation<StackNavigationProp<"Incoming Call">>();
  const queueDialog = useSelector((state: State) => state.appUser.queueDialog)
  const user = useSelector((state: State) => state.user);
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
    appDispatch(setQueueDialog(false))
    if (callInviteEntity?.id) {
      await dispatch(acceptCallInvite({ id: callInviteEntity.id }));
      navigation.navigate("Call", {});
    }
  }, [callInviteEntity, dispatch, navigation]);

  const handleReject = React.useCallback(async () => {
    if (callInviteEntity?.id) {
      //@ts-ignore
      const userId = user.userId as string;
      appDispatch(setQueueDialog(false))
      const response = await settlePromise(
        auth.rejectCall(userId, callInviteEntity.info.callSid)
      );
      await dispatch(rejectCallInvite({ id: callInviteEntity.id }));
      navigationRef.current?.navigate("Drawer", { screen: "App" });
    }
  }, [callInviteEntity, dispatch, navigation]);
  console.log(queueDialog);

  React.useEffect(() => {
    if (typeof callInviteEntity !== "undefined") {
      return;
    }
    if (!queueDialog) {
      navigation.goBack();
    } else {
      appDispatch(setQueueDialog(false))
    }
  }, [callInviteEntity, navigation, queueDialog]);

  return {
    callInviteEntity,
    handleAccept,
    handleReject,
  };
};
