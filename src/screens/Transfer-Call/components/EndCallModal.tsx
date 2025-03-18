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

const EndCallModal: React.FC<{
  setModalVisible: () => void;
  modalVisible: boolean;
}> = ({ setModalVisible, modalVisible }) => {
  const getPayload = async () => {
    const _payload = await AsyncStorage.getItem("payload");
    const payload = JSON.parse(String(_payload));
    return payload;
  };
  const { endTransferCall, endTransferCallForMe } = useTransfer();
  const userData = useSelector((state: State) => state.appUser.userData);

  const transferCallInfo = useSelector(
    (state: State) => state.transferListSlice.transferCallInfo
  );
  const handleEndCall = async (option: any) => {
    const payload = await getPayload();
    const user = await getUserData();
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
  const handleEndCallForMe = async () => {
    const payload = await getPayload();
    const user = await getUserData();
    let request = {
      clientId: user?.userId,
      operatorId: user?.agentId,
      confId: payload?.confId,
      operatorName: user?.name,
    };
    endTransferCallForMe(request);
    setModalVisible();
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
            <CallFill />
            <View style={styles.endCallButton}>
              <AppText style={styles.endCallText}>End Call</AppText>
            </View>
            <TouchableOpacity
              style={styles.callBtnContainer}
              onPress={() => handleEndCallForMe()}
            >
              <AppText style={styles.optionText}>
                End Call for me. Others will continue
              </AppText>
            </TouchableOpacity>
            <FlatList
              data={transferCallInfo}
              renderItem={({ item }) => {
                return (
                  <TouchableOpacity
                    style={styles.callBtnContainer}
                    key={item?.response?.uuid}
                    onPress={() => handleEndCall(item)}
                  >
                    <AppText style={styles.optionText}>
                      End Call for {item?.response?.name}
                    </AppText>
                  </TouchableOpacity>
                );
              }}
              keyExtractor={(item) => item?.response?.uuid?.toString()}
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
    backgroundColor: "white",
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
    color: "#C14242",
    fontWeight: "bold",
    fontSize: 18,
  },
  callBtnContainer: {
    backgroundColor: "#FAF9FF",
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
});

export default EndCallModal;
