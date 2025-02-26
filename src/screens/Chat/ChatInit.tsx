import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Platform,
  Keyboard,
} from "react-native";
import { TextInput, Dialog } from "react-native-paper";
import { useSelector } from "react-redux";
import { useHeaderHeight } from "@react-navigation/elements";

import Icon from "react-native-vector-icons/Ionicons";

// components
import { AppText, AppButton } from "../../components";
import { showAlert } from "../../components/Alert";

// helpers
import { auth } from "../../util/auth";
import { State } from "../../store/app";
import { AppColor, AppFontFamily } from "../../theme";
import { useKeyboard } from "../../hooks";

type ChatInitProp = {
  isVisble: boolean;
  onClose: () => void;
};

const ChatInit = ({ isVisble, onClose }: ChatInitProp): React.JSX.Element => {
  //

  const [query, setQuery] = useState<string>("");

  const [suggestions, setSuggestions] = useState<any>([]);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [bottom, setBottom] = useState<number>(0);
  const [inputFocus, setInputFocus] = useState<boolean>(false);

  const user = useSelector((state: State) => state.user);

  const { keyboardHeight } = useKeyboard();
  const phoneBling = useSelector(
    (state: State) => state.callHistory?.phoneNumber
  );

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

  const extractNumber = (input: string): string | null => {
    const match = input?.match(/\((\d+)\)/);
    return match ? match[1] : input;
  };

  const handleSelectSuggestion = (item: any) => {
    const extractedNumber = extractNumber(item);
    setPhoneNumber(String(extractedNumber));
    setQuery(item);
    setSuggestions([]);
  };

  const handleSend = () => {
    let _phone = `+${phoneNumber}`;
    if (_phone && _phone.length >= 10 && message) {
      auth.sendMessage(
        _phone,
        phoneBling?.blingPhoneNumber,
        message,
        //@ts-ignore
        user?.userId,
        "",
        "",
        1,
        true,
        (success) => {
          if (success) {
            onClose();
          }
        }
      );
    } else {
      showAlert({ message: "Please enter valid number" });
    }
  };

  React.useEffect(() => {
    function onKeyboardChange(e: any) {
      if (e.endCoordinates?.screenY <= e.startCoordinates?.screenY)
        setBottom(e?.endCoordinates?.height / 2);
      else setBottom(0);
    }

    if (Platform.OS === "ios") {
      const subscription = Keyboard.addListener(
        "keyboardWillChangeFrame",
        onKeyboardChange
      );
      return () => subscription.remove();
    }

    const subscriptions = [
      Keyboard.addListener("keyboardDidHide", onKeyboardChange),
      Keyboard.addListener("keyboardDidShow", onKeyboardChange),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);

  const height = useHeaderHeight();
  const _keyboardHeight = bottom > 0 ? bottom : keyboardHeight / 2;

  return (
    <Dialog
      style={{
        bottom: Platform.OS == "ios" ? _keyboardHeight - height : 0,
        backgroundColor: "#fff",
      }}
      visible={isVisble}
      onDismiss={onClose}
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
                <TouchableOpacity onPress={() => handleSelectSuggestion(item)}>
                  <AppText style={styles.suggestionItem}>{item}</AppText>
                </TouchableOpacity>
              )}
              style={{
                flexGrow: 0,
                minHeight: 200,
              }}
              keyboardShouldPersistTaps="always"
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

          <View style={styles.buttonContainer}>
            <AppButton
              onPress={onClose}
              buttonStyle={{
                backgroundColor: AppColor.red,
                flex: 1,
                marginRight: 15,
              }}
              label="Close"
            />
            <AppButton
              onPress={handleSend}
              disabled={!message}
              buttonStyle={{
                backgroundColor: !message ? "gray" : AppColor.primary,
                flex: 1,
              }}
              label="Send"
            />
          </View>
        </View>
      </View>
    </Dialog>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    overflow: "hidden",
    height: Dimensions.get("window").height / 1.8,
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
    fontFamily: AppFontFamily.INTER_SEMI_BOLD,
  },
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
});

export default ChatInit;
