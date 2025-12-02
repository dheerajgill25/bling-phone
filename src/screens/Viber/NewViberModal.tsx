import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Image,
} from "react-native";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import { auth } from "../../util/auth";
import Icon from "react-native-vector-icons/Ionicons";
import { navigationRef } from "../../util/navigation";
import { DrawerActions } from "@react-navigation/native";
import AppButton from "../../components/UI/AppButton";
import { AppColor } from "../../theme/AppColor";
import { showAlert } from "../../components/Alert";
import { AppFontFamily } from "../../theme/AppFontFamily";
import UserIcon from "../../components/Icons/User.icon";

interface NewViberModalProps {
  visible: boolean;
  onClose: (matchedProfile?: string) => void;
  cQuery?: string;
}

const NewViberModal: React.FC<NewViberModalProps> = ({
  visible,
  onClose,
  cQuery,
}) => {
  const [query, setQuery] = useState(cQuery || "");
  const user = useSelector((state: State) => state.user);
  const [suggestions, setSuggestions] = useState<any>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [isSelected, setIsSelected] = useState(false);
  let viberList = useSelector(
    (state: State) => state?.viberListSlice?.viberListSlice
  );
  const userData = useSelector((state: State) => state.appUser.userData);
  const phoneBling = useSelector(
    (state: State) => state.callHistory.phoneNumber
  );
  useEffect(() => {
    if (cQuery) {
      handleInputChange(cQuery);
    }
  }, []);
  useEffect(() => {
    //@ts-ignore
    auth.getViberChat(userData?.client?.id);
  }, [visible]);
  const handleInputChange = (text: string) => {
    let timeout: any = 0;
    timeout = setTimeout(async () => {
      //@ts-ignore
      const filteredData = await auth.getCrmContacts(
        userData?.client?.id,
        text
      );
      const resultArray = Object.keys(filteredData).map((element) => {
        return element.trim() != ""
          ? `${element}(${filteredData[element]})`
          : filteredData[element];
      });
      if (resultArray?.length > 0) {
        const _suggestion = resultArray.join(",").split(",");
        setSuggestions(_suggestion);
      } else {
        setSuggestions(text.length > 0 ? [text] : []);
      }
    }, 1000);
    setQuery(text);
    setPhoneNumber(text);
  };

  const extractNumbers = (input: string): string[] => {
    const matches = input?.match(/\d+/g);
    return matches?.filter((num) => /^\d{10,15}$/.test(num)) || [];
  };

  const handleSelectSuggestion = (item: any) => {
    const extractedNumbers = extractNumbers(item);
    for (const number of extractedNumbers) {
      const matchedProfile = viberList?.find(
        (element: any) => element?.profileIds === number
      );

      if (matchedProfile) {
        const profileId = matchedProfile.profileIds;
        onClose(profileId);
        console.log("profileId", profileId);
        navigationRef.navigate("ViberSupport", { data: { profileId } });
        return;
      }
    }
    setIsSelected(true);
    setPhoneNumber(extractedNumbers[0] || "");
    setQuery(item);
  };

  const renderItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      onPress={() => handleSelectSuggestion(item)}
      style={styles.contactItem}
    >
      <View style={styles.circle}>
        <UserIcon size={30} />
      </View>
      <View>
        <Text style={styles.contactPhone}>{item}</Text>
      </View>
    </TouchableOpacity>
  );
  const handlePress = useCallback(() => {
    onClose();
    navigationRef.current?.dispatch(DrawerActions.openDrawer());
  }, [onClose]);

  const Header = useMemo(() => {
    return (
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.fill, { maxWidth: 20 }]}
          onPress={handlePress}
        >
          <Icon name="menu" size={20} color={AppColor.primary} />
        </TouchableOpacity>
        <Image
          source={require("../../../assets/icons/logo.png")}
          style={styles.logo}
        />
      </View>
    );
  }, [handlePress]);
  const handleSend = () => {
    if (phoneNumber && phoneNumber.length >= 10 && message) {
      auth.sendViberMessage(
        phoneBling,
        phoneNumber,
        message,
        //@ts-ignore
        userData?.client?.id,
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
  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={() => onClose()}
    >
      <SafeAreaView>
        {Header}
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>New Message</Text>
          <TouchableOpacity onPress={() => onClose()}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          placeholder="To"
          placeholderTextColor={AppColor.greyCCC}
          value={query}
          onChangeText={handleInputChange}
          onFocus={() => {
            setMessage("");
            setIsSelected(false);
          }}
        />
        {!isSelected && (
          <FlatList
            data={suggestions}
            renderItem={renderItem}
            keyExtractor={(item: any, index) => index.toString()}
          />
        )}

        {phoneNumber && isSelected && (
          <>
            <View style={styles.messageContainer}>
              <TextInput
                style={[styles.input, { minHeight: 120 }]}
                value={message}
                onChangeText={setMessage}
                placeholder="Message..."
                numberOfLines={4}
                multiline={true}
                editable={!!phoneNumber}
              />
            </View>
            <View style={styles.buttonContainer}>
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
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
};

export default NewViberModal;

const styles = StyleSheet.create({
  button: {
    backgroundColor: AppColor.indigo600,
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: AppColor.white,
    fontSize: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: AppColor.white,
  },
  cancelButton: {
    color: AppColor.indigo600,
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: AppColor.textPrimary,
  },
  input: {
    margin: 15,
    padding: 10,
    height: 40,
    borderColor: AppColor.lightBorder,
    borderWidth: 1,
    borderRadius: 8,
    color: AppColor.textPrimary,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomColor: AppColor.lightGreyEEE,
    borderBottomWidth: 1,
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColor.lightBorder,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  circleText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  contactName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  contactPhone: {
    fontSize: 14,
    color: AppColor.darkGrey,
  },
  row: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: AppColor.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: AppColor.lightGrey,
  },
  logo: {
    height: 42,
    width: 142,
    resizeMode: "contain",
    flex: 1,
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
    borderBottomColor: AppColor.lightBorder,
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
    marginHorizontal: 20,
    marginTop: 90,
  },
  fill: {
    flex: 1,
  },
});
