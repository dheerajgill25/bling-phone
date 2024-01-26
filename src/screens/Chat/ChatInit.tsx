import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import React, { useState } from "react";
import { Modal, TextInput } from "react-native-paper";
import { auth } from "../../util/auth";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import AppText from "../../components/UI/AppText";
import AppButton from "../../components/UI/AppButton";
import { AppColor } from "../../theme/AppColor";

const ChatInit = ({
  isVisble,
  onClose,
}: {
  isVisble: boolean;
  onClose: () => void;
}) => {
  const [query, setQuery] = useState("");
  const user = useSelector((state: State) => state.user);
  const [suggestions, setSuggestions] = useState<any>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const phoneBling = useSelector(
    (state: State) => state.callHistory?.phoneNumber
  );

  const handleInputChange = (text: string) => {
    let timeout: any = 0;
    timeout = setTimeout(async () => {
      const filteredData = await auth.getCrmContacts(user?.userId, text);
      const resultArray = Object.keys(filteredData).map((element) => {
        return element.trim() != ""
          ? `${element}(${filteredData[element]})`
          : filteredData[element];
      });
      if (resultArray) {
        const _suggestion = resultArray.join(",").split(",");
        setSuggestions(_suggestion);
      } else {
        setSuggestions([]);
      }
    }, 1000);
    setQuery(text);
    setPhoneNumber(text);
  };
  const handleSelectSuggestion = (item: any) => {
    setPhoneNumber(item);
    setQuery(item);
    setSuggestions([]);
  };
  const handleSend = () => {
    auth.sendMessage(
      phoneNumber,
      phoneBling?.blingPhoneNumber,
      message,
      user?.userId,
      "",
      "",
      1,
      true
    );
    onClose();
  };
  return (
    <Modal
      visible={isVisble}
      onDismiss={onClose}
      contentContainerStyle={{
        backgroundColor: "white",
        padding: 20,
        marginHorizontal: 10,
        borderRadius: 20,
        position: "relative",
      }}
    >
      <View style={styles.container}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={handleInputChange}
          placeholder="Search..."
          autoFocus={!message}
        />
        {suggestions.length > 0 && !message && (
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => handleSelectSuggestion(item)}>
                <AppText style={styles.suggestionItem}>{item}</AppText>
              </TouchableOpacity>
            )}
          />
        )}
        {phoneNumber && (
          <View style={styles.messageContainer}>
            <TextInput
              style={[styles.input]}
              value={message}
              onChangeText={setMessage}
              placeholder="Message..."
              numberOfLines={4}
              multiline
            />
          </View>
        )}
        <AppButton
          onPress={handleSend}
          disabled={!message}
          buttonStyle={{
            backgroundColor: !message ? "gray" : AppColor.primary,
          }}
          label="Send"
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  input: {
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    paddingHorizontal: 10,
  },

  suggestionItem: {
    padding: 10,
  },
  messageContainer: {
    marginVertical: 10,
  },
});

export default ChatInit;
