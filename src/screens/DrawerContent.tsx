import React, { useEffect, useState, useMemo, useCallback } from "react";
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
  setPlanEndDate,
} from "../store/appUser";
import { loginAndRegisterSlice } from "../store/loginAndRegister";
import { defaultUrl } from "../util/fetch";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getQuery } from "../util/query";
import { auth, getProfileResType } from "../util/auth";
import { settlePromise } from "../util/settlePromise";
import UserRepo from "../service/UserRepo";
import { loaderService } from "../service/LoaderService";
import { AppColor } from "../theme";
import { getDisplayName, getSplitFullName } from "../util/profile";
import { useCallDialerAPI } from "../hooks/useCallDialerAPI";

const USER_DATA_KEY = "completeUserData";

export default function DrawerContent(
  props: DrawerContentComponentProps
): React.ReactNode {
  const user = useSelector((state: State) => state.user);
  const userData = useSelector((state: State) => state.appUser.userData);
  const PhoneNumber = useSelector(
    (state: State) => state.callHistory.phoneNumber
  );
  const businessList = useSelector(
    (state: State) => state.appUser.businessList
  );
  const country = useSelector((state: State) => state.appUser.countryCode);
  const style = useStyle();
  const BlingLogo = require("../../assets/icons/Logowrap.png");
  const dispatch = useDispatch();
  const [userInitials, setUserInitials] = useState({ first: "", last: "" });
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loggedInUserData, setLoggedInUserData] = useState<any | null>(null);
  const [fetchData, setFetchData] = useState(null);
  const callDialerAPI = useCallDialerAPI();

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
  const isPhilippines = useMemo(() => {
    return country === "PH" || country === "PHL";
  }, [country]);
  const fetchUsersList = async () => {
    if (!loggedInUserData?.userId) return;
    try {
      const response = await fetch(
        `${defaultUrl}/platform/user/list/${loggedInUserData?.userId}`
      );
      const result = await response.json();
      if (result?.data?.business) {
        dispatch(setBusinessList(result.data.business));
        setFetchData(result.data.business);
      }
    } catch (err) {
      console.error("❌ Error fetching business list:", err);
    }
  };

  const loadStoredProfile = async () => {
    if (userData || !loggedInUserData) return;

    try {
      await settlePromise(auth.verifyPlayerIdLogout());
      const response = await fetch(
        `${defaultUrl}/client/${loggedInUserData.userId}?session=${loggedInUserData?.token}&id=${loggedInUserData?.agentId}`
      );
      console.log("response data", response);

      const result = await response.json();
      if (result) {
        auth.saveDeviceInformation(result?.data?.client?.id);
        await storeCompleteUserData(result.data);
        dispatch(setUserData(result.data));
        UserRepo.fetchUserData();
        dispatch(setCurrentBusinessId(loggedInUserData));
        await callDialerAPI(loggedInUserData.agentId);
      }
    } catch (error) {
      console.log("❌ Error loading stored profile:", error);
    }
  };

  useEffect(() => {
    const init = async () => {
      await fetchUsersList();
    };
    init();
  }, [loggedInUserData?.userId]);

  useEffect(() => {
    loadStoredProfile();
  }, [fetchData]);

  useEffect(() => {
    if (user && user.status === "fulfilled" && user?.name) {
      const [firstName = "", lastName = ""] = getSplitFullName(userData, user);
      setUserInitials({
        first: firstName.charAt(0),
        last: lastName.charAt(0),
      });
    }
  }, [user, userData?.client]);

  // const callDialerAPI = async (clientId: string) => {
  //   try {
  //     const response = await fetch(
  //       `${defaultUrl}/platform/extend/client?clientId=${clientId}`
  //     );
  //     if (!response.ok) {
  //       throw new Error(`HTTP error! status: ${response.status}`);
  //     }

  //     const dialerData = await response.json();
  //     dispatch(appendDialerDataToUser(dialerData));
  //   } catch (err) {
  //     console.error("❌ Error calling Dialer API:", err);
  //   }
  // };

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
      await settlePromise(auth.verifyPlayerIdLogout(userData?.client?.id));
      const response = await fetch(
        `${defaultUrl}/client/${selectedUser.subClientId}?session=${loggedInUserData?.token}&id=${loggedInUserData?.agentId}`
      );
      const result = await response.json();
      if (result) {
        auth.saveDeviceInformation(result?.data?.client?.id);
        await storeCompleteUserData(result.data);
        UserRepo.fetchUserData();
        dispatch(setCurrentBusinessId(selectedUser));
        await callDialerAPI(selectedUser.subClientId);
        console.log("✅ Business switched successfully:");
      }
    } catch (err) {
      console.error("❌ Error switching Business profile:", err);
    } finally {
      setLoading(false);
      setModalVisible(false);
    }
  };

  const combinedUserList = useMemo(() => {
    const list = [...businessList].sort((a, b) => {
      const nameA = (a.username || a.fullName || "").toLowerCase();
      const nameB = (b.username || b.fullName || "").toLowerCase();
      return nameA.localeCompare(nameB);
    });
    if (loggedInUserData && businessList.length > 0) {
      list.unshift({
        id: loggedInUserData.userId,
        subClientId: loggedInUserData.userId, // important for logic
        fullName: loggedInUserData.name,
        username: "Super Admin",
        email: loggedInUserData.email,
        roleType: "Super Admin",
        image: null,
        isSuperAdmin: true,
      });
    }
    return list;
  }, [businessList, loggedInUserData]);

  const handleUserSelect = async (item: any) => {
    await handleBusinessSwitch(item);
  };

  const renderUserItem = useCallback(
    ({ item, index }: { item: any; index: number }) => {
      const isSelected =
        item?.subClientId?.toString() === userData?.client?.id?.toString() ||
        item?.subClientId?.toString() ===
          userData?.client?.clientId?.toString();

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
                  ? item.businessName || item.fullName
                  : item.username || item.fullName || "Unnamed"}
              </Text>
            </View>
            {isSelected && (
              <Icon source="check-circle" color={AppColor.white} size={20} />
            )}
          </View>
        </Pressable>
      );
    },
    [userData, combinedUserList.length, handleUserSelect, loading, style]
  );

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
            <AppText
              style={[style.name, isPhilippines && style.namePhilippines]}
            >
              {user.status === "fulfilled" &&
                (isPhilippines
                  ? userData?.client?.fullName || user?.name
                  : getDisplayName(userData, user))}
            </AppText>
            <AppText style={style.email}>
              {isPhilippines ? (
                userData?.client?.businessName || "Business Name"
              ) : PhoneNumber ? (
                formatPhoneNumber(PhoneNumber)
              ) : (
                <>
                  <Icon source="phone" color={AppColor.white} size={12} />
                  <AppText style={style.email}>Your Bling Phone Number</AppText>
                </>
              )}
            </AppText>
          </View>
          {combinedUserList.length > 1 && (
            <Icon
              source={modalVisible ? "menu-up" : "menu-down"}
              color={AppColor.white}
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
        {isPhilippines ? (
          <AppText style={style.versionText}>Version 0.0.1</AppText>
        ) : (
          <AppText style={style.versionText}>Version 1.0.25</AppText>
        )}
      </View>
    </View>
  );
}

