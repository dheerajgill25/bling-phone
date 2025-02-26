import React, { useEffect } from "react";
import { View, StyleSheet, Image, FlatList } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";

// icons
import Icon from "react-native-vector-icons/FontAwesome";

// components
import { Button, AppText } from "../../components";

// helpers
import { AppColor } from "../../theme";
import { State, defaultStore } from "../../store/app";
import {
  CallInviteEntity,
  acceptCallInvite,
  rejectCallInvite,
  removeCallInvite,
} from "../../store/voice/call/callInvite";
import SoundRepo from "../../repo/SoundRepo";
import useActiveCallScreen from "../ActiveCall/hooks";
import {
  resetDigits,
  setCallReceipt,
  setDescreseIncomingCount,
  setHasAccept,
  setQueueDialog,
  setRemoveMultipleCallInvity,
} from "../../store/appUser";

import { navigationRef, settlePromise, auth } from "../../util";

import { sendDigitsActiveCall } from "../../store/voice/call/activeCall";
const MakeOutgoingCallSource = require("../../../assets/icons/make-call.png");
const HangupSource = require("../../../assets/icons/end-call.png");

interface UserItemProps {
  phoneNumber: string;
  onAccept?: () => void;
  onReject?: () => void;
  type?: string;
}

const UserItem: React.FC<UserItemProps> = ({
  phoneNumber,
  onAccept,
  onReject,
  type,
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
        <AppText style={styles.phoneNumber}>{phoneNumber}</AppText>
        <AppText style={styles.text}>
          Do you want Accept? if you Accept active call will be disconnect
        </AppText>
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

const MultipleCallInvite = (): React.JSX.Element => {
  //

  const dispatch = useDispatch();
  const callInvites = useSelector((state: State) => state.appUser.callInvites);

  const {
    button: { hangup },
  } = useActiveCallScreen();

  useEffect(() => {
    if (callInvites && callInvites.length == 0) {
      navigationRef.current?.navigate("App");
    }
  }, [callInvites]);

  useEffect(() => {
    dispatch(resetDigits());
    //@ts-ignore
    dispatch(sendDigitsActiveCall({ id: "", digits: "" }));
  }, []);

  const handleAccept = async (item: any): Promise<void> => {
    if (item.type === "queue") {
      hangup.handle();
      setTimeout(() => getCurrentCall(item), 500);
    } else {
      setTimeout(() => getCurrentCall(item), 500);
    }
  };

  const getCurrentCall = (item: any): void => {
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

  const handleReject = (item: any): void => {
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

    dispatch(setDescreseIncomingCount(1));
    handleRejectCall(item?.customerNumber, callInviteEntity);
  };

  const handleRejectCall = React.useCallback(
    async (
      phoneNumber: string,
      callInviteEntity: CallInviteEntity | undefined
    ) => {
      if (callInviteEntity?.id) {
        const _user = await AsyncStorage.getItem("loggedInUser");
        const _userData = JSON.parse(String(_user));

        const response = await settlePromise(
          auth.rejectCall(callInviteEntity.info.callSid)
        );

        dispatch(setRemoveMultipleCallInvity(phoneNumber));
        dispatch(setHasAccept(false));
        dispatch(setQueueDialog(false));
        dispatch(removeCallInvite(callInviteEntity.id));
        //@ts-ignore
        dispatch(rejectCallInvite({ id: callInviteEntity.id }));
      }
    },
    [dispatch]
  );

  return (
    <View style={styles.container} testID="multiple_call_invite">
      <FlatList
        data={callInvites}
        renderItem={({ item, index }) => (
          <UserItem
            phoneNumber={item?.customerNumber}
            type={item?.type}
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
    backgroundColor: "white",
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
  text: {
    color: "#000",
    fontSize: 10,
    marginVertical: 1,
    opacity: 0.5,
  },
});

export default MultipleCallInvite;
