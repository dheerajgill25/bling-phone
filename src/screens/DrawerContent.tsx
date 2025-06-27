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
//         //   `${defaultUrl}/platform/user/list/100`
//         // );
//         const response = await fetch(`${defaultUrl}/platform/user/list/${user?.userId}`);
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
//         `${defaultUrl}/client/80853?session=I5v244z&id=5953`
//       );
//       // const response = await fetch(
//       //   `${defaultUrl}/client/${user?.userId}?session=I5v244z&id=${agentId}`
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
import { useDispatch, useSelector } from "react-redux";
import { appDispatch, type State } from "../store/app";
import AppText from "../components/UI/AppText";
import { AppFontFamily } from "../theme/AppFontFamily";
import { formatPhoneNumber } from "../util/behavior";
import { navigationRef } from "../util/navigation";
import { Icon } from "react-native-paper";
import {
  setUserClientData,
  appendDialerDataToUser,
  setBusinessList,
  setCurrentBusinessId,
  resetToOriginalUser,
  setUserData,
} from "../store/appUser";
import { loginAndRegisterSlice } from "../store/loginAndRegister";
import { setFeaturesSuccess } from "../store/featuresSlice"; 
import { defaultUrl } from "../util/fetch";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getQuery } from "../util/query";

export default function DrawerContent(
  props: DrawerContentComponentProps
): React.ReactNode {
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData); 
  console.log('userData dfdsfdsfds',userData?.client?.id)
  const originalUserData = useSelector(
    (state: State) => state.appUser.originalUserData
  );    
  console.log("originalUserData",originalUserData?.phoneNumber)
  console.log("originalUserData",userData?.clientId)
  const businessList = useSelector((state: State) => state.appUser.businessList)
  const currentBusinessId = useSelector((state: State) => state.appUser.currentBusinessId)

  const style = useStyle();
  const BlingLogo = require("../../assets/icons/Logowrap.png");
  const dispatch = useDispatch();
  const [userInitials, setUserInitials] = useState({ first: "", last: "" }); 
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const COLORS = ["#3498db", "#e74c3c", "#f1c40f", "#9b59b6", "#1abc9c"];  
  
  useEffect(() => {
    const fetchUsersList = async () => {
      if (!originalUserData?.clientId) return  
      try {
        const response = await fetch(`${defaultUrl}/platform/user/list/${originalUserData?.clientId}`)
        const result = await response.json() 
        if (result?.data?.business) {
          dispatch(setBusinessList(result.data.business))
        }
      } catch (err) {
        console.error("❌ Error fetching business list:", err)
      }
    }

    fetchUsersList()
  }, [originalUserData?.clientId, dispatch])
  // useEffect(() => {
  //   const fetchProfileData = async () => {
  //     try {
  //       const profileData = await AsyncStorage.getItem("profileData");
  //       if (profileData) {
  //         const parsedData = JSON.parse(profileData);
  //         appDispatch(setUserData(parsedData));
  //       }
  //     } catch (error) {
  //       console.error("Error reading profile data", error);
  //     }
  //   };
  
  //   fetchProfileData();
  // }, []);
  useEffect(() => {
    if (user && user.status === "fulfilled" && user?.name ) {
      const [firstName = "", lastName = ""] =
        userData?.fullName?.split(" ") ||
        userData?.businessName?.split(" ") ||
        user?.name?.split(" ");
      setUserInitials({
        first: firstName.charAt(0),
        last: lastName.charAt(0),
      });
    }
  }, [user,userData]);

  const callDialerAPI = async (clientId: string) => {
    try {
      const response = await fetch(`${defaultUrl}/platform/extend/client?clientId=${clientId}`)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const dialerData = await response.json()

      // Append dialer data to userData.client instead of userData directly
      dispatch(appendDialerDataToUser(dialerData))

      // Also update features slice if needed
      dispatch(setFeaturesSuccess(dialerData))

      console.log("📞 Dialer API Response appended to userData.client:", dialerData)
    } catch (err) {
      console.error("❌ Error calling Dialer API:", err)
    }
  }
  const handleBusinessSwitch = async (selectedUser: any) => {
    if (loading) return
    setLoading(true) 
    try {
      const userData = await AsyncStorage.getItem("loggedInUser");
     if (!userData) {
      console.error("❌ No loggedInUser found in AsyncStorage");
      return;
      }
      const parsedUser = JSON.parse(userData);
      const sessionToken = parsedUser?.token;
      console.log("first",selectedUser.subClientId,sessionToken,selectedUser.clientId)
    if (!sessionToken) {
      console.error("❌ Session token missing");
      return;
    } 
      const response = await fetch(
        `${defaultUrl}/platform/client/${selectedUser.subClientId}?session=${sessionToken}&id=${selectedUser.clientId}`,  
      ) 
      const result = await response.json() 
 
      if (result) {  
        await callDialerAPI(selectedUser.clientId || selectedUser.subClientId)  
        console.log('resfdshfdskjfdkjsfkjdshfdskjfds', result)
        dispatch(setUserData(result))
        dispatch(setCurrentBusinessId(selectedUser))
        console.log("✅ Business switched successfully:", result)
      }
    } catch (err) {
      console.error("❌ Error switching Business profile:", err)
    } finally {
      setLoading(false)
      setModalVisible(false)
    }
  }
  const handleSwitchToOriginal = async () => {
    if (loading || !originalUserData) return;

    setLoading(true);
    try {
      // Reset to original user data
      dispatch(resetToOriginalUser());

      // Call Dialer API with original clientId
      await callDialerAPI(originalUserData.clientId);

      console.log("✅ Switched back to original user");
    } catch (err) {
      console.error("❌ Error switching to original user:", err);
    } finally {
      setLoading(false);
      setModalVisible(false);
    }
  };
  const combinedUserList = useMemo(() => {
    const list = [...businessList]

    if (currentBusinessId?.clientId && originalUserData) {
      list.unshift({
        id: "original", 
        subClientId: "original", 
        fullName: originalUserData.client?.fullName || originalUserData.client?.businessName || "Original Profile", 
        username: "original",  
        email: originalUserData.client?.email || originalUserData.email,
        roleType: "Original Account",  
        image: originalUserData.image,
        isOriginal: true,
      })
    }

    return list
  }, [businessList, currentBusinessId?.clientId, originalUserData])

  const handleUserSelect = async (item: any) => { 
    if (item?.isOriginal) {
      await handleSwitchToOriginal();
    } else {
      await handleBusinessSwitch(item);
    }
    setSelectedUser(item);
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
          disabled={loading}
        >
          {userData?.image ? (
            <Image
              source={{ uri: `data:image/png;base64, ${userData?.image}`}}
              style={style.image}
            />
          ) : (
            <View style={style.nameWrapper}>
              <AppText style={style.nameIcon}>{userInitials.first}</AppText>
            </View>
          )}
          <View style={style.detail}>
            <AppText style={style.name}>
              {user.status === "fulfilled" &&
                (userData?.fullName ||
                  userData?.businessName ||
                  user?.name)}
            </AppText>
            <AppText style={style.email}>
              {formatPhoneNumber(originalUserData?.phoneNumber)}
              {/* {formatPhoneNumber(userData?.phoneNumber)} */}
            </AppText>
            {currentBusinessId?.clientId && (
              <AppText style={style.businessIndicator}>
                Business Profile Active
              </AppText>
            )}
          </View>
         {combinedUserList.length > 0 &&( <Icon
            source={modalVisible ? "menu-up" : "menu-down"}
            color="#fff"
            size={20}
          />)}
        </TouchableOpacity>
      </View>
      <DrawerContentScrollView {...props}>
        {combinedUserList.length > 0 &&
        <View style={style.dropdownWrapper}>
          {modalVisible && (
            <View style={style.modalContent}>
              <AppText fontSize={14} style={style.allUserText}>
                {loading ? "Switching..." : "All Profiles"}
              </AppText>
              {combinedUserList.map((item, i) => (
                <Pressable
                  onPress={() => handleUserSelect(item)}
                  key={`${item.agentId} ${i}`}
                  style={[
                    style.modalItem,
                    selectedUser?.subClientId === item?.subClientId && style.selectedAgent,
                    loading && style.disabledItem,
                  ]}
                  disabled={loading}
                >
                  <View style={style.row}>
                  {item?.image ? (
                      <Image
                        source={{
                          uri: `data:image/png;base64, ${item?.image}`,
                        }}
                        style={style.image}
                      />
                    ) : (
                      <View
                        style={[
                          style.nameWrapper,
                          {
                            backgroundColor: item.isOriginal
                              ? "#855cf8"
                              : COLORS[i % COLORS.length],
                          },
                        ]}
                      >
                         <AppText style={style.nameIcon}> 
                         {item.username?.charAt(0) || item.fullName?.charAt(0) || item.email?.charAt(0)}
                        </AppText>
                      </View>
                    )}
                    <View>
                    <Text style={[style.nameDropdown, item.isOriginal && style.originalUserText]} numberOfLines={1} ellipsizeMode="tail"> 
                        {item.isOriginal
                          ? `${item.fullName} (Original)`
                          : `${item.username} `}
                      </Text> 
                      <Text style={style.subText}>{item.roleType} </Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>}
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
          // backgroundColor: "#694e88",

          backgroundColor: "#4327a3",
          shadowColor: "#fff",
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
        },
        selectedAgent: {
          padding: 10,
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
        
        businessIndicator: {
          color: "#fef08a",
          fontSize: 11,
          fontStyle: "italic",
          marginTop: 2,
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
          textTransform: "capitalize",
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
          marginHorizontal: 12,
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
          backgroundColor: "#4327a3",
          borderRadius: 8,
          // maxHeight: 250,
          shadowColor: "#fff",
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
          marginBottom: 10,
        },
        allUserText: {
          color: "#fff",
          paddingVertical: 8,
          paddingHorizontal: 12,
          fontFamily: AppFontFamily.INTER_MEDIUM,
        },
        modalItem: {
          padding: 12,
          marginBottom: 12,
          backgroundColor: "#4327a3",
          shadowColor: "#fff",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 1,
          elevation: 4,
        },
        nameDropdown: {
          color: "#fff",
          fontSize: 16,
          fontWeight: "500",
          width:170,   
        },
        
        disabledItem: {
          opacity: 0.6,
        },
        
        originalUserText: {
          color: "#fef08a",
          fontWeight: "600",
        },
        subText: {
          color: "#aaa",
          fontSize: 12,
        },
      }),
    []
  );
}
