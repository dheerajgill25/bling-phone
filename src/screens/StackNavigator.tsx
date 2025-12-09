import React, { memo, useEffect, useMemo } from "react";
import { Image, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
  DrawerHeaderProps,
  DrawerNavigationOptions,
} from "@react-navigation/drawer";
import { getCountry } from "react-native-localize";
import ActiveCall from "./ActiveCall";
import CallInvite from "./CallInvite";
import SignIn from "./AuthScreen/SignIn";
import SignUp from "./AuthScreen/Signup";
import CallHistoryScreen from "./CallHistory/index";
import CallHistoryBling from "./CallHistory/blingHistory";
import DrawerContent from "./DrawerContent";
import Chat from "./Chat";
import CustomerContainer from "./customers/CustomerContainer";
import NetworkInfo from "../components/NetInfo";
import { AppFontFamily } from "../theme/AppFontFamily";
import AppText from "../components/UI/AppText";
import { AppColor } from "../theme/AppColor";
import ChatSupport from "./Chat/ChatSupport";
import CallDetails from "./CallHistory/CallDetails";
import CallDetailHeader from "../components/CallDetailHeader";
import Forgot from "./AuthScreen/Forgot";
import MultipleCallInvite from "./MultipleCallInvite";
import MultipleCallHeader from "../components/MultipleCallHeader";
import FiltersContainer from "./customers/filters/FiltersContainer";
import CalendlyLinkScreen from "./customers/filters/CalendlyLinkScreen";
import DownloadScreen from "./customers/filters/DownloadFile";
import UploadFileScreen from "./customers/filters/UploadFileScreen";
import AddContact from "./customers/filters/AddContact";
import SelectColumnsScreen from "./customers/filters/SelectColumnsScreen";
import VoipIncoming from "./VoipIncoming";
import { type StackParamList, type DrawerParamList } from "./types";
import { Dispatch, type State } from "../store/app";
import Dialer from "./Dialer";
import MatIcon from "react-native-vector-icons/MaterialIcons";
import IonIcon from "react-native-vector-icons/Ionicons";
import Contacts from "./Contacts";
import AppHeader from "../components/AppHeader";
import ProfileContainer from "./Profile/ProfileContainer";
import AddNewContact from "./AddNewContact";
import TransferCallContainer from "./Transfer-Call/TransferCallContainer";
import TicketList from "./TicketList/TicketList";
import CreateTicket from "./CreateTicket/CreateTicket";
import EditTicket from "./EditTicket/EditTicket";
import SettingsScreen from "./Settings";
import EditCallInfo from "./CallHistory/EditCallInfo";
import AddCallInformation from "./AddCallInformation";
import { setCountryCode } from "../store/appUser";
import { navigationRef } from "../util/navigation";
import Viber from "./Viber";
import ViberSupport from "./Viber/ViberSupport";
import CallHistory from "./CallHistory/index";
import ViberHeader from "../components/ViberHeader";

const Stack = createNativeStackNavigator<StackParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();

const emailIds = [
  "dhanush2denny@gmail.com",
  "bling2cloud@gmail.com",
  "malika@bling.cloud",
  "showmecodee@gmail.com",
];

