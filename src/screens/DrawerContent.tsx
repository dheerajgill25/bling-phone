import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/user";
import { type Dispatch, type State } from "../store/app";

export default function DrawerContent(props: DrawerContentComponentProps): React.ReactNode {
  const dispatch = useDispatch<Dispatch>();
  const user = useSelector((state: State) => state.user);
  const style = useStyle();
  return (
    <View style={style.fill}>
      <DrawerContentScrollView {...props}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
      <View style={style.view}>
        <TouchableOpacity onPress={() => dispatch(logout())}>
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
    view: {
      padding: 20,
      borderTopWidth: 1,
      borderTopColor: "#ccc",
    },
    logoutText: {
      fontWeight: "600",
      color: "blue",
      letterSpacing: 0.6,
    },
  });
}
