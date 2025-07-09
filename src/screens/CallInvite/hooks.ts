import { useNavigation } from "@react-navigation/native";
import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { appDispatch, type State } from "../../store/app";
import { useTypedDispatch } from "../../store/common";
import {
  acceptCallInvite,
  type CallInviteEntity,
  rejectCallInvite,
} from "../../store/voice/call/callInvite";
import { StackNavigationProp } from "../types";
import SoundRepo from "../../repo/SoundRepo";
import {
  setDescreseIncomingCount,
  setHasAccept,
  setQueueDialog,
  setRemoveMultipleCallInvity,
} from "../../store/appUser";
import { settlePromise } from "../../util/settlePromise";
import { auth } from "../../util/auth";
import { navigationRef } from "../../util/navigation";
import useActiveCallScreen from "../ActiveCall/hooks";
import RNCallKeep from "react-native-callkeep";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { showAlert } from "../../components/Alert";
import useUUID from "../../hooks/useUUID";
import { showToast } from "../../store/toast";
type HookReturnValue = {
  callInviteEntity?: CallInviteEntity;
  handleAccept: () => Promise<void>;
  handleReject: () => Promise<void>;
};

export const useCallInvite = (): HookReturnValue => {
  const dispatch = useTypedDispatch();
  const { uuid, loading, fetchUUID } = useUUID();
  const navigation = useNavigation<StackNavigationProp<"Incoming Call">>();
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData);
  const callReceipt = useSelector((state: State) => state.appUser.callReceipt);
  const {
    button: { hangup },
  } = useActiveCallScreen();
  useEffect(() => {
    fetchUUID();
  }, []);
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
    const isMissed = await AsyncStorage.getItem("missedCall");
    if (isMissed !== "true") {
      console.log("callReceipt?.phoneNumber", callReceipt?.phoneNumber);
      SoundRepo.stop();
      hangup.handle();
      if (callInviteEntity?.id) {
        await dispatch(acceptCallInvite({ id: callInviteEntity.id }));
        dispatch(setQueueDialog(false));
        dispatch(setHasAccept(true));
        dispatch(setDescreseIncomingCount(1));
        dispatch(setRemoveMultipleCallInvity(callReceipt?.phoneNumber));
        navigation.navigate("Call", {});
      }
    } else {
      appDispatch(
        showToast({ message: "Call ended from Panel", visible: true })
      );
      if (uuid) {
        RNCallKeep.reportEndCallWithUUID(String(uuid), 6);
      }
      RNCallKeep.endAllCalls();
      RNCallKeep.rejectCall(String(uuid));

      AsyncStorage.setItem("missedCall", "false");
      //@ts-ignore
      navigationRef.current?.navigate("Drawer", { screen: "App" });
    }
  }, [callInviteEntity, dispatch, navigation, uuid, callReceipt]);

  const handleReject = React.useCallback(async () => {
    if (callInviteEntity?.id) {
      const response = await settlePromise(
        auth.rejectCall(callInviteEntity.info.callSid, userData.client.id)
      );
      dispatch(setRemoveMultipleCallInvity(callReceipt?.phoneNumber));
      dispatch(setHasAccept(false));
      dispatch(setQueueDialog(false));
      await dispatch(rejectCallInvite({ id: callInviteEntity.id }));
      //@ts-ignore
      navigationRef.current?.navigate("Drawer", { screen: "App" });
    }
  }, [callInviteEntity, dispatch, navigation, callReceipt]);
  React.useEffect(() => {
    if (typeof callInviteEntity !== "undefined") {
      return;
    }
    if (navigation.canGoBack()) navigation.goBack();
  }, [callInviteEntity, navigation]);

  return {
    callInviteEntity,
    handleAccept,
    handleReject,
  };
};
