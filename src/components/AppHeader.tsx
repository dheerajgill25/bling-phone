import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  Pressable,
  Linking,
  Platform,
} from "react-native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppFontFamily } from "../theme/AppFontFamily";
import { AppColor } from "../theme/AppColor";
import Icon from "react-native-vector-icons/Ionicons";
import FontAwesome5 from "@react-native-vector-icons/fontawesome5";
import { DrawerHeaderProps } from "@react-navigation/drawer";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { DrawerActions } from "@react-navigation/native";
import AppText from "./UI/AppText";
import { showAlert } from "./Alert";
import { logout } from "../store/user";
import { appDispatch, State } from "../store/app";
import { navigationRef } from "../util/navigation";
import { setMessageModal } from "../store/appUser";
import UserRepo from "../service/UserRepo";
import { useSelector } from "react-redux";

const { width } = Dimensions.get("screen");

interface MenuItem {
  label: string;
  icon: JSX.Element; // Provide an icon component
  onPress: () => void;
}

const AppHeader = (props: DrawerHeaderProps | NativeStackHeaderProps) => { 
  const data = useSelector((state: State) => state.appUser.userData);
  const [isMenuVisible, setMenuVisible] = useState(false); 
  const [isVoiceMail, setIsVoiceMail] = useState(true);  
  const [isVoiceModal, setIsVoiceModal] = useState(false);
  const [isBotModal, setIsBotModal] = useState(false);
  const modalRef = useRef<View>(null);
  const style = useStyle();
  const icons = useMemo(
    () => ({
      logo: require("../../assets/icons/logo.png"),
      profile: require("../../assets/new/profile.png"),
      support: require("../../assets/new/support.png"),
      logout: require("../../assets/new/logout.png"),
      chat: require("../../assets/new/chat_icon.jpg"),
      vs: require("../../assets/Svgs/voice_mail_dbf0cdxs59k4.svg"),
    }),
    []
  );

  const menuItems: MenuItem[] = [
    {
      label: "Profile",
      icon: <Image source={icons.profile} style={style.icons} />,
      onPress: () => {
        props.navigation.navigate("ProfileContainer");
        setMenuVisible(false);
      },
    },
    {
      label: "Support",
      icon: (
        <Image
          source={icons.support}
          style={[style.icons, { width: 16, height: 11 }]}
        />
      ),
      onPress: () => {
        Linking.openURL(`https://form.jotform.com/221361128738152`);
        setMenuVisible(false);
      },
    },
    {
      label: "Settings",
      icon: <Icon size={16} name="settings" color="#000" />,
      onPress: () => {
        navigationRef.navigate("Settings");
        setMenuVisible(false);
      },
    },
    {
      label: "Log Out",
      icon: <Image source={icons.logout} style={style.icons} />,
      onPress: () => {
        showAlert({
          message: "Are you sure you want to logout?",
          buttons: [
            { title: "Okay", onPress: () => appDispatch(logout()) },
            { title: "Cancel", style: "cancel" },
          ],
        });
        setMenuVisible(false);
      },
    },
  ];

  const handleBackPress = () => {
    if (props.navigation.canGoBack()) {
      props.navigation.goBack();
    }
  };

  const drawerRoutes = useMemo(
    () => [
      "ChatDetails",
      "Call History",
      "Contacts",
      "ChatSupport",
      "Customers",
      "App",
      "TicketList",
    ],
    []
  );
  const handlePress = () => {
    const currentRoute = navigationRef.getCurrentRoute()?.name;
    if (drawerRoutes.includes(String(currentRoute))) {
      appDispatch(
        setMessageModal({
          show: false,
          customerNo: "",
        })
      );
      props.navigation.dispatch(DrawerActions.toggleDrawer());
      return;
    }
    props.navigation.canGoBack()
      ? handleBackPress()
      : props.navigation.dispatch(DrawerActions.toggleDrawer());
  };
  useEffect(() => {
    UserRepo.fetchUserData();
  }, []);
  return (
    <View style={style.row}>
      <TouchableOpacity
        style={[style.fill, { maxWidth: 20 }]}
        onPress={handlePress}
      >
        <Icon
          name={
            drawerRoutes.includes(String(navigationRef.getCurrentRoute()?.name))
              ? "menu"
              : props.navigation.canGoBack()
                ? "arrow-back"
                : "menu"
          }
          color="black"
          size={20}
        />
      </TouchableOpacity>

      <Image source={icons.logo} style={style.logo} />
      <View style={style.icon_container}>
        {data?.client?.isAiCustomerSupportEnabled && (
           <TouchableOpacity
           style={[style.fill, { maxWidth: 20 }]}
           onPress={() => {
             if (isVoiceMail) setIsBotModal(true);
           }}
         >
            <FontAwesome5 name="robot" iconStyle="solid" 
            color="#714AF6"  />
            </TouchableOpacity>
        )}
       <TouchableOpacity
           style={[style.fill, { maxWidth: 20 }]}
           onPress={() => {
             if (isVoiceMail) setIsVoiceModal(true);
           }}
         >
          <FontAwesome5
            name="voicemail"
            iconStyle="solid"
            color= "#714AF6" 
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[style.fill, { maxWidth: 20 }]}
          onPress={() => setMenuVisible(true)}
        >
          <Icon name="ellipsis-vertical-sharp" size={20} color="black" />
        </TouchableOpacity>
      </View>
      {isMenuVisible && (
        <Modal
          transparent={true}
          visible={isMenuVisible}
          onRequestClose={() => setMenuVisible(false)}
          animationType="fade"
        >
          <Pressable
            style={style.overlay}
            onPress={() => setMenuVisible(false)}
          />
          <View style={style.menuContainer}>
            <View style={style.menu} ref={modalRef}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={style.menuItem}
                  onPress={item.onPress}
                >
                  {item.icon}
                  <AppText style={style.menuLabel}>{item.label}</AppText>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>
      )}
      {isVoiceModal && (
  <Modal
    transparent
    animationType="fade"
    visible={isVoiceModal}
    onRequestClose={() => setIsVoiceModal(false)}
  >
    <Pressable style={style.overlay} onPress={() => setIsVoiceModal(false)} />
    <View style={style.voiceModal}>
      <AppText style={style.modalText}> Voice Mail is turned on, If you are not receiving incoming calls, then please check the settings for Voice Mail.</AppText>
    </View>
  </Modal>
)}
 {isBotModal && (
  <Modal
    transparent
    animationType="fade"
    visible={isBotModal}
    onRequestClose={() => setIsBotModal(false)}
  >
    <Pressable style={style.overlay} onPress={() => setIsBotModal(false)} />
    <View style={style.voiceModal}>
      <AppText style={style.modalText}> Voice Assistance is turned on, If you are not receiving incoming calls, then please check the settings for voice AI.</AppText>
    </View>
  </Modal>
)}
    </View>
  );
};

