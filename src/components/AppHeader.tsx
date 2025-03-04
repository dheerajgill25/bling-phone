import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  Pressable,
  Linking,
} from "react-native";
import React, { useRef, useState } from "react";
import Icon from "react-native-vector-icons/Ionicons";
import { DrawerHeaderProps } from "@react-navigation/drawer";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { DrawerActions } from "@react-navigation/native";

// components
import AppText from "./UI/AppText";
import { showAlert } from "./Alert";

// helpers
import { AppColor } from "../theme/AppColor";
import { logout } from "../store/user";
import { appDispatch } from "../store/app";
import { navigationRef } from "../util/navigation";
import { AppFontFamily } from "../theme/AppFontFamily";
import { setMessageModal } from "../store/appUser";
import useUserData from "../hooks/useUserData";

const { width } = Dimensions.get("screen");

const icons = {
  logo: require("../../assets/icons/logo.png"),
  profile: require("../../assets/new/profile.png"),
  support: require("../../assets/new/support.png"),
  logout: require("../../assets/new/logout.png"),
};

const drawerRoutes = [
  "ChatDetails",
  "Call History",
  "Contacts",
  "ChatSupport",
  "Customers",
  "App",
];

const AppHeader = (
  props: DrawerHeaderProps | NativeStackHeaderProps
): React.JSX.Element => {
  const [isMenuVisible, setMenuVisible] = useState(false);
  const modalRef = useRef<View | null>(null);
  useUserData();

  const menuItems = [
    {
      label: "Profile",
      icon: <Image source={icons.profile} style={styles.icons} />,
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
          style={[styles.icons, { width: 16, height: 11 }]}
        />
      ),
      onPress: () => {
        Linking.openURL("https://form.jotform.com/221361128738152");
        setMenuVisible(false);
      },
    },
    {
      label: "Log Out",
      icon: <Image source={icons.logout} style={styles.icons} />,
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

  const handleNavigationPress = () => {
    const currentRoute = navigationRef.getCurrentRoute()?.name;

    if (drawerRoutes.includes(currentRoute || "")) {
      appDispatch(setMessageModal({ show: false, customerNo: "" }));
      props.navigation.dispatch(DrawerActions.toggleDrawer());
    } else if (props.navigation.canGoBack()) {
      props.navigation.goBack();
    } else {
      props.navigation.dispatch(DrawerActions.toggleDrawer());
    }
  };

  return (
    <View style={styles.row}>
      <TouchableOpacity onPress={handleNavigationPress}>
        <Icon
          name={
            drawerRoutes.includes(navigationRef.getCurrentRoute()?.name || "")
              ? "menu"
              : props.navigation.canGoBack()
              ? "arrow-back"
              : "menu"
          }
          color="black"
          size={20}
        />
      </TouchableOpacity>

      <Image source={icons.logo} style={styles.logo} />

      <TouchableOpacity onPress={() => setMenuVisible(true)}>
        <Icon name="ellipsis-vertical-sharp" size={20} color="black" />
      </TouchableOpacity>

      {isMenuVisible && (
        <Modal
          transparent
          visible={isMenuVisible}
          onRequestClose={() => setMenuVisible(false)}
          animationType="fade"
        >
          <Pressable
            style={styles.overlay}
            onPress={() => setMenuVisible(false)}
          />
          <View style={styles.menuContainer}>
            <View style={styles.menu} ref={modalRef}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.menuItem}
                  onPress={item.onPress}
                >
                  {item.icon}
                  <AppText style={styles.menuLabel}>{item.label}</AppText>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColor.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EAECF0",
    justifyContent: "space-between",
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
    top: 50,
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
});

export default AppHeader;
