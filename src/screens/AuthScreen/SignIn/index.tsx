import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { View, StyleSheet, Image, KeyboardAvoidingView, ScrollView, Platform, TouchableOpacity, TouchableWithoutFeedback, Keyboard, } from "react-native";
import { useDispatch } from "react-redux";
import { loginAndRegister } from "../../../store/loginAndRegister";
import { StackParamList } from "../../types";
import { type Dispatch } from "../../../store/app";
import { showToast } from "../../../store/toast";
import AppText from "../../../components/UI/AppText";
import AppButton from "../../../components/UI/AppButton";
import { AppColor } from "../../../theme/AppColor";
import AppTextInput from "../../../components/UI/AppTextInput";
import Icon from "react-native-vector-icons/Ionicons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { useHeaderHeight } from "@react-navigation/elements";
import { getAnalytics, logEvent } from '@react-native-firebase/analytics';
import { getApp } from '@react-native-firebase/app';

const BlingLogo = require("../../../../assets/icons/logo.png");

type singInProp = NativeStackScreenProps<StackParamList, "SignIn">;

const SignIn = ({ navigation }: singInProp): JSX.Element => {
  const dispatch = useDispatch<Dispatch>();
  const analytics = getAnalytics(getApp());

  const handleSignIn = async () => {
    if (username && password) {
      const params = {
        username: username,
        password: password,
      };
      dispatch(loginAndRegister(params));
      await logEvent(analytics, 'login', {
        description: "User clicked on login button",
      });
    } else {
      dispatch(
        showToast({ visible: true, message: "Email and password required" })
      );
    }
  };
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isSecureEntry, setIsSecureEntry] = useState(false);
  const height = useHeaderHeight();

  return (
    <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="always"
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={height + 47}
            style={styles.innerContainer}
          >
            <View style={styles.logoContainer}>
              <Image
                source={BlingLogo}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <AppText style={styles.heading}>Log in to your account</AppText>
            <AppText style={styles.description}>
              Welcome back! Please enter your details.
            </AppText>
            <AppTextInput
              label="Email Address"
              leftIcon={<Icon name="at" size={20} color={AppColor.primary} />}
              placeholder="user@email.com"
              placeholderTextColor={AppColor.textSecondary}
              keyboardType="email-address"
              onChangeText={setUsername}
              value={username}
            />
            <AppTextInput
              label="Password"
              leftIcon={
                <Icon
                  name="lock-closed-outline"
                  size={20}
                  color={AppColor.primary}
                />
              }
              rightIcon={
                <Icon
                  name={isSecureEntry ? "eye-sharp" : "eye-off-sharp"}
                  size={20}
                  color={AppColor.primary}
                  onPress={() => setIsSecureEntry(!isSecureEntry)}
                />
              }
              placeholder="Password"
              placeholderTextColor={AppColor.textSecondary}
              secureTextEntry={!isSecureEntry}
              onChangeText={setPassword}
              value={password}
            />
            <TouchableOpacity
              onPress={() => navigation.navigate("Forgot")}
              style={{ alignSelf: "flex-start", marginBottom: 10 }}
            >
              <AppText style={styles.forgetText}>Forgot Password</AppText>
            </TouchableOpacity>
            <AppButton label="Sign In" onPress={handleSignIn} />
          </KeyboardAvoidingView>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: AppColor.white,
  },
  scrollContainer: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
  },
  contentStyle: {
    // height:44,
  },
  outlineInput: {
    borderRadius: 32,
    borderColor: AppColor.primary,
  },
  input: {
    marginBottom: 20,
  },
  heading: {
    fontSize: 24,
    color: "#101828",
    fontFamily: AppFontFamily.INTER_BOLD,
    marginBottom: 8,
    textAlign: "center",
  },
  footerSingin: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  label: {
    color: AppColor.textPrimary,
    fontWeight: "400",
  },
  submitBtn: {
    marginBottom: 10,
    marginTop: 50,
    backgroundColor: AppColor.primary,
  },
  submitBtnLabel: {
    textAlign: "center",
  },
  logoContainer: {
    maxWidth: "100%",
    marginVertical: 32,
  },
  logo: {
    height: 50,
    width: 150,
    alignSelf: "center",
  },
  rowContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  forgetText: {
    fontFamily: AppFontFamily.INTER_BOLD,
    color: AppColor.primary,
    textDecorationLine: "underline",
    fontSize: 14,
  },
  signUp: {
    fontFamily: AppFontFamily.INTER_BOLD,
    color: AppColor.primary,
  },
  description: {
    color: "#475467",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginBottom: 32,
  },
  forgotLogo: {
    borderWidth: 1,
    borderColor: "#EAECF0",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 1.84,

    elevation: 1,
    backgroundColor: "#fff",
    padding: 14,
    marginHorizontal: 125,
    borderRadius: 12,
  },
  backToLogin: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 32,
  },
  backToLoginText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#475467",
  },
});

export default SignIn;
