// import React, { useEffect, useState, useMemo } from "react";
// import {
//   Image,
//   StyleSheet,
//   FlatList,
//   Pressable,
//   View,
//   TouchableOpacity,
//   Text,
// } from "react-native";
// import {
//   DrawerContentComponentProps,
//   DrawerContentScrollView,
//   DrawerItemList,
// } from "@react-navigation/drawer";
// import { useSelector } from "react-redux";
// import { type State } from "../store/app";
// import AppText from "../components/UI/AppText";
// import { AppFontFamily } from "../theme/AppFontFamily";
// import { formatPhoneNumber } from "../util/behavior";
// import { navigationRef } from "../util/navigation";

// export default function DrawerContent(
//   props: DrawerContentComponentProps
// ): React.ReactNode {
//   const user = useSelector((state: State) => state.user);
//   const userData = useSelector((state: State) => state.appUser.userData);
//   const style = useStyle();
//   const BlingLogo = require("../../assets/icons/Logowrap.png");

//   const [userInitials, setUserInitials] = useState({ first: "", last: "" });
//   // const [userList, setUserList] = useState<any[]>([]);
//   // const [selectedAgentId, setSelectedAgentId] = useState<
//   //   number | null | undefined | string
//   // >(null);

//   const [businessList, setBusinessList] = useState<any[]>([]);
//   const [selectedUserId, setSelectedUserId] = useState<number | null | undefined | string>(null);

//   useEffect(() => {
//     if (user && user.status == "fulfilled" && user?.name) {
//       const [firstName = "", lastName = ""] = user?.name?.split(" ");
//       setUserInitials({
//         first: firstName.charAt(0),
//         last: lastName.charAt(0),
//       });
//     }
//   }, [user]);
//   useEffect(() => {
//     const fetchUsers = async () => {
//       try {
//         // const response = await fetch(
//         //   `https://www.bling-center.com/platform/user/list/100`
//         // );
//         const response = await fetch(`https://www.bling-center.com/platform/user/list/${user?.userId}`);
//         const result = await response.json();
//         // setUserList(result?.data?.users ?? []);
//         console.log("result",result)
//         setBusinessList(result?.data?.business ?? []);
//       } catch (err) {
//         console.error("❌ Error fetching user list:", err);
//       }
//     };
//     fetchUsers();
//   }, []);

//   const handleUserSelect = async (agentId: number | string | null) => {
//     // setSelectedAgentId(agentId);
//     setSelectedUserId(agentId);
//     console.log("agentId",agentId ,user)
//     try {
//       const response = await fetch(
//         `https://www.bling-center.com/client/80853?session=I5v244z&id=5953`
//       );
//       // const response = await fetch(
//       //   `https://www.bling-center.com/client/${user?.userId}?session=I5v244z&id=${agentId}`
//       // );
//       const result = await response.json();
//     // console.log("userData",userData)
//       console.log("📥 Selected User Detail:", result);
//       // TODO: Dispatch/store the result or navigate, as needed
//     } catch (err) {
//       console.error("❌ Error fetching selected user detail:", err);
//     }
//   };

