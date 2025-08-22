import { View, StyleSheet, Image } from "react-native";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { State, defaultStore } from "../../store/app";
import { FlatList } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import { AppColor } from "../../theme/AppColor";
import Button from "../../components/Button";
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
  setDigits,
  setHasAccept,
  setQueueDialog,
  setRemoveMultipleCallInvity,
} from "../../store/appUser";
import { navigationRef } from "../../util/navigation";
import { settlePromise } from "../../util/settlePromise";
import { auth } from "../../util/auth";
import AppText from "../../components/UI/AppText";
import AsyncStorage from "@react-native-async-storage/async-storage";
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

const MultipleCallInvite = () => {
  const dispatch = useDispatch();
  const callInvites = useSelector((state: State) => state.appUser.callInvites);
  const userData = useSelector((state: State) => state.appUser.userData);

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
  const handleAccept = async (item: any) => {
    if (item.type === "queue") {
      hangup.handle();
      setTimeout(() => getCurrentCall(item), 500);
    } else {
      setTimeout(() => getCurrentCall(item), 500);
    }
  };
  const getCurrentCall = (item: any) => {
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
        const userId = _userData.userId as string;
        const response = await settlePromise(
          auth.rejectCall(callInviteEntity.info.callSid,userData.client.id)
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
    backgroundColor: AppColor.white ,
  },
  logo: {
    maxWidth: "40%",
  },

  userContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: AppColor.greyCCC,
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
    color: AppColor.gray666,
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
    color: AppColor.black,
    fontSize: 10,
    marginVertical: 1,
    opacity: 0.5,
  },
});
