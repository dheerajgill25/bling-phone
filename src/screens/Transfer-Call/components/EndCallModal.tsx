import React, { useEffect, useState } from "react";
import {
  View,
  Modal,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import AppText from "../../../components/UI/AppText";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import CallFill from "./icons/CallFill";
import { removeTransferCallInfo } from "../../../store/transfer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import useTransfer from "../hook/useTransfer";
import { getUserData } from "../../../util/customers";
import { ICallReceipt } from "../../../store/appUser";
import useActiveCallScreen from "../../ActiveCall/hooks";
import { callMap } from "../../../util/voice";
import { navigationRef } from "../../../util/navigation";
import Icon from "react-native-vector-icons/Ionicons"
import { AppColor } from "../../../theme";
import RNCallKeep from "react-native-callkeep";
const EndCallModal: React.FC<{
  setModalVisible: () => void;
  modalVisible: boolean;
  callReceipt: ICallReceipt;
}> = ({ setModalVisible, modalVisible, callReceipt }) => {
  const getPayload = async () => {
    const _payload = await AsyncStorage.getItem("payload");
    const payload = JSON.parse(String(_payload));
    return payload;
  };
  const { endTransferCall, endTransferCallForMe } = useTransfer();
  const userData = useSelector((state: State) => state.appUser.userData);

  const {
    button: { hangup },
    activeCall,
  } = useActiveCallScreen(undefined);

  const transferCallInfo = useSelector(
    (state: State) => state.transferListSlice.transferCallInfo
  );
  const outgoing = useSelector(
    (state: State) => state.transferListSlice.outgoing
  );
  const handleEndCall = async (option: any) => {
    const payload = await getPayload();
    appDispatch(removeTransferCallInfo(option?.response?.uuid));
    let request = {
      confId: payload?.confId,
      CallUUID: option?.response?.uuid,
      number: option?.response?.To,
      endCallTransfer: true,
      clientId: option?.response?.clientId,
    };
    endTransferCall(request);
    setModalVisible();
  };
  const handleEndCallForMe = async (option: any) => {
    const payload = await getPayload();
    const user = await getUserData();
    appDispatch(removeTransferCallInfo(option?.response?.uuid));
    let request = {
      clientId: user?.userId,
      mainClientId: user?.userId,
      operatorId: user?.agentId,
      confId: payload?.confId,
      operatorName: user?.name,
      email: user?.email,
      Caller: userData?.phoneNumber,
      Called: callReceipt.phoneNumber,
      taskSid: option.response?.uuid,
    };
    hangup.handle();
    endTransferCallForMe(request, outgoing);
    setModalVisible();
    const call = callMap.get(String(activeCall?.id));
    call?.disconnect();
    RNCallKeep.endAllCalls()
    navigationRef.current?.navigate("App");
  };
  useEffect(() => {
    if (transferCallInfo && transferCallInfo.length == 0) {
      setModalVisible();
    }
  }, [transferCallInfo]);
  return (
    <View style={styles.container}>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible()}

      >
        <View style={styles.modalContainer}>

          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeIconn} onPress={() => setModalVisible()}>
              <Icon name="close-outline" size={20} color={AppColor.primary} />
            </TouchableOpacity>
            <CallFill />
            <View style={styles.endCallButton}>
              <AppText style={styles.endCallText}>End Call</AppText>
            </View>

            <FlatList
              data={transferCallInfo}
              renderItem={({ item, index }) => {
                return (
                  <>
                    <TouchableOpacity
                      style={styles.callBtnContainer}
                      key={`others-${index}`}
                      onPress={() => handleEndCall(item)}
                    >
                      <AppText style={styles.optionText}>
                        End Call for {item?.response?.name}
                      </AppText>
                    </TouchableOpacity>

                    {index === transferCallInfo?.length - 1 && (
                      <TouchableOpacity
                        style={styles.callBtnContainer}
                        key={`me-${index}`}
                        onPress={() => handleEndCallForMe(item)}
                      >
                        <AppText style={styles.optionText}>
                          End Call for me. Others will continue
                        </AppText>
                      </TouchableOpacity>
                    )}
                  </>
                );
              }}
              keyExtractor={(item, index) => index.toString()}
            />

          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: AppColor.white,
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  endCallButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 50,
    marginBottom: 20,
  },
  endCallText: {
    color: AppColor.dangerDark,
    fontWeight: "bold",
    fontSize: 18,
  },
  callBtnContainer: {
    backgroundColor: AppColor.ghostWhite,
    padding: 5,
    borderRadius: 10,
    width: "100%",
    marginBottom: 10,
  },
  optionText: {
    fontSize: 16,
    paddingVertical: 10,
    textAlign: "center",
  },
  closeIconn: {
    position: "absolute",
    right: 10,
    top: 10
  }
});

export default EndCallModal;