//   return (
//     <View style={[style.fill, style.container]}>
//       <View style={style.logoWrapper}>
//         <Image source={BlingLogo} style={style.logo} />
//       </View>
//       <View style={style.wrapper}>
//         <TouchableOpacity
//           onPress={() => navigationRef.current?.navigate("ProfileContainer")}
//           style={style.userSection}
//         >
//           {userData?.image ? (
//             <Image
//               source={{ uri: `data:image/png;base64, ${userData?.image}` }}
//               style={style.image}
//             />
//           ) : (
//             <View style={style.nameWrapper}>
//               <AppText style={style.nameIcon}>
//                 {userInitials.first}
//                 {userInitials.last}
//               </AppText>
//             </View>
//           )}
//           <View style={style.detail}>
//             <AppText style={style.name}>
//               {user.status == "fulfilled" && user?.name}
//             </AppText>
//             <AppText style={style.email}>
//               {formatPhoneNumber(userData?.phoneNumber)}
//             </AppText>
//           </View>
//         </TouchableOpacity>
//       </View>
//       {/* <View style={style.dropdownWrapper}>
//         <Picker
//           selectedValue={selectedUserId}
//           // selectedValue={selectedAgentId}
//           onValueChange={(value) => handleUserSelect(value)}
//           style={style.picker}
//           dropdownIconColor="#fff"
//         >
//           <Picker.Item style={style.dropdownLabel} label="Switch Profile" value={null} />
//           {businessList.map((user,i) => (
//             // <Picker.Item
//             //   key={`${i}${user.agentId}item`}
//             //   label={`${user.friendlyName || user.name || user.email} (${user.role})`}
//             //   value={user.agentId}
//             // />
//             <Picker.Item
//               key={`${user.subClientId}${i}`}
//               label={user.username || "Unnamed"}
//               value={user.subClientId}
//             />
//           ))}
//         </Picker>
//       </View> */}
//        <View style={style.dropdownWrapper}>
//           <View style={style.row}>
//             <Image
//               source={require("../../assets/icons/person-icon.png")} // Replace with actual icon
//               style={style.avatar}
//             />
//             <Text style={style.dropdownLabel}>
//               {selectedUser?.friendlyName || "Switch Profile"}
//             </Text>
//           </View>
//           <View style={style.modalContent}>
//             <FlatList
//               data={userList}
//               keyExtractor={(item) => `${item.agentId}`}
//               renderItem={({ item }) => (
//                 <Pressable
//                   onPress={() => {
//                     setSelectedUser(item);
//                     setModalVisible(false);
//                     handleUserSelect(item.agentId);
//                   }}
//                   style={style.modalItem}
//                 >
//                   <View style={style.row}>
//                     <Image
//                       source={require(`${item.image}`)}
//                       style={style.avatar}
//                     />
//                     <View>
//                       <Text style={style.nameDropdown}>
//                         {item.friendlyName || item.name || item.email}
//                       </Text>
//                       <Text style={style.subText}>{item.role}</Text>
//                     </View>
//                   </View>
//                 </Pressable>
//               )}
//             />
//           </View>
//       </View>
//       <DrawerContentScrollView {...props}>
//         <DrawerItemList {...props} />
//       </DrawerContentScrollView>

//       <View style={style.notes}>
//         {/* <AppText style={style.versionText}>
//           For best experience, please use Bling on your Desktop or Laptop Chrome
//           Browser
//         </AppText> */}
//         <AppText style={style.versionText}>Version 1.0.24</AppText>
//       </View>
//     </View>
//   );
// }

// function useStyle() {
//   return useMemo(
//     () =>
//       StyleSheet.create({
//         fill: {
//           flex: 1,
//         },
//         container: {
//           backgroundColor: "#4e3896",
//         },
//         view: {
//           padding: 20,
//           borderTopWidth: 1,
//           borderColor: "#ccc",
//           borderBottomWidth: 1,
//         },
//         logoutText: {
//           fontFamily: AppFontFamily.INTER_MEDIUM,
//           color: "white",
//           letterSpacing: 0.6,
//           marginLeft: 30,
//         },
//         logoWrapper: {
//           width: "100%",
//           paddingHorizontal: 5,
//           paddingVertical: 10,
//           marginVertical: 6,
//         },
//         logo: {
//           height: 32,
//           width: 142,
//           tintColor: "white",
//           maxWidth: "100%",
//           marginTop: 10,
//         },
//         wrapper: {
//           padding: 10,
//           marginBottom: 15,

