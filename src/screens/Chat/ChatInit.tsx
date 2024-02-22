import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import React, { useState } from "react";
import { Modal, TextInput, Dialog } from "react-native-paper";
import { auth } from "../../util/auth";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import AppText from "../../components/UI/AppText";
import AppButton from "../../components/UI/AppButton";
import { AppColor } from "../../theme/AppColor";
import Icon from "react-native-vector-icons/Ionicons";
import { AppFontFamily } from "../../theme/AppFontFamily";
import { useKeyboard } from "../../hooks/useKeyboard";
import { showAlert } from "../../components/Alert";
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
  const { keyboardShown, keyboardHeight } = useKeyboard();
  const phoneBling = useSelector(
    (state: State) => state.callHistory?.phoneNumber
  );
  const [inputFocus, setInputFocus] = useState(false);
  const handleInputChange = (text: string) => {
    let timeout: any = 0;
    timeout = setTimeout(async () => {
      //@ts-ignore
      const filteredData = await auth.getCrmContacts(user?.userId, text);
      const resultArray = Object.keys(filteredData).map((element) => {
        return element.trim() != ""
          ? `${element}(${filteredData[element]})`
          : filteredData[element];
      });
      if (resultArray?.length > 0) {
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
    if (phoneNumber && phoneNumber.length >= 10 && message) {
      auth.sendMessage(
        phoneNumber,
        phoneBling?.blingPhoneNumber,
        message,
        //@ts-ignore
        user?.userId,
        "",
        "",
        1,
        true
      );
      onClose();
    } else {
      showAlert({ message: "Please enter valid number" });
    }
  };
  console.log("keyboardShown", keyboardShown);
  return (
    <Dialog visible={isVisble} onDismiss={onClose}>
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={!keyboardShown ? 400 : 0}
      >
        <View style={styles.container}>
          <View style={styles.closeWrap}>
            <AppText style={styles.heading}>Compose a new message</AppText>
            <TouchableOpacity onPress={() => onClose()}>
              <Icon
                name="close-circle-outline"
                size={23}
                color={AppColor.primary}
              />
            </TouchableOpacity>
          </View>
          <View style={{ padding: 20 }}>
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={handleInputChange}
              placeholder="Search..."
              autoFocus={!message}
              textColor="black"
            />
            {suggestions.length > 0 && !inputFocus && (
              <FlatList
                data={suggestions}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => handleSelectSuggestion(item)}
                  >
                    <AppText style={styles.suggestionItem}>{item}</AppText>
                  </TouchableOpacity>
                )}
                style={{
                  flexGrow: 0,
                  minHeight: 200,
                }}
              />
            )}
            <View style={styles.messageContainer}>
              <TextInput
                style={[styles.input]}
                value={message}
                onChangeText={setMessage}
                placeholder="Message..."
                numberOfLines={4}
                multiline={true}
                editable={!!phoneNumber}
                onFocus={() => setInputFocus(true)}
                onBlur={() => setInputFocus(false)}
                dense
                mode="outlined"
                textColor="black"
              />
            </View>

            <AppButton
              onPress={handleSend}
              disabled={!message}
              buttonStyle={{
                backgroundColor: !message ? "gray" : AppColor.primary,
              }}
              label="Send"
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Dialog>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    overflow: "hidden",
    height: Dimensions.get("screen").height / 2,
  },
  input: {
    borderColor: "gray",
    borderWidth: 0,
    minHeight: Platform.OS == "ios" ? 120 : 50,
    overflow: "hidden",
    height: 230,
    backgroundColor: "white",
  },

  searchInput: {
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    paddingHorizontal: 10,
    backgroundColor: "white",
  },

  suggestionItem: {
    padding: 10,
    color: AppColor.textPrimary,
  },
  messageContainer: {
    marginVertical: 10,
  },
  closeWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingHorizontal: 20,
  },
  heading: {
    fontSize: 16,
    color: AppColor.primary,
    fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
  },
});

export default ChatInit;
