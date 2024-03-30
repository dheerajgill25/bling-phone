import React, { useEffect } from "react";
import { StyleSheet, Text, View, Image } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { type Dispatch, type State } from "../../store/app";
import { getProfile } from "../../store/profile";
import AppText from "../../components/UI/AppText";
import { AppColor } from "../../theme/AppColor";
import { showloader } from "../../store/loader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "../../util/auth";
import OneSignal from "react-native-onesignal";
import moment from "moment";
import { showAlert } from "../../components/Alert";
import { logout } from "../../store/user";
import QueueDialog from "../../components/QueueDialog";
const BlingLogo = require("../../../assets/icons/logo.png");

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColor.white,
    height: "100%",
    width: "100%",
    display: "flex",
    alignContent: "center",
  },
  body: {
    marginHorizontal: 40,
    marginTop: 30,
    textAlign: "center",
  },
  client: {
    marginTop: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userText: {
    fontWeight: "700",
    fontSize: 24,
    marginTop: 8,
  },
  greetingText: {
    fontWeight: "400",
    fontSize: 30,
    // marginTop: 8,
    color: "black",
    textAlign: "center",
  },
  logoContainer: {
    marginTop: 100,
    alignSelf: "center",
  },
  logo: {
    height: 50,
    width: 250,
  },
  logoutText: {
    color: "#0263E0",
    textDecorationLine: "underline",
    padding: 0,
  },
});

const Home: React.FC = () => {
  const dispatch = useDispatch<Dispatch>();
  const user = useSelector((state: State) => state.user);
  const planEndDate = useSelector((state: State) => state.appUser.planEndDate);
  const isLoading = useSelector((state: State) => state.loader.isLoading);
  const queueDialog = useSelector((state: State) => state.appUser.queueDialog);
  useEffect(() => {
    if (isLoading) dispatch(showloader(false));
  }, [dispatch, isLoading]);
  useEffect(() => {
    OneSignal.getDeviceState().then((device) => {
      if (device && !device.hasNotificationPermission) {
        OneSignal.addTrigger("showPrompt", "true");
      }
      auth.verifyPlayerId();
    });
    dispatch(getProfile());
  }, []);
  useEffect(() => {
    if (planEndDate && moment(planEndDate).isSame(moment(), "day")) {
      showAlert({
        message:
          "Your trial has ended, please login to your account from Bling’s browser application and upgrade to Bling Gold.",
        buttons: [{ title: "Logout", onPress: () => dispatch(logout()) }],
      });
    }
  }, [planEndDate]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image style={styles.logo} source={BlingLogo} resizeMode="cover" />
      </View>
      <View style={styles.body}>
        <AppText style={styles.greetingText}>
          Welcome {user?.name ? user?.name : "User"}
        </AppText>
      </View>
      {queueDialog && <QueueDialog />}
    </View>
  );
};

export default Home;
