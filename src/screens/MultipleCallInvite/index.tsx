import { View, Text, StyleSheet, Image } from "react-native";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { State, defaultStore } from "../../store/app";
import { FlatList } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import { AppColor } from "../../theme/AppColor";
import Button from "../../components/Button";
import { CallInvite } from "@twilio/voice-react-native-sdk";
import {
  CallInviteEntity,
  acceptCallInvite,
  receiveCallInvite,
  receiveMultipleCallInvite,
  rejectCallInvite,
  removeCallInvite,
} from "../../store/voice/call/callInvite";
import SoundRepo from "../../repo/SoundRepo";
import useActiveCallScreen from "../ActiveCall/hooks";
import {
  setCallReceipt,
  setDescreseIncomingCount,
  setHasAccept,
  setQueueDialog,
  setRemoveMultipleCallInvity,
} from "../../store/appUser";
import { navigationRef } from "../../util/navigation";
import { settlePromise } from "../../util/settlePromise";
import { auth } from "../../util/auth";
import { callInviteMap } from "../../util/voice";
const MakeOutgoingCallSource = require("../../../assets/icons/make-call.png");
const HangupSource = require("../../../assets/icons/end-call.png");
interface UserItemProps {
  phoneNumber: string;
  onAccept?: () => void;
  onReject?: () => void;
}
const UserItem: React.FC<UserItemProps> = ({
  phoneNumber,
  onAccept,
  onReject,
}) => {
  return (
    <View style={styles.userContainer}>
      <Icon
        name="user"
        size={30}
        color={AppColor.primary}
        style={styles.userIcon}
      />
      <View style={styles.textContainer}>
        <Text style={styles.phoneNumber}>{phoneNumber}</Text>
      </View>
      <View style={styles.buttonsContainer}>
        <Button
          accessibilityLabel="make call"
          size={60}
          onPress={onAccept}
          testID="call_button"
        >
          <Image
            source={MakeOutgoingCallSource}
            resizeMode="contain"
            style={styles.outgoingImg}
          />
        </Button>
        <Button
          accessibilityLabel="make call"
          size={60}
          onPress={onReject}
          testID="call_button"
        >
          <Image
            source={HangupSource}
            resizeMode="contain"
            style={styles.outgoingImg}
          />
        </Button>
      </View>
    </View>
  );
};

const MultipleCallInvite = () => {
  const dispatch = useDispatch();
  const callInvites = useSelector((state: State) => state.appUser.callInvites);

  const {
    button: { hangup },
  } = useActiveCallScreen();

  const handleAccept = async (item: any) => {
    const callSid = item?.confId;

    const callInviteEntities =
      defaultStore.getState().voice.call.callInvite.entities;
    const callInviteEntity = Object.values(callInviteEntities).find(
      (entity) => {
        if (typeof entity === "undefined") {
          return false;
        }
        return entity.info.callSid === callSid;
      }
    );
    if (typeof callInviteEntity === "undefined") {
      return;
    }

    handleAcceptCall(item?.customerNumber, callInviteEntity);
  };

  const handleAcceptCall = React.useCallback(
    async (
      phoneNumber: string,
      callInviteEntity: CallInviteEntity | undefined
    ) => {
      SoundRepo.stop();
      hangup.handle();
      if (callInviteEntity?.id) {
        //@ts-ignore
        dispatch(acceptCallInvite({ id: callInviteEntity?.id }));
        dispatch(setQueueDialog(false));
        dispatch(setHasAccept(true));
        dispatch(setDescreseIncomingCount(1));
        dispatch(setRemoveMultipleCallInvity(phoneNumber));
        dispatch(
          setCallReceipt({
            phoneNumber: String(phoneNumber),
            name: "",
          })
        );
        navigationRef.current?.navigate("Call", {});
      }
    },
    [dispatch]
  );
  const handleRejectCall = React.useCallback(
    async (
      phoneNumber: string,
      callInviteEntity: CallInviteEntity | undefined
    ) => {
      if (callInviteEntity?.id) {
        //@ts-ignore
        const userId = user.userId as string;
        const response = await settlePromise(
          auth.rejectCall(userId, callInviteEntity.info.callSid)
        );
        dispatch(setRemoveMultipleCallInvity(phoneNumber));
        dispatch(setHasAccept(false));
        dispatch(setQueueDialog(false));
        //@ts-ignore
        dispatch(rejectCallInvite({ id: callInviteEntity.id }));
      }
    },
    [dispatch]
  );
  const handleReject = (item: any) => {
    const callSid = item?.confId;

    const callInviteEntities =
      defaultStore.getState().voice.call.callInvite.entities;
    const callInviteEntity = Object.values(callInviteEntities).find(
      (entity) => {
        if (typeof entity === "undefined") {
          return false;
        }
        return entity.info.callSid === callSid;
      }
    );
    if (typeof callInviteEntity === "undefined") {
      return;
    }
    console.log("callInviteEntity", callInviteEntity);

    handleRejectCall(item?.customerNumber, callInviteEntity);
  };
  return (
    <View style={styles.container} testID="multiple_call_invite">
      <FlatList
        data={callInvites}
        renderItem={({ item, index }) => (
          <UserItem
            phoneNumber={item?.customerNumber}
            onAccept={() => {
              handleAccept(item);
            }}
            onReject={() => {
              handleReject(item);
            }}
          />
        )}
        keyExtractor={(_, index) => index.toString()}
      />
    </View>
  );
};

export default MultipleCallInvite;

const styles = StyleSheet.create({
  buttonContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-around",
    alignSelf: "stretch",
  },
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    paddingHorizontal: 15,
  },
  logo: {
    maxWidth: "40%",
  },

  userContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  userIcon: {
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  phoneNumber: {
    fontSize: 14,
    color: "#666",
  },
  buttonsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  outgoingImg: {
    maxHeight: 50,
    width: 50,
  },
});