const DrawerContainer = () => {
  const dispatch = useDispatch<Dispatch>();
  const country = useSelector((state: State) => state.appUser.countryCode);
  const user = useSelector((state: State) => state.user);

  const icons = useMemo(
    () => ({
      home: require("../../assets/icons/home.png"),
      history: require("../../assets/icons/history.png"),
      messages: require("../../assets/icons/messages.png"),
      users: require("../../assets/icons/users.png"),
      logo: require("../../assets/icons/logo.png"),
    }),
    []
  );

  useEffect(() => {
    if (user.status !== "fulfilled" || !user.email) {
      return;
    }
    if (emailIds.includes(user.email)) {
      dispatch(setCountryCode("PH"));
    } else {
      const code = getCountry();
      dispatch(setCountryCode(code));
    }
  }, [user.status, user?.email, dispatch]);

  // useEffect(() => {
  //   const code = getCountry();
  //   dispatch(setCountryCode(code));
  // }, [dispatch]);
  const isPhilippines = useMemo(() => {
    return country === "PH" || country === "PHL";
  }, [country]);
  useEffect(() => {
    if (country === "PH" || country === "PHL") {
      navigationRef.current?.navigate("Call History");
    } else {
      navigationRef.current?.navigate("App");
    }
  }, [country]);

  const Header = memo((props: DrawerHeaderProps) => {
    return <AppHeader {...props} />;
  });
  const style = useStyle();

  const drawerOptions = {
    drawerActiveTintColor: AppColor.lavender,
    drawerInactiveTintColor: AppColor.black,
    swipeEnabled: false,
  };

  const headerTitleStyle = {
    fontSize: 19,
    fontFamily: AppFontFamily.INTER_MEDIUM,
  };

  const commonScreenOptions = {
    headerTitleAlign: "center" as const,
    headerTitleStyle,
  };

  return (
    <Drawer.Navigator
      screenOptions={{
        ...drawerOptions,
        drawerType: "front",
      }}
      drawerContent={(props: DrawerContentComponentProps) => (
        <DrawerContent {...props} />
      )}
      initialRouteName={isPhilippines ? "Call History" : "App"}
    >
      {isPhilippines ? (
        <>
          <Drawer.Screen
            name="Call History"
            component={isPhilippines ? CallHistoryScreen : CallHistoryBling}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Call history</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <Image source={icons.history} style={styles.icon} />
                  ) as React.ReactNode,
                headerTitle: "Call History",
              } as DrawerNavigationOptions
            }
          />
          <Drawer.Screen
            name="App"
            component={Dialer}
            options={{
              headerShown: false,
              drawerItemStyle: { display: "none" },
            }}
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
            name="Contacts"
            component={Contacts}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Contacts</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <MatIcon name="contacts" size={20} color="white" />
                  ) as React.ReactNode,
                headerTitle: "Contacts",
              } as DrawerNavigationOptions
            }
          />

          <Drawer.Screen
            name="ViberSupport"
            component={Viber}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => (
                  <ViberHeader {...props} onNewPress={() => {}} />
                ),
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Messages</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <Image source={icons.messages} style={styles.icon} />
                  ) as React.ReactNode,
                headerTitle: "Viber",
              } as DrawerNavigationOptions
            }
          />

          <Drawer.Screen
            name="ViberDetails"
            component={ViberSupport}
            options={{
              headerShown: false,
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="Customers"
            component={CustomerContainer}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Customers</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <Image source={icons.users} style={styles.icon} />
                  ) as React.ReactNode,
                headerTitle: "Customers",
              } as DrawerNavigationOptions
            }
          />
          <Drawer.Screen
            name="TicketList"
            component={TicketList}
            options={{
              header: (props) => <Header {...props} />,
              drawerLabel: () =>
                (
                  <AppText style={style.logoutText}>Tickets</AppText>
                ) as React.ReactNode,
              drawerIcon: () =>
                (
                  <IonIcon size={20} name="ticket-outline" color="white" />
                ) as React.ReactNode,
              headerTitle: "Ticket List",
            }}
          />
        </>
      ) : (
        <>
          <Drawer.Screen
            name="App"
            options={
              {
                ...commonScreenOptions,
                headerShown: true,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>DialPad</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <MatIcon name="dialpad" size={20} color="white" />
                  ) as React.ReactNode,
                headerTitle: "Home",
              } as DrawerNavigationOptions
            }
            component={Dialer}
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
            name="ChatDetails"
            component={ChatSupport}
            options={{
              header: (props) => <Header {...props} />,
              title: undefined,
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="Call History"
            component={isPhilippines ? CallHistoryScreen : CallHistoryBling}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Call history</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <Image source={icons.history} style={styles.icon} />
                  ) as React.ReactNode,
                headerTitle: "Call History",
              } as DrawerNavigationOptions
            }
          />

          <Drawer.Screen
            name="Contacts"
            component={Contacts}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Contacts</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <MatIcon name="contacts" size={20} color="white" />
                  ) as React.ReactNode,
                headerTitle: "Contacts",
              } as DrawerNavigationOptions
            }
          />
          <Drawer.Screen
            name="ChatSupport"
            component={Chat}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Messages</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <Image source={icons.messages} style={styles.icon} />
                  ) as React.ReactNode,
                headerTitle: "Messages",
              } as DrawerNavigationOptions
            }
          />
          {/* <Drawer.Screen
            name="ViberSupport"
            component={Viber}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Viber</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <Image source={icons.messages} style={styles.icon} />
                  ) as React.ReactNode,
                headerTitle: "Viber",
              } as DrawerNavigationOptions
            }
          />

          <Drawer.Screen
            name="ViberDetails"
            component={ViberSupport}
            options={{
              header: (props) => <Header {...props} />,
              title: undefined,
              drawerItemStyle: { display: "none" },
            }}
          /> */}
          <Drawer.Screen
            name="Customers"
            component={CustomerContainer}
            options={
              {
                ...commonScreenOptions,
                header: (props: DrawerHeaderProps) => <Header {...props} />,
                drawerLabel: () =>
                  (
                    <AppText style={style.logoutText}>Customers</AppText>
                  ) as React.ReactNode,
                drawerIcon: () =>
                  (
                    <Image source={icons.users} style={styles.icon} />
                  ) as React.ReactNode,
                headerTitle: "Customers",
              } as DrawerNavigationOptions
            }
          />
          <Drawer.Screen
            name="TicketList"
            component={TicketList}
            options={{
              header: (props) => <Header {...props} />,
              drawerLabel: () =>
                (
                  <AppText style={style.logoutText}>Tickets</AppText>
                ) as React.ReactNode,
              drawerIcon: () =>
                (
                  <IonIcon size={20} name="ticket-outline" color="white" />
                ) as React.ReactNode,
              headerTitle: "Ticket List",
            }}
          />
        </>
      )}
    </Drawer.Navigator>
  );
};

