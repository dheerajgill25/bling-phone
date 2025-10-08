import React, { useEffect, useState, Fragment, useMemo } from "react";
import { View, FlatList, StyleSheet, TouchableOpacity, Alert, Linking } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { ActivityIndicator } from "react-native-paper";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme/AppColor";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "../types";
import { formatCallHistoryTime, formatPhoneNumber } from "../../util/behavior";
import Icon from "react-native-vector-icons/Ionicons";
import MatIcon from "react-native-vector-icons/MaterialIcons";
import MatCIcon from "react-native-vector-icons/MaterialCommunityIcons";
import { Dispatch, State } from "../../store/app";
import { RecipientType } from "../../store/voice/call";
import { getAccessToken } from "../../store/voice/accessToken";
import { makeOutgoingCall as makeOutgoingCallAction } from "../../store/voice/call/outgoingCall";
import AppTextInput from "../../components/UI/AppTextInput";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface CallLog {
  id: string;
  customerNumber: string;
  customerName: string;
  callType: string;
  startTime: string;
}

export const getCallTypeColor = (callType: string) => {
  if (callType === "Missed Call" || callType === "reject_incoming_call") {
    return AppColor.error;
  } else if (callType === "incoming_call" || callType === "outgoing_call") {
    return AppColor.Charcoal;
  }
  return AppColor.Charcoal;
};

// Dummy data for 5 numbers
const DUMMY_CALL_DATA: CallLog[] = [
  {
    id: "dummy-1",
    customerNumber: "+918302283915",
    customerName: "Ayush Kumawat",
    callType: "outgoing_call",
    startTime: new Date().toISOString(),
  },
  {
    id: "dummy-2",
    customerNumber: "+9876543210",
    customerName: "Jane Smith",
    callType: "outgoing_call",
    startTime: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "dummy-3",
    customerNumber: "+1122334455",
    customerName: "Mike Johnson",
    callType: "Missed Call",
    startTime: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "dummy-4",
    customerNumber: "+5566778899",
    customerName: "Sarah Williams",
    callType: "incoming_call",
    startTime: new Date(Date.now() - 10800000).toISOString(),
  },
  {
    id: "dummy-5",
    customerNumber: "+9988776655",
    customerName: "David Brown",
    callType: "outgoing_call",
    startTime: new Date(Date.now() - 14400000).toISOString(),
  },
];

const CallHistoryScreen = () => {
  const navigation = useNavigation<StackNavigationProp>();
  const [searchQuery, setSearchQuery] = useState("");
  const [callList, setCallList] = useState<CallLog[]>(DUMMY_CALL_DATA);
  const [completedForms, setCompletedForms] = useState<Record<string, boolean>>({});
  const dispatch = useDispatch<Dispatch>();
  const isFocus = useIsFocused();

  // Load completed forms status from AsyncStorage
  const loadCompletedForms = async () => {
    try {
      const stored = await AsyncStorage.getItem("completedForms");
      if (stored) {
        setCompletedForms(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading completed forms:", error);
    }
  };

  useEffect(() => {
    setCallList(DUMMY_CALL_DATA);
    loadCompletedForms();
  }, [isFocus]);

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      const filteredData = DUMMY_CALL_DATA.filter(
        (ele) =>
          String(ele.customerNumber).includes(query) ||
          (ele.customerName &&
            ele.customerName.toLowerCase().includes(query.toLowerCase()))
      );
      setCallList(filteredData || []);
    } else {
      setCallList(DUMMY_CALL_DATA);
    }
  };

  const handlePress = (item: { to: string; recipientType: RecipientType }) => {
    const phoneNumber = item?.to?.trim();
    console.log("phoneNumber", phoneNumber);
    if (!phoneNumber) {
      Alert.alert("Error", "Phone number is missing");
      return;
    }

    const url = `tel:${phoneNumber}`;
    console.log("url", url);
    Linking.openURL(url).catch((err: Error) => {
      Alert.alert("Error", "Unable to open dial pad");
      console.error("Dial pad error:", err);
    });
  };

  const renderCallItem = ({ item }: { item: CallLog }) => (
    <View style={style.row}>  
      <TouchableOpacity
        onPress={() =>
          handlePress({ to: item?.customerNumber, recipientType: "number" })
        }
        style={style.callDetails}
      >
        <View style={style.iconWrap}>
          {item.callType === "Missed Call" && (
            <MatIcon name="call-missed" size={20} color={getCallTypeColor(item.callType)} />
          )}
          {item.callType === "incoming_call" && (
            <MatIcon name="call-received" size={20} color={getCallTypeColor(item.callType)} />
          )}
          {item.callType === "outgoing_call" && (
            <MatIcon name="call-made" size={20} color={getCallTypeColor(item.callType)} />
          )}
          {item.callType === "Voicemail" && (
            <MatCIcon name="voicemail" size={20} color={getCallTypeColor(item.callType)} />
          )}
        </View>
        <View style={style.callDetailsWrap}>
          {!!item.customerName && (
            <AppText style={style.customerName}>{item.customerName}</AppText>
          )}
          <AppText style={style.phoneNumber}>{formatPhoneNumber(item.customerNumber)}</AppText>
        </View>
      </TouchableOpacity>
      <View style={style.timeAndActionGroup}>
        <View style={style.timeContainer}>
          <AppText style={style.time}>{formatCallHistoryTime(item.startTime)}</AppText>
        </View>
        {/* Show only one icon: info icon if completed, edit icon if not */}
        <TouchableOpacity
          onPress={() => navigation.navigate("EditCallInfo", { data: item })}
          style={style.actionIcon}
          activeOpacity={0.7}
        >
          {completedForms[item.id] ? (
            <Icon name="information-circle-outline" size={26} color={AppColor.primary} />
          ) : (
            <Icon name="create-outline" size={26} color={AppColor.Charcoal} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const memoizedCallList = useMemo(() => callList, [callList]);

  return (
    <View style={style.container}>
      <AppTextInput
        placeholder="Search"
        value={searchQuery}
        onChangeText={onChangeSearch}
        style={style.textInput}
      />
      <FlatList
        data={memoizedCallList}
        keyExtractor={(item) => item.id.toString()}
        bounces={false}
        showsVerticalScrollIndicator={false}
        renderItem={renderCallItem}
        ListEmptyComponent={
          <View style={style.noResult}>
            <AppText style={style.noResultText}>No Results</AppText>
            <AppText style={style.noResultTextDescription}>
              There were no results found.
            </AppText>
          </View>
        }
      />
    </View>
  );
};

export default CallHistoryScreen;

const style = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: AppColor.white,
  },
  textInput: {
    color: AppColor.black,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.lightBorder,
  },
  timeAndActionGroup: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  timeContainer: {
    width: 50,
  },
  time: {
    fontSize: 12,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  callDetails: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    color: AppColor.Charcoal,
    marginBottom: 2,
  },
  phoneNumber: {
    fontSize: 14,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  actionIcon: {
    padding: 5,
  },
  iconWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
  },
  callDetailsWrap: {
    flexDirection: "column",
    gap: 2,
  },
  noResult: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 50,
  },
  noResultText: {
    fontSize: 16,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  },
  noResultTextDescription: {
    fontSize: 13,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
});