function useStyle() {
  return useMemo(
    () =>
      StyleSheet.create({
        fill: { flex: 1 },
        container: { backgroundColor: AppColor.darkPurple },
        logoWrapper: {
          width: "100%",
          paddingHorizontal: 5,
          paddingVertical: 10,
          marginVertical: 6,
        },
        logo: {
          height: 32,
          width: 142,
          tintColor: AppColor.white,
          maxWidth: "100%",
          marginTop: 10,
        },
        wrapper: {
          padding: 10,
          marginBottom: 15,
          backgroundColor: AppColor.royalPurple,
          shadowColor: AppColor.yellow200,
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
        },
        name: {
          marginBottom: 5,
          fontSize: 15,
          color: AppColor.white,
          fontFamily: AppFontFamily.INTER_SEMI_BOLD,
        },
        namePhilippines: {
          fontSize: 18,
          fontFamily: AppFontFamily.INTER_BOLD,
          textTransform: "capitalize",
        },
        email: {
          color: AppColor.white,
          fontSize: 13,
          letterSpacing: 0.5,
        },

        businessIndicator: {
          color: AppColor.yellow200,
          fontSize: 11,
          fontStyle: "italic",
          marginTop: 2,
        },
        nameWrapper: {
          backgroundColor: AppColor.lavender,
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
          color: AppColor.white,
          fontSize: 15,
          letterSpacing: 0.5,
          textAlign: "center",
          textTransform: "capitalize",
        },
        versionText: {
          fontFamily: AppFontFamily.INTER_MEDIUM,
          color: AppColor.gray500,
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
          backgroundColor: AppColor.deepViolet,
          borderRadius: 12,
          shadowColor: AppColor.black,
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
          backgroundColor: AppColor.violet700,
          justifyContent: "center",
          alignItems: "center",
          marginRight: 12,
        },
        modalAvatarText: {
          color: AppColor.white,
          fontSize: 16,
          fontWeight: "600",
        },
        modalUserInfo: {
          flex: 1,
        },
        modalUserName: {
          color: AppColor.white,
          fontSize: 16,
          fontWeight: "500",
          fontFamily: AppFontFamily.INTER_MEDIUM,
        },
      }),
    []
  );
}
