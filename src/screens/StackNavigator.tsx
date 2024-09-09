import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { Image, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import ActiveCall from "./ActiveCall";
import TabNavigator from "./TabNavigator";
import { type StackParamList, type DrawerParamList } from "./types";
import { type State } from "../store/app";
import CallInvite from "./CallInvite";
import SignIn from "./AuthScreen/SignIn";
import SignUp from "./AuthScreen/Signup";
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
} from "@react-navigation/drawer";
import DrawerContent from "./DrawerContent";
import CallHistoryScreen from "./CallHistory";
import NetworkInfo from "../components/NetInfo";
import { AppFontFamily } from "../theme/AppFontFamily";
import AppText from "../components/UI/AppText";
import { AppColor } from "../theme/AppColor";
import Chat from "./Chat";
import ChatSupport from "./Chat/ChatSupport";
import ChatHeader from "../components/Header";
import CallDetails from "./CallHistory/CallDetails";
import CallDetailHeader from "../components/CallDetailHeader";
import Forgot from "./AuthScreen/Forgot";
import MultipleCallInvite from "./MultipleCallInvite";
import MultipleCallHeader from "../components/MultipleCallHeader";
import CustomerContainer from "./customers/CustomerContainer";
import FiltersContainer from "./customers/filters/FiltersContainer";
import CalendlyLinkScreen from "./customers/filters/CalendlyLinkScreen";
import DownloadScreen from "./customers/filters/DownloadFile";
import UploadFileScreen from "./customers/filters/UploadFileScreen";
import AddContact from "./customers/filters/AddContact";
import SelectColumnsScreen from "./customers/filters/SelectColumnsScreen";
import VoipIncoming from "./VoipIncoming";

const Stack = createNativeStackNavigator<StackParamList>();

const Drawer = createDrawerNavigator<DrawerParamList>();
const DrawerContainer = () => {
  const home = require("../../assets/icons/home.png");
  const history = require("../../assets/icons/history.png");
  const messages = require("../../assets/icons/messages.png");
  const users = require("../../assets/icons/users.png");
  const style = useStyle();
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerActiveTintColor: "#855cf8",
        drawerInactiveTintColor: "#000",
        swipeEnabled: false,
      }}
      drawerContent={(props: DrawerContentComponentProps) => (
        <DrawerContent {...props} />
      )}
    >
      <Drawer.Screen
        name="App"
        options={{
          headerShown: true,
          drawerLabel: ({}) => <AppText style={style.logoutText}>Home</AppText>,
          drawerIcon: () => (
            <Image source={home} style={{ height: 20, width: 20 }} />
          ),
          headerTitle: "Home",
          headerTitleAlign: "center",
          headerTitleStyle: {
            fontSize: 19,
            fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
          },
          swipeEnabled: false,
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
            <AppText style={style.logoutText}>Call history</AppText>
          ),
          drawerIcon: () => (
            <Image source={history} style={{ height: 20, width: 20 }} />
          ),
          headerTitleStyle: {
            fontSize: 19,
            fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
          },
          headerTitle: "Call History",
          headerTitleAlign: "center",
        }}
      />
      <Drawer.Screen
        name="ChatSupport"
        component={Chat}
        options={{
          headerShown: true,
          drawerLabel: ({ color }) => (
            <AppText style={style.logoutText}>Messages</AppText>
          ),
          drawerIcon: () => (
            <Image source={messages} style={{ height: 20, width: 20 }} />
          ),
          headerTitleStyle: {
            fontSize: 19,
            fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
          },
          headerTitle: "Messages",
          headerTitleAlign: "center",
        }}
      />
      <Drawer.Screen
        name="Customers"
        component={CustomerContainer}
        options={{
          headerShown: true,
          drawerLabel: ({ color }) => (
            <AppText style={style.logoutText}>Customers</AppText>
          ),
          drawerIcon: () => (
            <Image source={users} style={{ height: 20, width: 20 }} />
          ),
          headerTitleStyle: {
            fontSize: 19,
            fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
          },
          headerTitle: "Customers",
          headerTitleAlign: "center",
        }}
      />
    </Drawer.Navigator>
  );
};
const StackNavigator = () => {
  const user = useSelector((state: State) => state.user);

  const isUserInvalid =
    !user || user?.userId === undefined || user?.userId === null;
  return (
    <NetworkInfo>
      <Stack.Navigator>
        {isUserInvalid ? (
          <Stack.Group>
            <Stack.Screen
              options={{ headerShown: false }}
              name="SignIn"
              component={SignIn}
            />
            <Stack.Screen
              options={{ headerShown: false }}
              name="SignUp"
              component={SignUp}
            />
            <Stack.Screen
              options={{ headerShown: false }}
              name="Forgot"
              component={Forgot}
            />
          </Stack.Group>
        ) : (
          <Stack.Group>
            <Stack.Screen
              name={"Drawer"}
              component={DrawerContainer}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name={"ChatSupport"}
              component={ChatSupport}
              options={{
                header: (props) => <ChatHeader {...props} />,
                title: undefined,
              }}
            />
            <Stack.Screen
              name={"CallDetails"}
              component={CallDetails}
              options={{
                title: undefined,
                headerBackTitleVisible: false,
                header: (props) => <CallDetailHeader {...props} />,
              }}
            />
            <Stack.Screen
              name={"Multiple Incoming Call"}
              component={MultipleCallInvite}
              options={{
                header: () => <MultipleCallHeader />,
                title: undefined,
              }}
            />
            <Stack.Screen
              name={"Filters"}
              component={FiltersContainer}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name={"Calendly"}
              component={CalendlyLinkScreen}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name={"Download"}
              component={DownloadScreen}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name={"UploadFile"}
              component={UploadFileScreen}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name={"AddContact"}
              component={AddContact}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name={"SelectColumnsScreen"}
              component={SelectColumnsScreen}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name={"VoipIncoming"}
              component={VoipIncoming}
              options={{
                headerShown: false,
              }}
            />
          </Stack.Group>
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
      fontFamily: AppFontFamily.JOSEFIN_SEMI_BOLD,
      color: AppColor.white,
      letterSpacing: 0.6,
      lineHeight: 24,
      fontSize: 16,
    },
  });
}
