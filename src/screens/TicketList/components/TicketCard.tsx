import React, { ReactNode, useCallback, useState } from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { AppColor, AppFontFamily } from "../../../theme";
import Entypo from "react-native-vector-icons/Entypo";
import AppText from "../../../components/UI/AppText";
import EyeIcon from "./icons/EyeIcon";
import BarIcon from "./icons/BarIcon";
import DownArrow from "./icons/DownArrow";
import UpArrow from "./icons/UpArrow";
import ArchiveModal from "./ArchiveModal";
import { useSelector } from "react-redux";
import { appDispatch, State } from "../../../store/app";
import {
  setSelectedTicketId,
  setShowArchiveModal,
} from "../../../store/ticket";
import useArchive from "../hook/useArchive";

const TicketCard = ({
  id,
  assigneeName,
  title,
  onPress,
  date,
  ticketStatus,
  priorityStatus,
  isArchive,
  fetchBlingTickets,
}: {
  id: number;
  assigneeName: string;
  title: string;
  onPress: () => void;
  date: string;
  ticketStatus: string;
  priorityStatus: string;
  isArchive: boolean;
  fetchBlingTickets: Function;
}) => {
  const { doArchiveTickets, loading } = useArchive();
  const { showArchiveModal, selectedTicketId } = useSelector(
    (state: State) => state.ticketSlice
  );
  const handleArchiveModalOpen = useCallback(() => {
    const newSelectedTicketId = selectedTicketId > 0 ? -1 : id;
    appDispatch(setSelectedTicketId(newSelectedTicketId));
    appDispatch(setShowArchiveModal(!showArchiveModal));
  }, [
    selectedTicketId,
    id,
    appDispatch,
    setSelectedTicketId,
    setShowArchiveModal,
  ]);
  const onArchive = useCallback(() => {
    doArchiveTickets(id, isArchive ? false : true, (success) => {
      if (success) {
        appDispatch(setSelectedTicketId(-1));
        appDispatch(setShowArchiveModal(false));
        fetchBlingTickets();
      }
    });
  }, [
    isArchive,
    doArchiveTickets,
    appDispatch,
    setSelectedTicketId,
    setShowArchiveModal,
    fetchBlingTickets,
  ]);
  const handleMoveToDetails = useCallback(() => {
    if (onPress) {
      onPress();
    }
    appDispatch(setSelectedTicketId(id));
    appDispatch(setShowArchiveModal(false));
  }, [onPress]);
  return (
    <TouchableOpacity style={styles.boxStyle} onPress={handleMoveToDetails}>
      <View style={styles.topLayer}>
        <View style={styles.eyeicon}>
          <EyeIcon />
        </View>
        <View style={styles.contentSection}>
          <AppText style={styles.text}>#{id}</AppText>
          <View style={styles.dots} />
          <AppText style={styles.text}>{assigneeName}</AppText>
          <View style={styles.dots} />
          <AppText style={styles.text}>{date}</AppText>
        </View>
        <TouchableOpacity
          onPress={handleArchiveModalOpen}
          style={styles.menuIcon}
        >
          <Entypo
            name="dots-three-vertical"
            size={16}
            color={AppColor.Charcoal}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.bottomLayer}>
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor:
                priorityStatus === "high"
                  ? AppColor.errorTranslucent
                  : priorityStatus === "low"
                  ? AppColor.successTranslucent
                  : priorityStatus === "medium"
                  ? AppColor.warningTranslucent
                  : "",
            },
          ]}
        >
          {priorityStatus === "high" && <UpArrow />}
          {priorityStatus === "low" && <DownArrow />}
          {priorityStatus === "medium" && <BarIcon />}
        </View>
        <View style={styles.middleContent}>
          <Text style={styles.ticketTitle}>{title}</Text>
          <View style={styles.contentSection}>
            <AppText style={styles.text}>{date}</AppText>
            <View style={styles.dots} />
            <AppText style={styles.text}>{ticketStatus}</AppText>
          </View>
        </View>
        <View style={styles.initialsBox}>
          <Text style={styles.initialText}>
            {assigneeName?.substring(0, 2)}
          </Text>
        </View>
      </View>
      {showArchiveModal && selectedTicketId == id && (
        <ArchiveModal
          title={!isArchive ? "Archive" : "UnArchive"}
          loading={loading}
          onPress={onArchive}
        />
      )}
    </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  boxStyle: {
    backgroundColor: AppColor.white,
    borderRadius: 10,
    padding: 20,
    paddingHorizontal: 15,
    shadowColor: AppColor.black,
    shadowOpacity: 1,
    shadowRadius: 1,
    elevation: 4,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    position: "relative",
  },
  topLayer: {
    flexDirection: "row",
    alignItems: "center",
  },
  contentSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 15,
    columnGap: 5,
  },
  dots: {
    width: 5,
    height: 5,
    borderRadius: 100,
    backgroundColor: AppColor.platinum,
  },
  text: {
    color: AppColor.Charcoal,
    fontSize: 12,
  },
  menuIcon: {
    marginLeft: "auto",
  },
  bottomLayer: {
    flexDirection: "row",
    paddingTop: 20,
  },
  iconContainer: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 5,
  },
  eyeicon: {
    alignItems: "center",
    justifyContent: "center",
    width: 20,
    top: 1,
  },
  middleContent: {
    flex: 1,
    paddingRight: 30,
  },
  ticketTitle: {
    fontSize: 14,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    paddingLeft: 15,
    paddingBottom: 10,
  },
  initialsBox: {
    marginLeft: "auto",
    backgroundColor: AppColor.blueTextLink,
    alignItems: "center",
    justifyContent: "center",
    width: 25,
    height: 25,
    borderRadius: 100,
    marginTop: "auto",
  },
  initialText: {
    color: AppColor.white,
    fontSize: 10,
    fontFamily: AppFontFamily.INTER_BOLD,
    textTransform: "uppercase",
  },
});
export default TicketCard;
