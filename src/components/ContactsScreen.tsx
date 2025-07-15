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
} from "react-native";
import Contacts from "react-native-contacts";
import { Icon } from "react-native-paper";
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

const ContactItem = ({ contact, onPress, isDisabled }: any) => {
  return (
    contact?.phoneNumbers[0]?.number && (
      <TouchableOpacity
        style={styles.rowContainer}
        onPress={() => onPress(contact)}
        disabled={isDisabled}
      >
        <View style={styles.contactItem}>
          <Text
            style={styles.contactName}
          >{`${contact?.givenName?.trim()} ${contact?.familyName?.trim()}`}</Text>
          <Text
            style={styles.contactNumber}
          >{`${contact?.phoneNumbers[0]?.number}`}</Text>
        </View>
        <Icon source={"phone"} size={20} color={AppColor.primary} />
      </TouchableOpacity>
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
        console.log("Total Contacts Fetched: ", _contacts.length); // Debugging log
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

  const toggleSelectContact = (contact: any) => {
    const _number = contact?.phoneNumbers[0]?.number?.replace(/\s/g, "");
    if (_number?.length > 10) {
      handlePress({
        to: _number,
        recipientType: "number",
      });
    } else {
      showAlert({ message: "Please update your contact with country code" });
    }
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
  },
  contactItem: {
    padding: 10,
  },
  contactName: {
    color: "black",
  },
  contactNumber: {
    color: "black",
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: AppColor.greyCCC,
    paddingVertical: 5,
  },
  noContactsText: {
    textAlign: "center",
    color: AppColor.black,
    fontSize: 16,
  },
});

export default ContactsScreen;
