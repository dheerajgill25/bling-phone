// import {
//   View,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   Dimensions,
//   Platform,
//   Keyboard,
// } from "react-native";
// import React, { useState } from "react";
// import { Modal, TextInput, Dialog } from "react-native-paper";
// import { auth } from "../../util/auth";
// import { useSelector } from "react-redux";
// import { State } from "../../store/app";
// import AppText from "../../components/UI/AppText";
// import AppButton from "../../components/UI/AppButton";
// import { AppColor } from "../../theme/AppColor";
// import Icon from "react-native-vector-icons/Ionicons";
// import { AppFontFamily } from "../../theme/AppFontFamily";
// import { useKeyboard } from "../../hooks/useKeyboard";
// import { showAlert } from "../../components/Alert";
// import { useHeaderHeight } from "@react-navigation/elements";
// const ChatInit = ({
//   isVisble,
//   onClose,
// }: {
//   isVisble: boolean;
//   onClose: () => void;
// }) => {
//   const [query, setQuery] = useState("");
//   const user = useSelector((state: State) => state.user);
//   const [suggestions, setSuggestions] = useState<any>([]);
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [message, setMessage] = useState("");
//   const [bottom, setBottom] = React.useState(0);
//   const { keyboardHeight, keyboardShown } = useKeyboard();
//   const phoneBling = useSelector(
//     (state: State) => state.callHistory?.phoneNumber
//   );
//   const [inputFocus, setInputFocus] = useState(false);
//   const handleInputChange = (text: string) => {
//     let timeout: any = 0;
//     timeout = setTimeout(async () => {
//       //@ts-ignore
//       const filteredData = await auth.getCrmContacts(user?.userId, text);
//       const resultArray = Object.keys(filteredData).map((element) => {
//         return element.trim() != ""
//           ? `${element}(${filteredData[element]})`
//           : filteredData[element];
//       });
//       if (resultArray?.length > 0) {
//         const _suggestion = resultArray.join(",").split(",");
//         setSuggestions(_suggestion);
//       } else {
//         setSuggestions([]);
//       }
//     }, 1000);
//     setQuery(text);
//     setPhoneNumber(text);
//   };
//   const extractNumber = (input: string): string | null => {
//     const match = input?.match(/\((\d+)\)/);
//     return match ? match[1] : input;
//   };
//   const handleSelectSuggestion = (item: any) => {
//     const extractedNumber = extractNumber(item);
//     setPhoneNumber(String(extractedNumber));
//     setQuery(item);
//     setSuggestions([]);
//   };
//   const handleSend = () => {
//     let _phone = `+${phoneNumber}`;
//     if (_phone && _phone.length >= 10 && message) {
//       auth.sendMessage(
//         _phone,
//         phoneBling?.blingPhoneNumber,
//         message,
//         //@ts-ignore
//         user?.userId,
//         "",
//         "",
//         1,
//         true,
//         (success) => {
//           if (success) {
//             onClose();
//           }
//         }
//       );
//     } else {
//       showAlert({ message: "Please enter valid number" });
//     }
//   };

//   React.useEffect(() => {
//     function onKeyboardChange(e: any) {
//       if (e.endCoordinates?.screenY <= e.startCoordinates?.screenY)
//         setBottom(e?.endCoordinates?.height / 2);
//       else setBottom(0);
//     }

//     if (Platform.OS === "ios") {
//       const subscription = Keyboard.addListener(
//         "keyboardWillChangeFrame",
//         onKeyboardChange
//       );
//       return () => subscription.remove();
//     }