//           backgroundColor: "#694e88",
//         },
//         name: {
//           marginBottom: 5,
//           fontSize: 15,
//           color: "white",
//           fontFamily: AppFontFamily.INTER_SEMI_BOLD,
//         },
//         email: {
//           color: "white",
//           fontSize: 13,
//           letterSpacing: 0.5,
//         },
//         nameWrapper: {
//           backgroundColor: "#855cf8",
//           padding: 15,
//           borderRadius: 50,
//           height: 50,
//           width: 50,
//           justifyContent: "center",
//           alignItems: "center",
//         },
//         detail: {
//           marginLeft: 10,
//           flex: 1,
//         },
//         userSection: {
//           flexDirection: "row",
//           alignItems: "center",
//         },
//         nameIcon: {
//           color: "white",
//           fontSize: 15,
//           letterSpacing: 0.5,
//           textAlign: "center",
//         },
//         rowVerticalCenter: {
//           flexDirection: "row",
//           alignItems: "center",
//         },
//         versionText: {
//           fontFamily: AppFontFamily.INTER_MEDIUM,
//           color: "gray",
//           letterSpacing: 0.6,
//           textAlign: "center",
//           fontSize: 13,
//           marginTop: 10,
//         },
//         notes: {
//           padding: 20,
//         },
//         image: {
//           borderRadius: 50,
//           height: 50,
//           width: 50,
//           justifyContent: "center",
//           alignItems: "center",
//         },
//         // dropdownWrapper: {
//           //   marginHorizontal: 16,
//           //   backgroundColor: "#694e88",
//           //   borderRadius: 8,
//           //   paddingHorizontal: 12,
//           //   paddingVertical: 8,
//         // },
//         // dropdownLabel: {
//         //   color: "#4b5563",
//         //   fontSize: 14,
//         //   marginBottom: 4,
//         //   fontFamily: AppFontFamily.INTER_MEDIUM,
//         // },
//         picker: {
//           color: "white",
//           fontSize: 22,
//           fontFamily: AppFontFamily.INTER_MEDIUM,
//           backgroundColor: "#4e3896",
//         },
//         pickerTrigger: {
//           backgroundColor: "#1a1a1a",
//           padding: 12,
//           borderRadius: 8,
//         },
//         dropdownWrapper: {
//           marginHorizontal: 16,
//           marginTop: 8,
//         },
//         row: {
//           flexDirection: "row",
//           alignItems: "center",
//           gap: 12,
//         },
//         avatar: {
//           width: 24,
//           height: 24,
//           marginRight: 8,
//           tintColor: "#3b82f6", // blue
//         },
//         dropdownLabel: {
//           color: "#fef08a", // soft yellow
//           fontSize: 16,
//           fontWeight: "500",
//         },
//         modalContent: {
//           backgroundColor: "#1a1a1a",
//           borderRadius: 8,
//           padding: 12,
//         },
//         modalItem: {
//           paddingVertical: 12,
//           borderBottomColor: "#333",
//           borderBottomWidth: 1,
//         },
//         nameDropdown: {
//           color: "#fff",
//           fontSize: 16,
//           fontWeight: "500",
//         },
//         subText: {
//           color: "#aaa",
//           fontSize: 12,
//         },

//       }),
//     []
//   );
// }
import React, { useEffect, useState, useMemo } from "react";
import {
  Image,
  StyleSheet,
  FlatList,
  Pressable,
  View,
  TouchableOpacity,
  Text,
  ScrollView, 
} from "react-native";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useSelector } from "react-redux";
import { type State } from "../store/app";
import AppText from "../components/UI/AppText";
import { AppFontFamily } from "../theme/AppFontFamily";
import { formatPhoneNumber } from "../util/behavior";
import { navigationRef } from "../util/navigation";
import { Icon } from "react-native-paper";

export default function DrawerContent(
  props: DrawerContentComponentProps
): React.ReactNode {
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData);
  const style = useStyle();
  const BlingLogo = require("../../assets/icons/Logowrap.png");

  const [userInitials, setUserInitials] = useState({ first: "", last: "" });
  const [userList, setUserList] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (user && user.status === "fulfilled" && user?.name) {
      const [firstName = "", lastName = ""] = user?.name?.split(" ");
      setUserInitials({
        first: firstName.charAt(0),
        last: lastName.charAt(0),
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(
          `https://www.bling-center.com/platform/user/list/100`
        );
        const result = await response.json();
        setUserList(result?.data?.users ?? []);
      } catch (err) {
        console.error("❌ Error fetching user list:", err);
      }
    };
    fetchUsers();
  }, []);

  const handleUserSelect = async (agentId: number | string | null) => {
    try {
      const response = await fetch(
        `https://www.bling-center.com/client/80853?session=I5v244z&id=5953`
      );
      const result = await response.json();
      console.log("📥 Selected User Detail:", result);
    } catch (err) {
      console.error("❌ Error fetching selected user detail:", err);
    }
  };

  return (
    <View style={[style.fill, style.container]}>
      <View style={style.logoWrapper}>
        <Image source={BlingLogo} style={style.logo} />
      </View>

      <View style={style.wrapper}>
        <TouchableOpacity
          onPress={() => setModalVisible(!modalVisible)}
          // onPress={() => navigationRef.current?.navigate("ProfileContainer")}
          style={style.userSection}
        >
          {userData?.image ? (
            <Image
              source={{ uri: `data:image/png;base64, ${userData?.image}` }}
              style={style.image}
            />
          ) : (
            <View style={style.nameWrapper}>
              <AppText style={style.nameIcon}>
                {userInitials.first}
                {userInitials.last}
              </AppText>
            </View>
          )}
          <View style={style.detail}>
            <AppText style={style.name}>
              {user.status === "fulfilled" && user?.name}
            </AppText>
            <AppText style={style.email}>
              {formatPhoneNumber(userData?.phoneNumber)}
            </AppText>
          </View>
          <Icon source={modalVisible ? "menu-up" : "menu-down" } size={20}/> 
        </TouchableOpacity>
      </View>  
      <DrawerContentScrollView {...props} >
      <View style={style.dropdownWrapper}>
        {/* <Pressable onPress={() => setModalVisible(!modalVisible)}>
          <View style={style.row}>
           {selectedUser?.data?.client?.image && <Image
              source={selectedUser?.data?.client?.image &&{ uri: selectedUser.image }  }
              style={style.avatar}
            />}
           <Text style={style.dropdownLabel}>
              {selectedUser?.friendlyName || "Switch Profile"}
            </Text>  
            <View style={style.detail}>
              <AppText style={style.name}>
                {selectedUser ? selectedUser?.friendlyName : "Switch Profile"}
              </AppText>
              <AppText style={style.email}>{selectedUser?.email}</AppText>
            </View> 
          </View>
        </Pressable>  */}
        {modalVisible && (
          <View style={style.modalContent}>
            <FlatList
              data={userList}
              showsVerticalScrollIndicator={false} 
              keyExtractor={(item) => `${item.agentId}`}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    setSelectedUser(item);
                    setModalVisible(false);
                    handleUserSelect(item.agentId);
                  }}
                  style={style.modalItem}
                  
                >
                  <View style={style.row}>
                  {item?.image ? (
            <Image
              source={{ uri: `data:image/png;base64, ${item?.image}` }}
              style={style.image}
            />
          ) : (
            <View style={style.nameWrapper}>
              <AppText style={style.nameIcon}>
                {userInitials.first}
                {userInitials.last}
              </AppText>
            </View>
          )}
                    <View>
                      <Text style={style.nameDropdown}>
                        {item.friendlyName || item.name || item.email}
                      </Text>
                      <Text style={style.subText}>{item.role}</Text>
                    </View>
                  </View>
                </Pressable>
              )}
            />
          </View>
        )}
      </View> 
        <DrawerItemList {...props} />
      </DrawerContentScrollView> 
      <View style={style.notes}>
        <AppText style={style.versionText}>Version 1.0.24</AppText>
      </View>
    </View>
  );
}