const StackNavigator = () => {
  const user = useSelector((state: State) => state.user);
  const dispatch = useDispatch<Dispatch>();
  const isUserInvalid = user.status !== "fulfilled" && !user?.userId;
  const country = useSelector((state: State) => state.appUser.countryCode);

  useEffect(() => {
    if (user.status !== "fulfilled" || !user.email) {
      return;
    }
    if (emailIds.includes(user.email)) {
      dispatch(setCountryCode("PH"));
    } else {
      const code = getCountry();
      dispatch(setCountryCode(code));
    }
  }, [user.status, user?.email, dispatch]);

  return (
    <NetworkInfo>
      <Stack.Navigator>
        {isUserInvalid ? (
          <Stack.Group>
            <Stack.Screen
              name="SignIn"
              component={SignIn}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="SignUp"
              component={SignUp}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Forgot"
              component={Forgot}
              options={{ headerShown: false }}
            />
          </Stack.Group>
        ) : (
          <Stack.Group>
            <Stack.Screen
              name="Drawer"
              component={DrawerContainer}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="CallDetails"
              component={CallDetails}
              options={{
                header: (props) => <CallDetailHeader {...props} />,
                title: undefined,
                headerBackTitleVisible: false,
              }}
            />
            <Stack.Screen
              name="EditCallInfo"
              component={EditCallInfo}
              options={{
                header: (props) => <CallDetailHeader {...props} />,
                headerTitle: "Edit Call Info",
              }}
            />
            <Stack.Screen
              name="Multiple Incoming Call"
              component={MultipleCallInvite}
              options={{
                header: () => <MultipleCallHeader />,
                title: undefined,
              }}
            />
            <Stack.Screen
              name="Filters"
              component={FiltersContainer}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Calendly"
              component={CalendlyLinkScreen}
              options={{ header: (props) => <AppHeader {...props} /> }}
            />
            <Stack.Screen
              name="Download"
              component={DownloadScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="UploadFile"
              component={UploadFileScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddContact"
              component={AddContact}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="SelectColumnsScreen"
              component={SelectColumnsScreen}
              options={{ headerShown: false }}
            />
            {/* <Stack.Screen
              name="VoipIncoming"
              component={VoipIncoming}
              options={{ headerShown: false }}
            /> */}
            <Stack.Screen
              name="ProfileContainer"
              component={ProfileContainer}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddNewContact"
              component={AddNewContact}
              options={{ header: (props) => <AppHeader {...props} /> }}
            />
            <Stack.Screen
              name="AddCallInformation"
              component={AddCallInformation}
              options={{ header: (props) => <AppHeader {...props} /> }}
            />

            <Stack.Screen
              name="TransferCallContainer"
              component={TransferCallContainer}
              options={{ header: (props) => <AppHeader {...props} /> }}
            />
            <Stack.Screen
              name="TicketList"
              component={TicketList}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="CreateTicket"
              component={CreateTicket}
              options={{ header: (props) => <AppHeader {...props} /> }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ header: (props) => <AppHeader {...props} /> }}
            />
            <Stack.Screen
              name="EditTicket"
              component={EditTicket}
              options={{ header: (props) => <AppHeader {...props} /> }}
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NetworkInfo>
  );
};

export default StackNavigator;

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
          borderBottomColor: AppColor.lightGrey,
        },
        logo: {
          height: 42,
          width: 142,
          resizeMode: "contain",
          flex: 1,
        },
      }),
    []
  );

const styles = StyleSheet.create({
  icon: {
    height: 20,
    width: 20,
  },
});
