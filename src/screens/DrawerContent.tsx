import React, { useEffect, useState, useMemo } from "react";
import {
  Image,
  StyleSheet,
  FlatList,
  Pressable,
  View,
  TouchableOpacity,
  Text,
  Modal,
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
import { auth } from "../util/auth";
import { settlePromise } from "../util/settlePromise";

const USER_DATA_KEY = "completeUserData"

export default function DrawerContent(
  props: DrawerContentComponentProps
): React.ReactNode {
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData);  
  const businessList = useSelector(
    (state: State) => state.appUser.businessList
  ); 
  const currentBusinessId = useSelector(
    (state: State) => state.appUser.currentBusinessId
  ); 
  const style = useStyle();
  const BlingLogo = require("../../assets/icons/Logowrap.png");
  const dispatch = useDispatch();
  const [userInitials, setUserInitials] = useState({ first: "", last: "" });
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loggedInUserData, setLoggedInUserData] = useState<any | null>(null); 
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const COLORS = ["#3498db", "#e74c3c", "#f1c40f", "#9b59b6", "#1abc9c"];

  useEffect(() => {
    const fetchLoggedInUser = async () => {
      try {
        const storedData = await AsyncStorage.getItem("loggedInUser");
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          setLoggedInUserData(parsedData);
        }
      } catch (err) {
        console.error("❌ Failed to load loggedInUser:", err);
      }
    };
  
    fetchLoggedInUser();
  }, []);

  useEffect(() => {
    const fetchUsersList = async () => {
      if (!loggedInUserData?.userId) return;
      try {
        console.log("originalUserData?.clientId",loggedInUserData?.userId)
        const response = await fetch(
          `${defaultUrl}/platform/user/list/${loggedInUserData?.userId}`
        );
        const result = await response.json(); 
        if (result?.data?.business) {
          dispatch(setBusinessList(result.data.business));
        }
      } catch (err) {
        console.error("❌ Error fetching business list:", err);
      }
    };

    fetchUsersList();
  }, [loggedInUserData?.userId, dispatch]);

  // useEffect(() => {
  //   const loadStoredProfile = async () => {
  //     if (!isInitialLoad || businessList.length === 0) return;

  //     try {
  //       const storedProfile = await AsyncStorage.getItem(USER_DATA_KEY);
  //       if (storedProfile) {
  //         const parsedProfile = JSON.parse(storedProfile); 
 
  //         const foundProfile = businessList.find(
  //           (business) => business.username === parsedProfile?.client?.businessName || parsedProfile?.client?.fullName
  //         ); 
  //         if (parsedProfile) { 
  //           appDispatch(setUserData(parsedProfile));  
  //           setSelectedUser(foundProfile);
  //           dispatch(setCurrentBusinessId(foundProfile));
  //         } else if (parsedProfile?.isOriginal) {
  //           setSelectedUser(parsedProfile);
  //         }
  //       }
  //     } catch (error) {
  //       console.error("❌ Error loading stored profile:", error);
  //     } finally {
  //       setIsInitialLoad(false);
  //     }
  //   };

  //   loadStoredProfile();
  // }, [businessList, isInitialLoad]);

  useEffect(() => {
    if (user && user.status === "fulfilled" && user?.name) {
      const [firstName = "", lastName = ""] = 
        userData?.client?.fullName?.split(" ") ||
        userData?.client?.businessName?.split(" ") ||
        user?.name?.split(" ");
      setUserInitials({
        first: firstName.charAt(0),
        last: lastName.charAt(0),
      });
    }
  }, [user, userData]);

  const callDialerAPI = async (clientId: string) => {
     
    try {
      const response = await fetch(
        `${defaultUrl}/platform/extend/client?clientId=${clientId}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const dialerData = await response.json();
 
      dispatch(appendDialerDataToUser(dialerData));
 
      dispatch(setFeaturesSuccess(dialerData));

      console.log(
        "📞 Dialer API Response appended to userData.client:",
        dialerData
      );
    } catch (err) {
      console.error("❌ Error calling Dialer API:", err);
    }
  };

  const storeCompleteUserData = async (userData: any) => {
    try {
      await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
      console.log("💾 Complete userData stored in AsyncStorage");
    } catch (error) {
      console.error("❌ Error storing complete userData:", error);
    }
  };

  const handleBusinessSwitch = async (selectedUser: any) => {
    if (loading) return;
    setLoading(true);
    try {
      await settlePromise(auth.verifyPlayerIdLogout()) 
       console.log("loggedInUserData")
      const response = await fetch(
        `${defaultUrl}/client/${selectedUser.subClientId}?session=${loggedInUserData?.token}&id=${loggedInUserData?.agentId}`
      );
      const result = await response.json();
      if (result) { 
        auth.saveDeviceInformation()
        await storeCompleteUserData(result.data);
        dispatch(setUserData(result.data));
        dispatch(setCurrentBusinessId(selectedUser));

        await callDialerAPI(selectedUser.clientId || selectedUser.subClientId); 
        console.log("✅ Business switched successfully:", result.data);
      }
    } catch (err) {
      console.error("❌ Error switching Business profile:", err);
    } finally {
      setLoading(false);
      setModalVisible(false);
    }
  };
  const switchToSuperAdmin = async () => {
    if (loading || !loggedInUserData?.userId) return;
  
    setLoading(true);
    try {
      await settlePromise(auth.verifyPlayerIdLogout());
  
      const response = await fetch(
        `${defaultUrl}/client/${loggedInUserData.userId}?session=${loggedInUserData.token}&id=${loggedInUserData.agentId}`
      );
  
      const result = await response.json();
      if (result?.data) {
        auth.saveDeviceInformation();
        await storeCompleteUserData(result.data);
        dispatch(setUserData(result.data));
        dispatch(setCurrentBusinessId(null));
        await callDialerAPI(loggedInUserData.userId);
        console.log("✅ Switched to Super Admin:", result.data);
      }
    } catch (err) {
      console.error("❌ Error switching to Super Admin:", err);
    } finally {
      setLoading(false);
      setModalVisible(false);
    }
  };
  
  const combinedUserList = useMemo(() => {
    const list = [...businessList];
    if (loggedInUserData && businessList.length > 0) {
      list.unshift({
        id: loggedInUserData.userId,
        subClientId: null, // important for logic
        fullName: loggedInUserData.name || "Super Admin",
        username: loggedInUserData.name || "Super Admin",
        email: loggedInUserData.email,
        roleType: "Super Admin",
        image: null,
        isSuperAdmin: true, // new flag
      });
    }
    return list;
  }, [businessList, loggedInUserData]);

  const handleUserSelect = async (item: any) => {
    if (item?.isSuperAdmin) {
      await switchToSuperAdmin();
    } else {
      await handleBusinessSwitch(item);
    }
    setSelectedUser(item);
  };

  const clearStoredProfile = async () => {
    try {
      await AsyncStorage.removeItem(USER_DATA_KEY);
      console.log("🗑️ Stored profile cleared");
    } catch (error) {
      console.error("❌ Error clearing stored profile:", error);
    }
  };

  const renderUserItem = ({ item, index }: { item: any; index: number }) => {  
    const isSelected = (
      userData?.client?.businessName === item?.username ||
      userData?.client?.fullName === item?.username ||
      (item?.isSuperAdmin && !userData?.client?.subClientId)
    );
    return (
      <Pressable
        onPress={() => handleUserSelect(item)}
        style={[
          style.modalItem,
          index === combinedUserList.length - 1 && style.lastModalItem,
        ]}
        disabled={loading}
      >
        <View style={style.modalRow}>
          {item?.image ? (
            <Image
              source={{
                uri: `data:image/png;base64, ${item?.image}`,
              }}
              style={style.modalAvatar}
            />
          ) : (
            <View style={style.modalAvatarPlaceholder}>
              <AppText style={style.modalAvatarText}>
                {(
                  item.username?.charAt(0) ||
                  item.fullName?.charAt(0) ||
                  item.email?.charAt(0) ||
                  "U"
                ).toUpperCase()}
              </AppText>
            </View>
          )}
          <View style={style.modalUserInfo}>
            <Text
              style={style.modalUserName}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.isOriginal
              //@ts-ignore
                ? item.businessName || item.fullName
                : item.username || item.fullName || "Unnamed"}
            </Text>
          </View>
          {isSelected && <Icon source="check-circle" color="#fff" size={20} />}
        </View>
      </Pressable>
    );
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
              source={{ uri: `data:image/png;base64, ${userData?.image}` }}
              style={style.image}
            />
          ) : (
            <View style={style.nameWrapper}>
              <AppText style={style.nameIcon}>{userInitials.first}</AppText>
            </View>
          )}
          <View style={style.detail}>
            <AppText style={style.name}> 
              {user.status === "fulfilled" && (
                userData?.client?.businessName || 
                userData?.client?.fullName || user?.name)}
            </AppText>
            <AppText style={style.email}>

              {formatPhoneNumber(userData?.phoneNumber)}
              {/* {formatPhoneNumber(userData?.phoneNumber)} */}
            </AppText>
            {!(userData?.clientId === loggedInUserData?.userId) && (
              <AppText style={style.businessIndicator}>
                Business Profile Active
              </AppText>
            )}
          </View>
          {combinedUserList.length > 1 && (
            <Icon
              source={modalVisible ? "menu-up" : "menu-down"}
              color="#fff"
              size={20}
            />
          )}
        </TouchableOpacity>
      </View>
      <DrawerContentScrollView {...props}>
        {combinedUserList.length > 1 && (
          <View style={style.dropdownWrapper}> 
            <Modal
              visible={modalVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setModalVisible(false)}
            >
              <Pressable
                style={style.modalOverlay}
                onPress={() => setModalVisible(false)}
              >
                <View style={style.modalContent}>
                  <FlatList
                    data={combinedUserList}
                    renderItem={renderUserItem}
                    keyExtractor={(item, index) =>
                      `${item.subClientId || item.id}_${index}`
                    }
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled={true}
                    style={style.flatListStyle}
                    contentContainerStyle={style.flatListContent}
                  />
                </View>
              </Pressable>
            </Modal>
          </View>
        )}
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
      <View style={style.notes}>
        {/* <AppText style={style.versionText}>
           For best experience, please use Bling on your Desktop or Laptop Chrome
           Browser
         </AppText> */}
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
          backgroundColor: "#6A4E88",
          shadowColor: "#fff",
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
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
          position: "relative",
          zIndex: 1000,
        },
        modalOverlay: {
          flex: 1, 
          justifyContent: "flex-start",
          paddingTop: 120,
          paddingHorizontal: 16,
        },
        modalContent: {
          backgroundColor: "#614DA6",
          borderRadius: 12,
          shadowColor: "#000",
          shadowOffset: {
            width: 3,
            height: 0,
          },
          shadowOpacity: 0.2,
          shadowRadius: 2,
          elevation: 4,
          maxHeight: 270,
          top: 30,
          width: 260,
        },

        flatListStyle: {
          borderRadius: 12,
        },
        flatListContent: {
          borderRadius: 12,
        },
        dropdownScrollView: {
          flex: 1,
          borderRadius: 12,
          maxHeight: 300,
        },
        modalItem: {
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: "rgba(255, 255, 255, 0.1)",
        },
        lastModalItem: {
          borderBottomWidth: 0,
        },
        modalRow: {
          flexDirection: "row",
          alignItems: "center",
        },
        modalAvatar: {
          width: 40,
          height: 40,
          borderRadius: 20,
          marginRight: 12,
        },
        modalAvatarPlaceholder: {
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: "#7c3aed",
          justifyContent: "center",
          alignItems: "center",
          marginRight: 12,
        },
        modalAvatarText: {
          color: "#fff",
          fontSize: 16,
          fontWeight: "600",
        },
        modalUserInfo: {
          flex: 1,
        },
        modalUserName: {
          color: "#fff",
          fontSize: 16,
          fontWeight: "500",
          fontFamily: AppFontFamily.INTER_MEDIUM,
        },
      }),
    []
  );
}
