import React, { useEffect, useState, useMemo } from "react";
import { View, FlatList, StyleSheet, TouchableOpacity, Alert, Linking, AppState } from "react-native";
import { useDispatch, useSelector } from "react-redux";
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
import AppTextInput from "../../components/UI/AppTextInput";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface CallLog {
  id: string;
  customerNumber: string;
  customerName: string;
  callType: string;
  startTime: string;
  endTime?: string;
  duration?: number; // in seconds
  callStatus?: "completed" | "no_call_made" | "pending";
}

export const getCallTypeColor = (callType: string) => {
  if (callType === "Missed Call" || callType === "reject_incoming_call") {
    return AppColor.error;
  } else if (callType === "incoming_call" || callType === "outgoing_call") {
    return AppColor.Charcoal;
  }
  return AppColor.Charcoal;
};

const CallHistoryScreen = () => {
  const navigation = useNavigation<StackNavigationProp>();
  const [searchQuery, setSearchQuery] = useState("");
  const [callList, setCallList] = useState<CallLog[]>([]);
  const [completedForms, setCompletedForms] = useState<Record<string, boolean>>({});
  const [iconStatusMap, setIconStatusMap] = useState<Record<string, string>>({});
  const dispatch = useDispatch<Dispatch>();
  const isFocus = useIsFocused();

  // Track when dialer is opened
  const [dialerOpenTime, setDialerOpenTime] = useState<number | null>(null);
  const [currentCallId, setCurrentCallId] = useState<string | null>(null);

  // Load call history from AsyncStorage
  const loadCallHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem("callHistory");
      if (stored) {
        const history = JSON.parse(stored);
        setCallList(history);
      }
    } catch (error) {
      console.error("Error loading call history:", error);
    }
  };

  // Save call history to AsyncStorage
  const saveCallHistory = async (history: CallLog[]) => {
    try {
      await AsyncStorage.setItem("callHistory", JSON.stringify(history));
    } catch (error) {
      console.error("Error saving call history:", error);
    }
  };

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
    if (isFocus) {
      loadCallHistory();
      loadCompletedForms();
    }
  }, [isFocus]);

  // Monitor app state for detecting when user returns from dialer
  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (nextAppState) => {
      if (nextAppState === "active" && dialerOpenTime && currentCallId) {
        // User returned from dialer
        const timeSpent = Date.now() - dialerOpenTime;

        // If user spent less than 3 seconds, assume no call was made
        if (timeSpent < 3000) {
          // Mark as no call made
          const updatedList = callList.map((call) =>
            call.id === currentCallId
              ? { ...call, callStatus: "no_call_made" as const }
              : call
          );
          setCallList(updatedList);
          await saveCallHistory(updatedList);
        } else {
          // Assume call was completed
          const endTime = new Date().toISOString();
          const callStartTime = callList.find((c) => c.id === currentCallId)?.startTime;
          const duration = callStartTime
            ? Math.floor((new Date(endTime).getTime() - new Date(callStartTime).getTime()) / 1000)
            : 0;

          const updatedList = callList.map((call) =>
            call.id === currentCallId
              ? { ...call, callStatus: "completed" as const, endTime, duration }
              : call
          );
          setCallList(updatedList);
          await saveCallHistory(updatedList);
        }

        // Reset tracking
        setDialerOpenTime(null);
        setCurrentCallId(null);

        // Navigate to EditCallInfo for this call
        const callData = callList.find((c) => c.id === currentCallId);
        if (callData) {
          setTimeout(() => {
            navigation.navigate("EditCallInfo", { data: callData });
          }, 500);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [dialerOpenTime, currentCallId, callList]);

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      const filteredData = callList.filter(
        (ele) =>
          String(ele.customerNumber).includes(query) ||
          (ele.customerName &&
            ele.customerName.toLowerCase().includes(query.toLowerCase()))
      );
      setCallList(filteredData || []);
    } else {
      loadCallHistory();
    }
  };

  const handlePress = async (phoneNumber: string, name: string) => {
    // Create new call log entry
    const newCallId = `call-${Date.now()}`;
    const newCall: CallLog = {
      id: newCallId,
      customerNumber: phoneNumber,
      customerName: name || "Unknown",
      callType: "outgoing_call",
      startTime: new Date().toISOString(),
      callStatus: "pending",
    };

    // Add to call history
    const updatedHistory = [newCall, ...callList];
    setCallList(updatedHistory);
    await saveCallHistory(updatedHistory);

    // Track dialer open time
    setDialerOpenTime(Date.now());
    setCurrentCallId(newCallId);

    // Open dialer
    const url = `tel:${phoneNumber}`;
    Linking.openURL(url).catch((err: Error) => {
      Alert.alert("Error", "Unable to open dial pad");
      console.error("Dial pad error:", err);
    });
  };

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const renderCallItem = ({ item }: { item: CallLog }) => (
    <View style={style.row}>
      <TouchableOpacity
        onPress={() => handlePress(item.customerNumber, item.customerName)}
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
            <AppText style={style.customerName} numberOfLines={1} ellipsizeMode="tail">
              {item.customerName}
            </AppText>
          )}
          <AppText style={style.phoneNumber}>{formatPhoneNumber(item.customerNumber)}</AppText>
          {/* {item.duration !== undefined && (
            <AppText style={style.duration}>Duration: {formatDuration(item.duration)}</AppText>
          )} */}
        </View>
      </TouchableOpacity>

      <View style={style.timeAndActionGroup}>
        <View style={style.timeContainer}>
          <AppText style={style.time}>{formatCallHistoryTime(item.startTime)}</AppText>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate("EditCallInfo", { data: item })}
          style={style.actionIcon}
          activeOpacity={0.7}
        >
          {item.callStatus === "no_call_made" ? (
            <Icon name="close-circle-outline" size={26} color={AppColor.error} />
          ) : completedForms[item.id] ? (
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
    width: 70,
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
    width: 185,
  },
  phoneNumber: {
    fontSize: 14,
    color: AppColor.Charcoal,
    fontFamily: AppFontFamily.INTER_REGULAR,
  },
  duration: {
    fontSize: 12,
    color: AppColor.primary,
    fontFamily: AppFontFamily.INTER_REGULAR,
    marginTop: 2,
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
