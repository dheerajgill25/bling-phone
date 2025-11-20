import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  TextInput,
  Linking,
  Alert,
  AppState,
} from "react-native";
import Contacts from "react-native-contacts";
import { Icon } from "react-native-paper";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { AppColor } from "../theme/AppColor";
import { getAccessToken } from "../store/voice/accessToken";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch, State } from "../store/app";
import { type RecipientType } from "../store/voice/call";
import { makeOutgoingCall as makeOutgoingCallAction } from "../store/voice/call/outgoingCall";
import { StackNavigationProp } from "../screens/types";
import { useNavigation } from "@react-navigation/native";
import { showAlert } from "./Alert";
import AppText from "./UI/AppText";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCreateCallRecord } from "../screens/CallHistory/hooks/useCreateCallRecord";
import { auth } from "../util/auth";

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

interface ContactItemProps {
  contact: any;
  onPress: (contact: any) => void;
  isDisabled: boolean;
}

const ContactItem = ({ contact, onPress, isDisabled }: ContactItemProps) => {
  return (
    contact?.phoneNumbers[0]?.number && (
      <View style={styles.rowContainer}>
        <View style={styles.contactItem}>
          <Text style={styles.contactName}>{`${
            contact?.givenName?.trim() || ""
          } ${contact?.familyName?.trim() || ""}`}</Text>
          <Text
            style={styles.contactNumber}
          >{`${contact?.phoneNumbers[0]?.number}`}</Text>
        </View>
        <View style={styles.icons_wrapper}>
          {/* <TouchableOpacity
            activeOpacity={0.5}
            onPress={() => onPress(contact)}
            disabled={isDisabled}
          >
            <FontAwesome5 name="edit" size={18} color={AppColor.primary} />
          </TouchableOpacity> */}
          <TouchableOpacity
            activeOpacity={0.5}
            onPress={() => onPress(contact)}
            disabled={isDisabled}
          >
            <Icon source={"phone"} size={20} color={AppColor.primary} />
          </TouchableOpacity>
        </View>
      </View>
    )
  );
};

