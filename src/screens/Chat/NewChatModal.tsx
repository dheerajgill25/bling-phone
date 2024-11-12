import React, { useEffect, useState } from "react";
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
import { showAlert } from "../../components/Alert";
import Icon from "react-native-vector-icons/Ionicons";
import { navigationRef } from "../../util/navigation";
import { DrawerActions } from "@react-navigation/native";
interface Contact {
  id: string;
  name?: string;
  phone: string;
  initials: string;
}

interface NewChatModalProps {
  visible: boolean;
  onClose: () => void;
  cQuery?: string;
}

const NewChatModal: React.FC<NewChatModalProps> = ({
  visible,
  onClose,
  cQuery,
}) => {
  const [query, setQuery] = useState(cQuery || "");
  const user = useSelector((state: State) => state.user);
  const [suggestions, setSuggestions] = useState<any>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const phoneBling = useSelector(
    (state: State) => state.callHistory?.phoneNumber
  );
  useEffect(() => {
    if (cQuery) {
      handleInputChange(cQuery);
    }
  }, []);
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
    console.log("extractedNumber", extractedNumber);
    setPhoneNumber(String(extractedNumber));
    setQuery(item);
    setSuggestions([]);
    handleSend(extractedNumber as string);
  };
  const handleSend = (extractedNumber: string) => {
    let _phone = `+${extractedNumber}`;
    if (_phone && _phone.length >= 10) {
      auth.sendMessage(
        _phone,
        phoneBling?.blingPhoneNumber,
        "Hello",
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

  const renderItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      onPress={() => handleSelectSuggestion(item)}
      style={styles.contactItem}
    >
      <View style={styles.circle}>
        <Text style={styles.circleText}>{"U"}</Text>
      </View>
      <View>
        <Text style={styles.contactPhone}>{item}</Text>
      </View>
    </TouchableOpacity>
  );
  const Header = () => {
    return (
      <View style={styles.row}>
        <Image
          source={require("../../../assets/icons/logo.png")}
          style={styles.logo}
        />
        <TouchableOpacity
          onPress={() => {
            onClose();
            navigationRef.current?.dispatch(DrawerActions.openDrawer());
          }}
        >
          <Icon name="ellipsis-vertical-sharp" size={20} />
        </TouchableOpacity>
      </View>
    );
  };
  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <SafeAreaView>
        <Header />
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>New Message</Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="To"
          placeholderTextColor="#ccc"
          value={query}
          onChangeText={handleInputChange}
        />

        <FlatList
          data={suggestions}
          renderItem={renderItem}
          keyExtractor={(item: any, index) => index.toString()}
        />
      </SafeAreaView>
    </Modal>
  );
};

export default NewChatModal;

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#6200EE",
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "white",
  },
  cancelButton: {
    color: "#6200EE",
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  input: {
    margin: 15,
    padding: 10,
    height: 40,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 8,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#ddd",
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
    color: "#555",
  },
  row: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EAECF0",
  },
  logo: {
    height: 42,
    width: 142,
    resizeMode: "contain",
  },
});