//     const subscriptions = [
//       Keyboard.addListener("keyboardDidHide", onKeyboardChange),
//       Keyboard.addListener("keyboardDidShow", onKeyboardChange),
//     ];
//     return () => subscriptions.forEach((subscription) => subscription.remove());
//   }, []);
//   const height = useHeaderHeight();
//   const _keyboardHeight = bottom > 0 ? bottom : keyboardHeight / 2;
//   return (
//     <Dialog
//       style={{
//         bottom: Platform.OS == "ios" ? _keyboardHeight - height : 0,
//         backgroundColor: "#fff",
//       }}
//       visible={isVisble}
//       onDismiss={onClose}
//     >
//       <View style={styles.container}>
//         <View style={styles.closeWrap}>
//           <AppText style={styles.heading}>Compose a new message</AppText>
//           <TouchableOpacity onPress={() => onClose()}>
//             <Icon
//               name="close-circle-outline"
//               size={23}
//               color={AppColor.primary}
//             />
//           </TouchableOpacity>
//         </View>
//         <View style={{ padding: 20 }}>
//           <TextInput
//             style={styles.searchInput}
//             value={query}
//             onChangeText={handleInputChange}
//             placeholder="Search..."
//             autoFocus={!message}
//             textColor="black"
//           />
//           {suggestions.length > 0 && !inputFocus && (
//             <FlatList
//               data={suggestions}
//               keyExtractor={(item) => item}
//               renderItem={({ item }) => (
//                 <TouchableOpacity onPress={() => handleSelectSuggestion(item)}>
//                   <AppText style={styles.suggestionItem}>{item}</AppText>
//                 </TouchableOpacity>
//               )}
//               style={{
//                 flexGrow: 0,
//                 minHeight: 200,
//               }}
//               keyboardShouldPersistTaps="always"
//             />
//           )}
//           <View style={styles.messageContainer}>
//             <TextInput
//               style={[styles.input]}
//               value={message}
//               onChangeText={setMessage}
//               placeholder="Message..."
//               numberOfLines={4}
//               multiline={true}
//               editable={!!phoneNumber}
//               onFocus={() => setInputFocus(true)}
//               onBlur={() => setInputFocus(false)}
//               dense
//               mode="outlined"
//               textColor="black"
//             />
//           </View>
//           <View style={styles.buttonContainer}>
//             <AppButton
//               onPress={onClose}
//               buttonStyle={{
//                 backgroundColor: AppColor.red,
//                 flex: 1,
//                 marginRight: 15,
//               }}
//               label="Close"
//             />
//             <AppButton
//               onPress={handleSend}
//               disabled={!message}
//               buttonStyle={{
//                 backgroundColor: !message ? "gray" : AppColor.primary,
//                 flex: 1,
//               }}
//               label="Send"
//             />
//           </View>
//         </View>
//       </View>
//     </Dialog>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     marginTop: 10,
//     overflow: "hidden",
//     height: Dimensions.get("window").height / 1.8,
//   },
//   input: {
//     borderColor: "gray",
//     borderWidth: 0,
//     minHeight: Platform.OS == "ios" ? 120 : 50,
//     overflow: "hidden",
//     height: 230,
//     backgroundColor: "white",
//   },

//   searchInput: {
//     height: 40,
//     borderColor: "gray",
//     borderWidth: 1,
//     paddingHorizontal: 10,
//     backgroundColor: "white",
//   },

//   suggestionItem: {
//     padding: 10,
//     color: AppColor.textPrimary,
//   },
//   messageContainer: {
//     marginVertical: 10,
//   },
//   closeWrap: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingBottom: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#ddd",
//     paddingHorizontal: 20,
//   },
//   heading: {
//     fontSize: 16,
//     color: AppColor.primary,
//     fontFamily: AppFontFamily.INTER_SEMI_BOLD,
//   },
//   buttonContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
// });

// export default ChatInit;"use client"

import { View, StyleSheet, FlatList, TouchableOpacity, Dimensions, Platform, Keyboard } from "react-native"
import React, { useState } from "react"
import { TextInput, Dialog } from "react-native-paper"
import { auth } from "../../util/auth"
import { useSelector } from "react-redux"
import type { State } from "../../store/app"
import AppText from "../../components/UI/AppText"
import AppButton from "../../components/UI/AppButton"
import { AppColor } from "../../theme/AppColor"
import Icon from "react-native-vector-icons/Ionicons"
import { AppFontFamily } from "../../theme/AppFontFamily"
import { useKeyboard } from "../../hooks/useKeyboard"
import { showAlert } from "../../components/Alert"
import { useHeaderHeight } from "@react-navigation/elements"
import { socketService } from "../../service/socketService"

