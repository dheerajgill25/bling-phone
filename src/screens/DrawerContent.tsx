import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/user";
import { type Dispatch, type State } from "../store/app";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
export default function DrawerContent(props: DrawerContentComponentProps): React.ReactNode {
  const dispatch = useDispatch<Dispatch>();
  const user = useSelector((state: State) => state.user);
  const profile = useSelector((state: State) => state.profile);
  const style = useStyle();
  const BlingLogo = require("../../assets/icons/bling_logo.png");
  const [firstCharactor, setFirstCharactor] = useState("");
  const [lastNameCharactor, setLastNameCharactor] = useState("");
  useEffect(() => {
    if (user?.name) {
      let _name = user?.name?.split(" ");
      setFirstCharactor(_name[0]?.charAt(0));
      setLastNameCharactor(_name[1]?.charAt(0));
    }
  }, [user?.name]);

  return (
    <View style={[style.fill, style.container]}>
      <View style={style.logoWrapper}>
        <Image source={BlingLogo} style={style.logo} />
      </View>
      <View style={style.wrapper}>
        <View style={style.userSection}>
          <View style={style.nameWrapper}>
            <Text style={style.nameIcon}>{`${firstCharactor ? firstCharactor : ""}${
              lastNameCharactor ? lastNameCharactor : ""
            }`}</Text>
          </View>
          <View style={style.detail}>
            <Text style={style.name}>{user?.name}</Text>
            <Text style={style.email}>+{profile?.phone}</Text>
            <Text style={style.email}>{user?.email}</Text>
          </View>
        </View>
      </View>
      <DrawerContentScrollView {...props}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
      <View style={style.view}>
        <TouchableOpacity style={style.rowVerticalCenter} onPress={() => dispatch(logout())}>
          <Icon name="logout" size={20} color={"white"} />
          <Text style={style.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function useStyle() {
  return StyleSheet.create({
    fill: {
      flex: 1,
    },
    container: {
      backgroundColor: "#4e3896",
    },
    view: {
      padding: 20,
      borderTopWidth: 1,
      borderTopColor: "#ccc",
    },
    logoutText: {
      fontWeight: "600",
      color: "white",
      letterSpacing: 0.6,
      marginLeft: 30,
    },
    logoWrapper: {},
    logo: {
      height: 70,
      width: 250,
      resizeMode: "center",
      tintColor: "white",
    },
    wrapper: {
      backgroundColor: "#694e88",
      padding: 10,
      marginBottom: 15,
    },
    name: {
      marginBottom: 5,
      fontSize: 15,
      fontWeight: "bold",
      color: "white",
    },
    email: {
      color: "white",
      fontSize: 13,
      letterSpacing: 0.5,
    },
    nameWrapper: {
      backgroundColor: "#855cf8",
      padding: 15,
      flex: 1,
      borderRadius: 50,
      height: 50,
      maxWidth: 50,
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
      textAlignVertical: "center",
    },
    rowVerticalCenter: {
      flexDirection: "row",
      alignItems: "center",
    },
  });
}
