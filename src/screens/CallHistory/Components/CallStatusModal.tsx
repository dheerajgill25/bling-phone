import React, { useState } from "react";
import { View, Text } from "react-native";
import AppModalDesign from "../../../components/AppModalDesign";
import AppButton from "../../../components/UI/AppButton";
import { AppColor } from "../../../theme/AppColor";
import { LocalStorage } from "../../../util/LocalStorage";

import FrameCallPhone from "../../../../assets/Svgs/FrameCallPhone.svg";
import GroupWorningRed from "../../../../assets/Svgs/GroupWorningRed.svg";
import Take_Rest_Modal_Icn from "../../../../assets/Svgs/take-rest-modal-icn.svg";

interface CallStatusModalProps {
  contact: {
    callType: string;
    checked: boolean;
    clientId: number;
    conferenceId: string;
    customerName: string | null;
    customerNumber: string;
    endTime: string;
    operatorId: number;
    recordUrl: string | null;
    startTime: string;
    toNumber: string;
  };
  navigation: any;
  visible: boolean;
  setVisible: (v: boolean) => void;
  callRecordAdded?: boolean;
  callRecordFilled?: boolean;
  refreshList?: () => void;
}

const CallStatusModal: React.FC<CallStatusModalProps> = ({
  contact,
  navigation,
  visible,
  setVisible,
  callRecordAdded = false,
  callRecordFilled = false,
  refreshList,
}) => {
  const [dangerVisible, setDangerVisible] = useState(false);
  const [deletedVisible, setDeletedVisible] = useState(false);
  const [savedVisible, setSavedVisible] = useState(false);

  const resetAll = () => {
    setVisible(false);
    setDangerVisible(false);
    setDeletedVisible(false);
    setSavedVisible(false);
    if (refreshList) refreshList();
  };
  const handleDeleteCallLog = async () => {
    try {
      await LocalStorage.removeItem(`call_record_${contact.conferenceId}`);
      setDangerVisible(false);
      setDeletedVisible(true);
    } catch (e) {
      // error handling here if needed
    }
  };
  const handleKeepCancelled = async () => {
    try {
      const storageKey = `call_record_${contact.conferenceId}`;
      const storedRecord = await LocalStorage.getItem(storageKey);
      const updatedRecord = storedRecord
        ? { ...storedRecord, cancelled: true, callType: "cancelled_call" }
        : { ...contact, cancelled: true, callType: "cancelled_call" };
      await LocalStorage.setItem(storageKey, updatedRecord);

      setDangerVisible(false);
      setSavedVisible(true);
    } catch (e) {
      console.error("Error saving cancelled call:", e);
    }
  };
  return (
    <>
      {!dangerVisible && (
        <AppModalDesign
          visible={visible}
          SvgIcon={FrameCallPhone}
          imageHeight={100}
          imageWidth={100}
          title="Call verification"
          message="Did this call actually happen?"
          subMessage="This helps maintain accurate call records."
          onRequestClose={resetAll}
          buttons={
            <View style={{ gap: 10 }}>
              <AppButton
                label="Yes, call happened"
                variant="fill"
                onPress={async () => {
                  resetAll();
                  // If this is an incomplete call record, use stored data
                  if (callRecordAdded && !callRecordFilled) {
                    const storageKey = `call_record_${contact.conferenceId}`;
                    const storedRecord = await LocalStorage.getItem(storageKey);
                    if (storedRecord) {
                      navigation.navigate("EditCallInfo", {
                        data: storedRecord,
                      });
                      return;
                    }
                  }
                  // Otherwise use contact data
                  navigation.navigate("EditCallInfo", { data: { ...contact } });
                }}
                width="100%"
                textStyle={{ color: AppColor.white }}
              />
              <AppButton
                label="No, call not happened"
                variant="outline"
                onPress={() => {
                  setVisible(false);
                  setDangerVisible(true);
                }}
                width="100%"
              />
            </View>
          }
        />
      )}

      {!deletedVisible && !savedVisible && dangerVisible && (
        <AppModalDesign
          visible={dangerVisible}
          SvgIcon={GroupWorningRed}
          imageHeight={100}
          imageWidth={100}
          title="Delete call logs?"
          message="This will permanently remove this call from your history."
          subMessage="This action cannot be undone."
          onRequestClose={resetAll}
          buttons={
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <AppButton
                label="Delete"
                variant="fill"
                onPress={() => {
                  handleDeleteCallLog();
                }}
                width="47%"
                buttonStyle={{ backgroundColor: AppColor.SunsetOrange }}
                textStyle={{ color: AppColor.white }}
              />
              <AppButton
                label="Keep it!"
                variant="outline"
                onPress={() => {
                  handleKeepCancelled();
                }}
                buttonStyle={{ borderColor: AppColor.Charcoal }}
                textStyle={{ color: AppColor.Charcoal }}
                width="47%"
              />
            </View>
          }
        />
      )}

      {deletedVisible && (
        <AppModalDesign
          visible={deletedVisible}
          // imageSource={require("../../../../assets/new/take-rest-modal-icn.png")}
          SvgIcon={Take_Rest_Modal_Icn}
          imageHeight={60}
          imageWidth={60}
          title="Deleted"
          message="Call log has been removed successfully."
          showCloseIcon={false}
          onRequestClose={resetAll}
          buttons={
            <AppButton
              label="Close"
              variant="fill"
              onPress={resetAll}
              width="100%"
              textStyle={{ color: AppColor.white }}
            />
          }
        />
      )}

      {savedVisible && (
        <AppModalDesign
          visible={savedVisible}
          SvgIcon={Take_Rest_Modal_Icn}
          imageHeight={60}
          imageWidth={60}
          title="Saved"
          message="Call log has been saved as cancelled call."
          showCloseIcon={false}
          onRequestClose={resetAll}
          buttons={
            <AppButton
              label="Close"
              variant="fill"
              onPress={resetAll}
              width="100%"
              textStyle={{ color: AppColor.white }}
            />
          }
        />
      )}
    </>
  );
};

export default CallStatusModal;
