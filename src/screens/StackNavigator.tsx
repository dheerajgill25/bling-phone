import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import ActiveCall from "./ActiveCall";
import TabNavigator from "./TabNavigator";
import { type StackParamList, type DrawerParamList } from "./types";
import { type State } from "../store/app";
import CallInvite from "./CallInvite";
import Busy from "../components/Busy";
import Welcome from "./Welcome";
import SignIn from "./AuthScreen/SignIn";
import SignUp from "./AuthScreen/Signup";
import { createDrawerNavigator, DrawerContentComponentProps } from "@react-navigation/drawer";
import DrawerContent from "./DrawerContent";
import { useNavigation } from "@react-navigation/native";
import CallHistoryScreen from "./CallHistory";
import NetworkInfo from "../components/NetInfo";
import Icon from "react-native-vector-icons/Ionicons";
import MatIcon from "react-native-vector-icons/MaterialCommunityIcons";

const Stack = createNativeStackNavigator<StackParamList>();

const Drawer = createDrawerNavigator<DrawerParamList>();
const DrawerContainer = () => {
  const style = useStyle();
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerActiveTintColor: "#855cf8",
        drawerInactiveTintColor: "#000",
      }}
      drawerContent={(props: DrawerContentComponentProps) => <DrawerContent {...props} />}
    >
      <Drawer.Screen
        name="App"
        options={{
          headerShown: true,
          drawerLabel: ({}) => <Text style={[style.logoutText, { color: "white" }]}>Home</Text>,
          drawerIcon: () => <Icon name="home-outline" size={20} color={"white"} />,
          headerTitle: "Home",
          headerTitleAlign: "center",
          headerTitleStyle: {
            fontSize: 19,
            fontWeight: "600",
          },
        }}
        component={TabNavigator}
      />
      <Drawer.Screen
        name="Call"
        component={ActiveCall}
        options={{
          headerShown: false,
          drawerItemStyle: { display: "none" },
        }}
      />
      <Drawer.Screen
        name="Incoming Call"
        component={CallInvite}
        options={{
          headerShown: false,
          drawerItemStyle: { display: "none" },
        }}
      />
      <Drawer.Screen
        name="Call History"
        component={CallHistoryScreen}
        options={{
          headerShown: true,
          drawerLabel: ({ color }) => (
            <Text style={[style.logoutText, { color: "white" }]}>Call history</Text>
          ),
          drawerIcon: () => <MatIcon name="history" size={20} color={"white"} />,
          headerTitleStyle: {
            fontSize: 19,
            fontWeight: "600",
          },
          headerTitle: "Call History",
          headerTitleAlign: "center",
        }}
      />
    </Drawer.Navigator>
  );
};
const StackNavigator = () => {
  const token: any = useSelector((state: State) => state.appUser.appUser.token);
  const user = useSelector((state: State) => state.user);
  const isUserInvalid = !user || user?.userId === undefined || user?.userId === null;
  return (
    <NetworkInfo>
      <Stack.Navigator>
        {isUserInvalid ? (
          <Stack.Group>
            <Stack.Screen options={{ headerShown: false }} name="SignIn" component={SignIn} />
            <Stack.Screen options={{ headerShown: false }} name="SignUp" component={SignUp} />
          </Stack.Group>
        ) : (
          <Stack.Screen
            name={"Drawer"}
            component={DrawerContainer}
            options={{ headerShown: false }}
          />
        )}
      </Stack.Navigator>
    </NetworkInfo>
  );
};

export default StackNavigator;

function useStyle() {
  return StyleSheet.create({
    fill: {
      flex: 1,
    },
    logoutText: {
      fontWeight: "900",
      color: "white",
      letterSpacing: 0.6,
    },
  });
}
