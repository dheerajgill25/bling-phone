import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
import { State, appDispatch } from "../../store/app";
import { auth } from "../../util/auth";
import Icon from "react-native-vector-icons/Ionicons";
import { navigationRef } from "../../util/navigation";
import { DrawerActions } from "@react-navigation/native";
import AppButton from "../../components/UI/AppButton";
import { AppColor } from "../../theme/AppColor";
import { showAlert } from "../../components/Alert";
import { AppFontFamily } from "../../theme/AppFontFamily";
import UserIcon from "../../components/Icons/User.icon";
import { setViberHeaderData } from "../../store/ViberList";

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
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (cQuery) {
      handleInputChange(cQuery);
    }
    // Clear any pending debounce timer when modal unmounts
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!visible) {
      return;
    }
    //@ts-ignore
    auth.getViberChat(userData?.client?.id);
  }, [visible, userData?.client?.id]);

  const handleInputChange = useCallback(
    (text: string) => {
      setQuery(text);
      setPhoneNumber(text);

      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      if (!text.trim()) {
        setSuggestions([]);
        return;
      }

      searchTimeoutRef.current = setTimeout(async () => {
        try {
          //@ts-ignore
          const filteredData = await auth.getCrmContacts(
            userData?.client?.id,
            text
          );
          const resultArray = Object.keys(filteredData).map((element) => {
            return element.trim() !== ""
              ? `${element}(${filteredData[element]})`
              : filteredData[element];
          });

          if (resultArray?.length > 0) {
            const _suggestion = resultArray.join(",").split(",");
            setSuggestions(_suggestion);
          } else {
            setSuggestions([text]);
          }
        } catch (e) {
          setSuggestions([text]);
        }
      }, 400);
    },
    [userData?.client?.id]
  );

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

        appDispatch(
          setViberHeaderData({
            profileIds: profileId,
            userId: matchedProfile.userId,
            clientId: matchedProfile.clientId,
            id: matchedProfile.id,
          })
        );
        setQuery("");
        setPhoneNumber("");
        setMessage("");
        setIsSelected(false);
        setSuggestions([]);
        handleModalClose(profileId);
        navigationRef.navigate("ViberDetails", { data: { profileId } });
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
  const handleModalClose = (number?: string) => {
    // Clear the state when modal closes
    setQuery("");
    setPhoneNumber("");
    setMessage("");
    setIsSelected(false);
    setSuggestions([]);

    if (number) {
      const existingConversation = viberList?.find(
        (item: any) => item?.profileIds === number
      );

      if (existingConversation) {
        appDispatch(
          setViberHeaderData({
            profileIds: number,
            userId: existingConversation.userId,
            clientId: existingConversation.clientId,
            id: existingConversation.id,
          })
        );

        navigationRef.navigate("ViberDetails", { data: { number } });
      } else {
        appDispatch(
          setViberHeaderData({
            profileIds: number,
            userId: number,
            clientId: userData?.clientId || userData?.client?.id,
            id: null,
          })
        );
        navigationRef.navigate("ViberDetails", { data: { number } });
      }
    }
    onClose(number);
  };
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
        0,
        true,
        (success) => {
          if (success) {
            setQuery("");
            setPhoneNumber("");
            setMessage("");
            setIsSelected(false);
            setSuggestions([]);
            handleModalClose(phoneNumber);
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
      onRequestClose={() => handleModalClose()}
    >
      <SafeAreaView>
        {Header}
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>New Message</Text>
          <TouchableOpacity onPress={() => handleModalClose()}>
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

// import React, {
//   memo,
//   useCallback,
//   useEffect,
//   useMemo,
//   useState,
//   useRef,
// } from "react";
// import {
//   Modal,
//   View,
//   Text,
//   TouchableOpacity,
//   FlatList,
//   TextInput,
//   StyleSheet,
//   SafeAreaView,
//   Animated,
//   Dimensions,
//   TouchableWithoutFeedback,
// } from "react-native";
// import { useSelector } from "react-redux";
// import { State } from "../../store/app";
// import { auth } from "../../util/auth";
// import Icon from "react-native-vector-icons/Ionicons";
// import { navigationRef } from "../../util/navigation";
// import { AppColor } from "../../theme/AppColor";
// import { AppFontFamily } from "../../theme/AppFontFamily";
// import UserIcon from "../../components/Icons/User.icon";
// import FeatherIcon from "react-native-vector-icons/Feather";
// import AppText from "../../components/UI/AppText";
// import AppTextInput from "../../components/UI/AppTextInput";

// const { width, height } = Dimensions.get("window");

// interface ViberNewModalProps {
//   visible: boolean;
//   onClose: () => void;
// }

// const ViberNewModal: React.FC<ViberNewModalProps> = ({ visible, onClose }) => {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [suggestions, setSuggestions] = useState<any>([]);
//   const slideAnim = useRef(new Animated.Value(width)).current;
//   const userData = useSelector((state: State) => state.appUser.userData);
//   const viberList = useSelector(
//     (state: State) => state?.viberListSlice?.viberListSlice
//   );

//   useEffect(() => {
//     if (visible) {
//       // Slide in animation
//       Animated.spring(slideAnim, {
//         toValue: 0,
//         useNativeDriver: true,
//         tension: 65,
//         friction: 9,
//       }).start();
//       //@ts-ignore
//       auth.getViberChat(userData?.client?.id);
//     } else {
//       // Slide out animation
//       Animated.timing(slideAnim, {
//         toValue: width,
//         duration: 250,
//         useNativeDriver: true,
//       }).start();
//     }
//   }, [visible, userData?.client?.id, slideAnim]);

//   const handleInputChange = (text: string) => {
//     let timeout: any = 0;
//     timeout = setTimeout(async () => {
//       //@ts-ignore
//       const filteredData = await auth.getCrmContacts(
//         userData?.client?.id,
//         text
//       );
//       const resultArray = Object.keys(filteredData).map((element) => {
//         return element.trim() != ""
//           ? `${element}(${filteredData[element]})`
//           : filteredData[element];
//       });
//       if (resultArray?.length > 0) {
//         const _suggestion = resultArray.join(",").split(",");
//         setSuggestions(_suggestion);
//       } else {
//         setSuggestions(text.length > 0 ? [text] : []);
//       }
//     }, 1000);
//     setSearchQuery(text);
//   };

//   const extractNumbers = (input: string): string[] => {
//     const matches = input?.match(/\d+/g);
//     return matches?.filter((num) => /^\d{10,15}$/.test(num)) || [];
//   };

//   const handleSelectSuggestion = (item: any) => {
//     const extractedNumbers = extractNumbers(item);
//     for (const number of extractedNumbers) {
//       const matchedProfile = viberList?.find(
//         (element: any) => element?.profileIds === number
//       );

//       if (matchedProfile) {
//         const profileId = matchedProfile.profileIds;
//         onClose();
//         navigationRef.navigate("ViberDetails", { data: { profileId } });
//         return;
//       }
//     }
//     // If no existing chat found, navigate to new contact
//     onClose();
//     // navigationRef.navigate("NewViberContact", {
//     //   phoneNumber: extractedNumbers[0] || item,
//     // });
//   };

//   const handleNewContact = () => {
//     onClose();
//     // navigationRef.navigate("NewViberContact");
//   };

//   const handleBackdropPress = () => {
//     onClose();
//   };

//   const renderContactItem = ({ item }: { item: string }) => (
//     <TouchableOpacity
//       onPress={() => handleSelectSuggestion(item)}
//       style={styles.contactItem}
//     >
//       <View style={styles.circle}>
//         <Icon name="person" size={20} color={AppColor.darkGrey} />
//       </View>
//       <View style={styles.contactInfo}>
//         <Text style={styles.contactPhone}>{item}</Text>
//         <Text style={styles.contactSubtext}>Message yourself</Text>
//       </View>
//     </TouchableOpacity>
//   );

//   return (
//     <Modal
//       animationType="none"
//       transparent={true}
//       visible={visible}
//       onRequestClose={onClose}
//     >
//       <TouchableWithoutFeedback onPress={handleBackdropPress}>
//         <View style={styles.backdrop}>
//           <TouchableWithoutFeedback>
//             <Animated.View
//               style={[
//                 styles.modalContainer,
//                 {
//                   transform: [{ translateX: slideAnim }],
//                 },
//               ]}
//             >
//               <SafeAreaView style={styles.container}>
//                 {/* Header */}
//                 <View style={styles.header}>
//                   <TouchableOpacity onPress={onClose} style={styles.backButton}>
//                     <Icon
//                       name="arrow-back"
//                       size={21}
//                       color={AppColor.textPrimary}
//                     />
//                   </TouchableOpacity>
//                   <Text style={styles.headerTitle}>New Chat</Text>
//                 </View>

//                 {/* Search Bar */}
//                 <View style={styles.searchContainer}>
//                   <AppTextInput
//                     placeholder={"Search"}
//                     onChangeText={handleInputChange}
//                     value={searchQuery}
//                     inputStyle={styles.textInput}
//                     placeholderTextColor={AppColor.cadetGrey}
//                     leftIcon={
//                       <FeatherIcon
//                         name="search"
//                         size={12}
//                         style={{ width: 12, height: 12 }}
//                         color={AppColor.Charcoal}
//                       />
//                     }
//                     label=""
//                     inputContainerStyle={styles.inputContainerStyle}
//                     containerStyle={{ marginBottom: 0 }}
//                   />
//                 </View>

//                 {/* New Contact Button */}
//                 <TouchableOpacity
//                   style={styles.newContactButton}
//                   onPress={handleNewContact}
//                 >
//                   <View style={styles.newContactIconContainer}>
//                     <View style={styles.newContactIcon}>
//                       <Icon
//                         name="person-add"
//                         size={24}
//                         color={AppColor.white}
//                       />
//                     </View>
//                   </View>
//                   <Text style={styles.newContactText}>New Contact</Text>
//                 </TouchableOpacity>

//                 {/* Section Header */}
//                 {suggestions.length > 0 && (
//                   <View style={styles.sectionHeader}>
//                     <Text style={styles.sectionTitle}>Contact on WhatsApp</Text>
//                   </View>
//                 )}

//                 {/* Contacts List */}
//                 <FlatList
//                   data={suggestions}
//                   renderItem={renderContactItem}
//                   keyExtractor={(item: any, index) => `contact-${index}`}
//                   style={styles.contactsList}
//                   contentContainerStyle={styles.contactsListContent}
//                 />
//               </SafeAreaView>
//             </Animated.View>
//           </TouchableWithoutFeedback>
//         </View>
//       </TouchableWithoutFeedback>
//     </Modal>
//   );
// };

// export default ViberNewModal;

// const styles = StyleSheet.create({
//   backdrop: {
//     flex: 1,
//     backgroundColor: "rgba(0, 0, 0, 0.5)",
//     justifyContent: "flex-start",
//   },
//   modalContainer: {
//     width: 300,
//     // maxWidth: 300,
//     height: height,
//     maxHeight: 350,
//     marginLeft: "auto",
//     backgroundColor: AppColor.white,
//     borderRadius: 15,
//     shadowColor: "#000",
//     shadowOffset: {
//       width: -2,
//       height: 0,
//     },
//     shadowOpacity: 0.25,
//     shadowRadius: 10,
//     elevation: 10,
//     top: 50,
//     right: 20,
//     paddingHorizontal: 10,
//   },
//   container: {
//     flex: 1,
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 12,
//   },
//   backButton: {
//     width: 30,
//     justifyContent: "center",
//   },
//   headerTitle: {
//     fontSize: 16,
//     lineHeight: 19,
//     fontFamily: AppFontFamily.FIGTREE_SEMI_BOLD,
//     color: AppColor.Charcoal,
//   },
//   searchContainer: {
//     marginBottom: 16,
//   },
//   searchBar: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: AppColor.ghostWhiteTwo,
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderWidth: 1,
//     borderColor: AppColor.lightBorder,
//   },
//   newContactButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 15,
//     paddingVertical: 10,
//     backgroundColor: AppColor.Magnolia,
//     marginBottom: 8,
//     borderRadius: 10,
//   },
//   newContactIconContainer: {
//     marginRight: 12,
//   },
//   newContactIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: AppColor.primary,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   newContactText: {
//     flex: 1,
//     fontSize: 16,
//     color: AppColor.textPrimary,
//     fontFamily: AppFontFamily.INTER_MEDIUM,
//   },
//   sectionHeader: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: AppColor.ghostWhiteTwo,
//   },
//   sectionTitle: {
//     fontSize: 13,
//     color: AppColor.darkGrey,
//     fontFamily: AppFontFamily.INTER_MEDIUM,
//   },
//   contactsList: {
//     flex: 1,
//   },
//   contactsListContent: {
//     paddingBottom: 20,
//   },
//   contactItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: AppColor.lightGreyEEE,
//     backgroundColor: AppColor.white,
//   },
//   circle: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#E8E8E8",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   contactPhone: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: AppColor.textPrimary,
//     fontFamily: AppFontFamily.INTER_MEDIUM,
//     marginBottom: 2,
//   },
//   contactSubtext: {
//     fontSize: 13,
//     color: AppColor.darkGrey,
//     fontFamily: AppFontFamily.FIGTREE_REGULAR,
//   },
//   contactInfo: {
//     flex: 1,
//   },
//   textInput: {
//     color: AppColor.cadetGrey,
//     paddingVertical: 6,
//     paddingHorizontal: 0,
//     fontSize: 14,
//     lineHeight: 17,
//     fontFamily: AppFontFamily.FIGTREE_REGULAR,
//   },
//   inputContainerStyle: {
//     padding: 0,
//     borderRadius: 50,
//     paddingHorizontal: 12,
//     borderColor: AppColor.inputBorder,
//   },
// });
