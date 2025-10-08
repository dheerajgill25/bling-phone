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
} from "react-native";
import Contacts from "react-native-contacts";
import { Icon } from "react-native-paper";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { AppColor } from "../theme/AppColor";
import { getAccessToken } from "../store/voice/accessToken";
import { useDispatch } from "react-redux";
import { Dispatch } from "../store/app";
import { type RecipientType } from "../store/voice/call";
import { makeOutgoingCall as makeOutgoingCallAction } from "../store/voice/call/outgoingCall";
import { StackNavigationProp } from "../screens/types";
import { useNavigation } from "@react-navigation/native";
import { showAlert } from "./Alert";
import AppText from "./UI/AppText";

const ContactItem = ({ contact, onPress, isDisabled }: ContactItemProps) => {
  return (
    contact?.phoneNumbers[0]?.number && (
      <View style={styles.rowContainer}>
        <View style={styles.contactItem}>
          <Text
            style={styles.contactName}
          >{`${contact?.givenName?.trim() || ''} ${contact?.familyName?.trim() || ''}`}</Text>
          <Text
            style={styles.contactNumber}
          >{`${contact?.phoneNumbers[0]?.number}`}</Text>
        </View>
        <View style={styles.icons_wrapper}>
          <TouchableOpacity
            activeOpacity={0.5}
            onPress={() => onPress(contact)}
            disabled={isDisabled}
          >
            <FontAwesome5 name="edit" size={18} color={AppColor.primary} />
          </TouchableOpacity>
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
  const dispatch = useDispatch<Dispatch>();
  const [isDisabled, setIsDisabled] = useState(false);
  const navigation = useNavigation<StackNavigationProp<"App">>();

  useEffect(() => {
    requestReadContactsPermission();
  }, []);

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

  // New function to open phone dialer
  const openDialPad = (phoneNumber: string): void => {
    let url: string = "";

    if (Platform.OS === "android") {
      url = `tel:${phoneNumber}`;
    } else {
      url = `telprompt:${phoneNumber}`; // iOS shows confirmation dialog
    }

    Linking.openURL(url).catch((err: Error) => {
      Alert.alert("Error", "Unable to open dial pad");
      console.error(err);
    });
  };

  // Modified toggle function to open dialer instead of making app call
  const toggleSelectContact = (contact: any) => {
    const _number = contact?.phoneNumbers[0]?.number?.replace(/\s/g, "");
    
    if (_number && _number.length > 0) {
      // Open phone dialer with the contact number
      openDialPad(_number);
    } else {
      showAlert({ message: "No valid phone number available" });
    }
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
            onPress={toggleSelectContact}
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
    fontWeight: '500',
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  noContactsText: {
    textAlign: "center",
    color: AppColor.black,
    fontSize: 16,
  },
});

export default ContactsScreen;