const ChatInit = ({ isVisble, onClose }: { isVisble: boolean; onClose: () => void }) => {
  const [query, setQuery] = useState("")
  const user = useSelector((state: State) => state.user)
  const [suggestions, setSuggestions] = useState<any>([])
  const [phoneNumber, setPhoneNumber] = useState("")
  const [message, setMessage] = useState("")
  const [bottom, setBottom] = React.useState(0)
  const { keyboardHeight, keyboardShown } = useKeyboard()
  const phoneBling = useSelector((state: State) => state.callHistory?.phoneNumber)
  const userData = useSelector((state: State) => state.appUser.userData)
  const [inputFocus, setInputFocus] = useState(false)

  const handleInputChange = (text: string) => {
    let timeout: any = 0
    timeout = setTimeout(async () => {
      //@ts-ignore
      const filteredData = await auth.getCrmContacts(user?.userId, text)
      const resultArray = Object.keys(filteredData).map((element) => {
        return element.trim() != "" ? `${element}(${filteredData[element]})` : filteredData[element]
      })
      if (resultArray?.length > 0) {
        const _suggestion = resultArray.join(",").split(",")
        setSuggestions(_suggestion)
      } else {
        setSuggestions([])
      }
    }, 1000)
    setQuery(text)
    setPhoneNumber(text)
  }

  const extractNumber = (input: string): string | null => {
    const match = input?.match(/$$(\d+)$$/)
    return match ? match[1] : input
  }

  const handleSelectSuggestion = (item: any) => {
    const extractedNumber = extractNumber(item)
    setPhoneNumber(String(extractedNumber))
    setQuery(item)
    setSuggestions([])
  }

  const handleSend = () => {
    const _phone = `+${phoneNumber}`
    if (_phone && _phone.length >= 10 && message) {
      // Send message via Socket.IO if connected
      if (socketService.isSocketConnected()) {
        socketService.sendMessage(
          _phone,
          phoneBling?.blingPhoneNumber || userData?.phoneNumber,
          message,
          //@ts-ignore
          user?.userId,
          "",
          "",
          1,
          true,
          (success) => {
            if (success) {
              onClose()
            }
          },
        )
      } else {
        // Fallback to HTTP API
        // auth.sendMessage(
        //   _phone,
        //   phoneBling?.blingPhoneNumber || userData?.phoneNumber,
        //   message,
        //   //@ts-ignore
        //   user?.userId,
        //   "",
        //   "",
        //   1,
        //   true,
        //   (success) => {
        //     if (success) {
        //       onClose()
        //     }
        //   },
        // )
      }
    } else {
      showAlert({ message: "Please enter valid number" })
    }
  }

  React.useEffect(() => {
    function onKeyboardChange(e: any) {
      if (e.endCoordinates?.screenY <= e.startCoordinates?.screenY) setBottom(e?.endCoordinates?.height / 2)
      else setBottom(0)
    }

    if (Platform.OS === "ios") {
      const subscription = Keyboard.addListener("keyboardWillChangeFrame", onKeyboardChange)
      return () => subscription.remove()
    }

    const subscriptions = [
      Keyboard.addListener("keyboardDidHide", onKeyboardChange),
      Keyboard.addListener("keyboardDidShow", onKeyboardChange),
    ]
    return () => subscriptions.forEach((subscription) => subscription.remove())
  }, [])

  const height = useHeaderHeight()
  const _keyboardHeight = bottom > 0 ? bottom : keyboardHeight / 2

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
            <Icon name="close-circle-outline" size={23} color={AppColor.primary} />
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
  )
}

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
})

export default ChatInit