const useStyle = () =>
  useMemo(
    () =>
      StyleSheet.create({
        fill: {
          flex: 1,
        },
        logoutText: {
          fontFamily: AppFontFamily.INTER_MEDIUM,
          color: AppColor.white,
          letterSpacing: 0.6,
          lineHeight: 24,
          fontSize: 16,
        },
        row: {
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: AppColor.white,
          padding: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#EAECF0",
        },
        logo: {
          height: 32,
          width: 102,
          resizeMode: "contain",
          flex: 1,
        },
        overlay: {
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
        },
        menuContainer: {
          position: "absolute",
          top: Platform.OS === "ios" ? 120 : 50,
          right: 16,
          width: width * 0.5,
          backgroundColor: "#fff",
          borderRadius: 8,
          shadowColor: "#000",
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
        },
        menu: {
          backgroundColor: "#fff",
          borderRadius: 8,
          paddingVertical: 8,
        },
        menuItem: {
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 11,
          paddingHorizontal: 16,
        },
        menuLabel: {
          marginLeft: 8,
          fontSize: 16,
          color: "#333",
        },
        icons: {
          height: 20,
          width: 20,
        },
        chat_icons: {
          height: 16,
          width: 16,
          marginTop: 2,
          color: "#000",
        },
        icon_container: {
          display: "flex",
          gap: 10,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        },
        voiceModal: {
          position: "absolute",
          top: Platform.OS === "ios" ? 120 : 50,
          right: 24,
          width: width * 0.6,
          backgroundColor: "#fff",
          borderRadius: 8,
          shadowColor: "#000",
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5, 
          padding: 12, 
        },
        modalText: {
          fontSize: 12,
          color: "#000",
          fontFamily: AppFontFamily.INTER_REGULAR,
          textAlign:"center"
        }, 
      }),
    []
  );

export default AppHeader;
