import React, { useEffect, useState } from "react";
import { StyleSheet, View, Image } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";

// components
import { AppButton, AppText } from "../../components";
import { showAlert } from "../../components/Alert";

// helpers
import { type Dispatch, type State } from "../../store/app";
import { AppColor } from "../../theme";
import { auth } from "../../util";
import { logout } from "../../store/user";
import { navigationRef } from "../../util";

const BlingLogo = require("../../../assets/icons/logo.png");

const Home: React.FC = () => {
  const dispatch = useDispatch<Dispatch>();
  const user = useSelector((state: State) => state.user);
  const planEndDate = useSelector((state: State) => state.appUser.planEndDate);
  const callInvites = useSelector((state: State) => state.appUser.callInvites);

  useEffect(() => {
    auth.verifyPlayerId();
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
        <AppText style={styles.subText}>
          For best experience, please use Bling on your Desktop or Laptop Chrome
          Browser.
        </AppText>
        {callInvites && callInvites.length > 0 && (
          <AppButton
            label={"View Calls"}
            onPress={() =>
              navigationRef.current?.navigate("Multiple Incoming Call")
            }
            buttonStyle={{ backgroundColor: "#12b154" }}
          />
        )}
      </View>
    </View>
  );
};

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
    fontSize: 20,
    color: "black",
    textAlign: "center",
    marginBottom: 30,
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
  subText: {
    textAlign: "center",
  },
});

export default Home;