function useStyle() {
  return useMemo(
    () =>
      StyleSheet.create({
        fill: { flex: 1 },
        container: { backgroundColor: "#4e3896" },
        logoWrapper: {
          width: "100%",
          paddingHorizontal: 5,
          paddingVertical: 10,
          marginVertical: 6,
        },
        logo: {
          height: 32,
          width: 142,
          tintColor: "white",
          maxWidth: "100%",
          marginTop: 10,
        },
        wrapper: {
          padding: 10,
          marginBottom: 15,
          backgroundColor: "#694e88",
        },
        name: {
          marginBottom: 5,
          fontSize: 15,
          color: "white",
          fontFamily: AppFontFamily.INTER_SEMI_BOLD,
        },
        email: {
          color: "white",
          fontSize: 13,
          letterSpacing: 0.5,
        },
        nameWrapper: {
          backgroundColor: "#855cf8",
          padding: 15,
          borderRadius: 50,
          height: 50,
          width: 50,
          justifyContent: "center",
          alignItems: "center",
        },
        detail: {
          marginLeft: 10,
          flex: 1,
        },
        userSection: {
          flexDirection: "row",
          alignItems: "center",
        },
        nameIcon: {
          color: "white",
          fontSize: 15,
          letterSpacing: 0.5,
          textAlign: "center",
        },
        versionText: {
          fontFamily: AppFontFamily.INTER_MEDIUM,
          color: "gray",
          letterSpacing: 0.6,
          textAlign: "center",
          fontSize: 13,
          marginTop: 10,
        },
        notes: {
          padding: 20,
        },
        image: {
          borderRadius: 50,
          height: 50,
          width: 50,
        },
        dropdownWrapper: {
          marginHorizontal: 16,
          marginTop: 8,
        },
        row: {
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        },
        avatar: {
          width: 24,
          height: 24,
          marginRight: 8,
          borderRadius: 12,
          tintColor: "#3b82f6",
        },
        dropdownLabel: {
          color: "#fef08a",
          fontSize: 16,
          fontWeight: "500",
        },
        modalContent: {
          backgroundColor: "#4e3896",
          borderRadius: 8,
          padding: 12,
          // maxHeight: 250,
        },
        modalItem: {
          paddingVertical: 12,
          borderBottomColor: "#999",
          borderBottomWidth: 1,
        },
        nameDropdown: {
          color: "#fff",
          fontSize: 16,
          fontWeight: "500",
        },
        subText: {
          color: "#aaa",
          fontSize: 12,
        },
      }),
    []
  );
}
