import React, { useEffect, useState, useMemo } from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/user";
import { type Dispatch, type State } from "../store/app";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AppText from "../components/UI/AppText";
import { AppFontFamily } from "../theme/AppFontFamily";
import { showAlert } from "../components/Alert";
import { auth } from "../util/auth";

export default function DrawerContent(
  props: DrawerContentComponentProps
): React.ReactNode {
  const dispatch = useDispatch<Dispatch>();
  const user = useSelector((state: State) => state.user);
  const phoneNumber = useSelector(
    (state: State) => state.callHistory.phoneNumber
  );
  const style = useStyle();

  const BlingLogo = require("../../assets/icons/Logowrap.png");

  const [userInitials, setUserInitials] = useState({ first: "", last: "" });

  useEffect(() => {
    if (user && user.status == "fulfilled" && user?.name) {
      const [firstName = "", lastName = ""] = user?.name?.split(" ");
      setUserInitials({
        first: firstName.charAt(0),
        last: lastName.charAt(0),
      });
    }
  }, [user]);

  useEffect(() => {
    if (user && user.status == "fulfilled" && user?.userId) {
      auth.getClientPhone(user?.userId);
    }
  }, [user]);

  const handleLogout = () => {
    showAlert({
      message: "Are you sure you want to logout?",
      buttons: [
        { title: "Okay", onPress: () => dispatch(logout()) },
        { title: "Cancel", style: "cancel" },
      ],
    });
  };

  return (
    <View style={[style.fill, style.container]}>
      <View style={style.logoWrapper}>
        <Image source={BlingLogo} style={style.logo} />
      </View>

      <View style={style.wrapper}>
        <View style={style.userSection}>
          <View style={style.nameWrapper}>
            <AppText style={style.nameIcon}>
              {userInitials.first}
              {userInitials.last}
            </AppText>
          </View>
          <View style={style.detail}>
            <AppText style={style.name}>
              {user.status == "fulfilled" && user?.name}
            </AppText>
            <AppText style={style.email}>
              +{phoneNumber?.blingPhoneNumber}
            </AppText>
          </View>
          <TouchableOpacity>
            <Icon name="chevron-right" size={20} color={"white"} />
          </TouchableOpacity>
        </View>
      </View>

      <DrawerContentScrollView {...props}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      <View style={style.view}>
        <TouchableOpacity
          style={[style.rowVerticalCenter]}
          onPress={handleLogout}
        >
          <Icon name="logout" size={20} color={"white"} />
          <AppText style={style.logoutText}>Logout</AppText>
        </TouchableOpacity>
      </View>
      <View style={style.notes}>
        <AppText style={style.versionText}>
          For best experience, please use Bling on your Desktop or Laptop Chrome
          Browser
        </AppText>
        <AppText style={style.versionText}>Version 1.0.12</AppText>
      </View>
    </View>
  );
}

function useStyle() {
  return useMemo(
    () =>
      StyleSheet.create({
        fill: {
          flex: 1,
        },
        container: {
          backgroundColor: "#4e3896",
        },
        view: {
          padding: 20,
          borderTopWidth: 1,
          borderColor: "#ccc",
          borderBottomWidth: 1,
        },
        logoutText: {
          fontFamily: AppFontFamily.JOSEFIN_MEDIUM,
          color: "white",
          letterSpacing: 0.6,
          marginLeft: 30,
        },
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
        },
        name: {
          marginBottom: 5,
          fontSize: 15,
          color: "white",
          fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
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
        rowVerticalCenter: {
          flexDirection: "row",
          alignItems: "center",
        },
        versionText: {
          fontFamily: AppFontFamily.JOSEFIN_MEDIUM,
          color: "gray",
          letterSpacing: 0.6,
          textAlign: "center",
          fontSize: 13,
          marginTop: 10,
        },
        notes: {
          padding: 20,
        },
      }),
    []
  );
}