const ContactsScreen = () => {
  const [contacts, setContacts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredContacts, setFilteredContacts] = useState<any[]>([]);
  const [callHistory, setCallHistory] = useState<CallLog[]>([]);
  // Track dialer usage to infer whether a call was made or canceled quickly
  const [dialerOpenTime, setDialerOpenTime] = useState<number | null>(null);
  const [currentCallId, setCurrentCallId] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [isDisabled, setIsDisabled] = useState(false);
  const dispatch = useDispatch<Dispatch>();
  const navigation = useNavigation<StackNavigationProp<"App">>();
  const userData = useSelector((state: State) => state.appUser.userData);
  const SwitchPhoneNumber = useSelector(
    (state: State) => state.callHistory.phoneNumber
  );
  const country = "PH";
  // const country = useSelector((state: State) => state.appUser.countryCode);
  const createCallRecordAndDial = useCreateCallRecord({
    contact: selectedContact,
    userData,
  });
  useEffect(() => {
    requestReadContactsPermission();
    loadCallHistory();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (nextAppState === "active" && dialerOpenTime && currentCallId) {
          const timeSpent = Date.now() - dialerOpenTime;

          // Determine status based on how quickly the user returns
          if (timeSpent < 3000) {
            const updated = callHistory.map((c) =>
              c.id === currentCallId
                ? { ...c, callStatus: "no_call_made" as const }
                : c
            );
            setCallHistory(updated);
            await saveCallHistory(updated);
          } else {
            const endTime = new Date().toISOString();
            const callStartTime = callHistory.find(
              (c) => c.id === currentCallId
            )?.startTime;
            const duration = callStartTime
              ? Math.floor(
                  (new Date(endTime).getTime() -
                    new Date(callStartTime).getTime()) /
                    1000
                )
              : 0;
            const updated = callHistory.map((c) =>
              c.id === currentCallId
                ? { ...c, callStatus: "completed" as const, endTime, duration }
                : c
            );
            setCallHistory(updated);
            await saveCallHistory(updated);
          }

          // Reset tracking
          setDialerOpenTime(null);
          setCurrentCallId(null);
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [dialerOpenTime, currentCallId, callHistory]);

  // Load call history from AsyncStorage
  const loadCallHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem("callHistory");
      if (stored) {
        setCallHistory(JSON.parse(stored));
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

  useEffect(() => {
    if (searchQuery === "") {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter((contact: any) => {
        const name = `${contact?.givenName?.toLowerCase()} ${contact?.familyName?.toLowerCase()}`;
        const phone =
          contact?.phoneNumbers[0]?.number?.replace(/\s/g, "") || "";
        return (
          name.includes(searchQuery.toLowerCase()) ||
          phone.includes(searchQuery.replace(/\s/g, ""))
        );
      });
      setFilteredContacts(filtered);
    }
  }, [searchQuery, contacts]);

  async function requestReadContactsPermission() {
    try {
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          fetchContacts();
        } else {
          console.log("Read contacts permission denied");
        }
      } else {
        const status = await Contacts.checkPermission();
        if (status === "denied" || status === "undefined") {
          const newStatus = await Contacts.requestPermission();
          if (newStatus === "authorized") {
            fetchContacts();
          }
        } else {
          fetchContacts();
        }
      }
    } catch (err) {
      console.warn(err);
    }
  }

  const fetchContacts = () => {
    Contacts.getAllWithoutPhotos()
      .then((_contacts) => {
        console.log("Total Contacts Fetched: ", _contacts.length);
        const sortedContacts = _contacts.sort((a, b) =>
          (a?.givenName || "").localeCompare(b?.givenName || "")
        );
        setContacts(sortedContacts);
        setFilteredContacts(sortedContacts);
      })
      .catch((err) => {
        console.warn("Error fetching contacts: ", err);
      });
  };

  const toggleSelectContact = async (contact: any) => {
    if (!contact) return;
    setIsDisabled(true);

    const _number = contact?.phoneNumbers?.[0]?.number?.replace(/\s/g, "");
    const newContact = {
      ...contact,
      customerNumber: _number,
      customerName:
        `${contact?.givenName?.trim() || ""} ${
          contact?.familyName?.trim() || ""
        }`.trim() ||
        contact?.displayName ||
        "Unknown",
      clientId: userData?.clientId || userData?.client?.id,
      toNumber:
        SwitchPhoneNumber ||
        userData?.phoneNumber ||
        userData?.client?.phone ||
        "",
      operatorId:
        userData?.agentId || userData?.clientId || userData?.client?.id,
    };
    setSelectedContact(newContact);

    // 1. Fetch CRM Data for this contact
    let crmData = null;
    try {
      const response = await auth.getCrmPhoneDetailsProd({
        clientId: userData?.clientId || userData?.client?.id,
        phone: _number,
        dataType: "",
        name: userData?.name || userData?.client?.name,
        blingNumber:
          SwitchPhoneNumber ||
          userData?.phoneNumber ||
          userData?.client?.phone ||
          "",
        // combineCrm: true,
        // agentCombineCrm: userData?.agentCombineCrm || false,
        // agentCombineIds: userData?.agentId || userData?.clientId || userData?.client?.id,
      });
      crmData = response?.crm || null;
    } catch (error) {
      crmData = null;
    }
    await createCallRecordAndDial({ ...crmData, overrideContact: newContact });
    setIsDisabled(false);
  };

  // Keep the original function if you want to provide option to choose
  const handlePress = (item: { to: string; recipientType: RecipientType }) => {
    if (!isDisabled) {
      setIsDisabled(true);
      doMakeCall({ to: item?.to, recipientType: "number" });
    }
  };

  const doMakeCall = async (item: {
    to: string;
    recipientType: RecipientType;
  }) => {
    const { to, recipientType } = item;
    const tokenAction = await dispatch(getAccessToken());
    if (getAccessToken.rejected.match(tokenAction)) {
      console.error(tokenAction.payload || tokenAction.error);
      return;
    }

    const callAction = await dispatch(
      makeOutgoingCallAction({
        recipientType,
        to,
      })
    );
    if (makeOutgoingCallAction.rejected.match(callAction)) {
      console.error(callAction.payload || callAction.error);
      return;
    }

    navigation.navigate("Call", {});
    setIsDisabled(false);
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search contacts..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <FlatList
        data={filteredContacts}
        extraData={filteredContacts}
        renderItem={({ item }) => (
          <ContactItem
            contact={item}
            onPress={
              country === "PH" || "PHL" ? toggleSelectContact : handlePress
            }
            isDisabled={isDisabled}
          />
        )}
        keyExtractor={(item) => item?.recordID || Math.random().toString()}
        windowSize={10}
        ListEmptyComponent={
          <View>
            <AppText style={styles.noContactsText}>No contacts found</AppText>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: AppColor.white,
  },
  searchInput: {
    height: 40,
    borderColor: AppColor.greyCCC,
    borderWidth: 1,
    borderRadius: 8,
    paddingLeft: 10,
    marginBottom: 10,
    color: AppColor.black,
  },
  contactItem: {
    padding: 10,
  },
  contactName: {
    color: AppColor.black,
    fontSize: 16,
    fontWeight: "500",
  },
  contactNumber: {
    color: AppColor.grey,
    fontSize: 14,
    marginTop: 2,
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: AppColor.greyCCC,
    paddingVertical: 5,
  },
  icons_wrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingRight: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
  },
  noContactsText: {
    textAlign: "center",
    color: AppColor.black,
    fontSize: 16,
  },
});

export default ContactsScreen;
