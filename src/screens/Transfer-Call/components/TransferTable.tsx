import React, { useEffect, useState } from "react";
import { FlatList, View, StyleSheet, TouchableOpacity } from "react-native";
import {
  ITransferlist,
  setCallFromTable,
  setConfirmationModal,
  setOwnNumberPushed,
  setTransferCallInfo,
} from "../../../store/transfer";
import AppText from "../../../components/UI/AppText";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import { formatPhoneNumber, generateUUID } from "../../../util/behavior";
import CallIcon from "./icons/Call-icon";
import Icon from "react-native-vector-icons/Ionicons";
import AddUserModal from "./AddCustomer";
import { getUserData } from "../../../util/customers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import useTransfer from "../hook/useTransfer";
import { navigationRef } from "../../../util/navigation";
import ActiveCallIcon from "./icons/ActiveCallIcon";
import { showToast } from "../../../store/toast";
import { AppColor } from "../../../theme/AppColor";

const TransferTable: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const userData = useSelector((state: State) => state.appUser.userData);
  const [selectedCallData, setSelectedCallData] = useState<ITransferlist>(
    {} as ITransferlist
  );
  const callReceipt = useSelector((state: State) => state.appUser.callReceipt);
  const outgoingNumber = useSelector(
    (state: State) => state.appUser.outgoingNumber
  );
  const conferenceId = useSelector(
    (state: State) => state.appUser.conferenceId
  );
  const { doTransferCall } = useTransfer();
  const transferList = useSelector(
    (state: State) => state.transferListSlice.transferList
  );

  const transferCallInfo = useSelector(
    (state: State) => state.transferListSlice.transferCallInfo
  );
  const ownNumberPushed = useSelector(
    (state: State) => state.transferListSlice.ownNumberPushed
  );
  const getPayload = async () => {
    const _payload = await AsyncStorage.getItem("payload");
    const payload = JSON.parse(String(_payload));
    return payload;
  };

  const makeCall = async () => {
    const item = selectedCallData;
    const user = await getUserData();
    const payload = await getPayload();
    let request = {
      confId: payload?.confId,
      To: item?.toNumber,
      blingNumber: userData?.phoneNumber,
      clientId: user?.userId,
      outgoing: false,
      callerId: null,
      session: user?.token,
      id: user?.agentId,
    };
    doTransferCall(request).then((response) => {
      if (response) {
        appDispatch(
          setTransferCallInfo({
            response: {
              uuid: response,
              name: item?.personName,
              To: item?.toNumber,
              number: userData?.phoneNumber,
              clientId: user?.userId,
            },
            transferred: true,
          })
        );
        appDispatch(setCallFromTable(false));
        if (!ownNumberPushed) {
          setTransferCallForMe();
        }
        navigationRef.current?.goBack();
      }
    });
  };

  const setTransferCallForMe = async () => {
    const user = await getUserData();
    const payload = await getPayload();
    appDispatch(
      setTransferCallInfo({
        response: {
          uuid: payload?.confId || conferenceId,
          name: callReceipt?.phoneNumber || outgoingNumber,
          To: callReceipt?.phoneNumber || outgoingNumber,
          number: userData?.phoneNumber,
          clientId: user?.userId,
        },
        transferred: true,
      })
    );
    appDispatch(setOwnNumberPushed(true));
  };
  const handleCall = async (number: string) => {
    if (transferCallInfo && transferCallInfo?.length >= 7) {
      appDispatch(showToast({ visible: true, message: "Call room is full" }));
      return;
    }
    const user = await getUserData();
    const payload = await getPayload();
    let request = {
      confId: payload?.confId,
      To: number,
      blingNumber: userData?.phoneNumber,
      clientId: user?.userId,
      outgoing: false,
      callerId: null,
      session: user?.token,
      id: user?.agentId,
    };
    doTransferCall(request).then((response) => {
      if (response) {
        appDispatch(
          setTransferCallInfo({
            response: {
              uuid: response,
              name: "Unknown",
              To: number,
              number: userData?.phoneNumber,
              //TODO
              clientId: "",
            },
            transferred: true,
          })
        );
        appDispatch(setCallFromTable(false));
        if (!ownNumberPushed) {
          setTransferCallForMe();
        }
        navigationRef.current?.goBack();
      }
    });
  };
  const renderItem = ({ item }: { item: ITransferlist }) => {
    const isTransffered = transferCallInfo?.some(
      (element) => element?.response?.To === item.toNumber
    );
    return (
      <TouchableOpacity
        onPress={() => {
          setSelectedCallData(item);
          appDispatch(setConfirmationModal(true));
          appDispatch(setCallFromTable(true));
          setShowModal(true);
        }}
        activeOpacity={0.6}
        style={styles.row}
      >
        <View style={styles.leftRow}>
          {!isTransffered ? <CallIcon /> : <ActiveCallIcon />}
          <AppText style={[styles.cell, { color: AppColor.Charcoal }]}>
            {formatPhoneNumber(item.toNumber as any)}
          </AppText>
        </View>

        <AppText style={[styles.cell, { textAlign: "right" }]}>
          {item.personName}
        </AppText>
      </TouchableOpacity>
    );
  };
  return (
    <View style={styles.container}>
      <View style={styles.headingWrap}>
        <AppText>Transfer Live Call</AppText>
        <TouchableOpacity onPress={() => setShowModal(true)}>
          <Icon name="add-circle-outline" color={AppColor.black} size={20} />
        </TouchableOpacity>
      </View>
      <FlatList
        data={transferList}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <>
            <View style={styles.noResult}>
              <AppText style={styles.noResultText}>No Results</AppText>
              <AppText style={styles.noResultTextDescription}>
                There were no results found.
              </AppText>
            </View>
          </>
        }
      />
      {showModal && (
        <AddUserModal
          isVisible={showModal}
          onClose={() => setShowModal(false)}
          onChangeText={(text) => handleCall(text)}
          makeCall={() => makeCall()}
        />
      )}
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 20,
  },
  header: {
    flexDirection: "row",
    backgroundColor: AppColor.grayF1,
    padding: 10,
    borderRadius: 10,
  },
  headerText: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.lightBorder,
    alignItems: "center",
  },
  cell: {
    flex: 1,
    padding: 2,
    fontSize: 15,
  },
  noResult: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  noResultText: {
    fontSize: 16,
    color: AppColor.Charcoal,
  },
  noResultTextDescription: {
    fontSize: 13,
    color: AppColor.Charcoal,
  },
  leftRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  headingWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingHorizontal: 10,
  },
});

export default TransferTable;
