import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import { useDispatch } from "react-redux";
import { loginAndRegister } from "../../../store/loginAndRegister";
import { StackParamList } from "../../types";
import { type Dispatch } from "../../../store/app";
import { showToast } from "../../../store/toast";
import { AppColor } from "../../../theme/AppColor";
import Icon from "react-native-vector-icons/Ionicons";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import { useHeaderHeight } from "@react-navigation/elements";
import AppText from "../../../components/UI/AppText";
import AppTextInput from "../../../components/UI/AppTextInput";
import AppButton from "../../../components/UI/AppButton";

const BlingLogo = require("../../../../assets/icons/logo.png");

type singInProp = NativeStackScreenProps<StackParamList, "SignIn">;
const SignIn = ({ navigation }: singInProp): JSX.Element => {
  const dispatch = useDispatch<Dispatch>();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSecureEntry, setIsSecureEntry] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const height = useHeaderHeight();

  const handleSignIn = async () => {
    if (username && password) {
      setSigningIn(true);
      try {
        const params = {
          username: username,
          password: password,
        };
        await Promise.resolve(dispatch(loginAndRegister(params)));
      } catch (e) {
        console.error("error while signing in", e);
      } finally {
        setSigningIn(false);
      }
    } else {
      dispatch(
        showToast({ visible: true, message: "Email and password required" })
      );
    }
  };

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
            <AppButton
              label={signingIn ? "Signing in..." : "Sign In"}
              onPress={handleSignIn}
              disabled={signingIn}
            />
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
    color: AppColor.darkJungleGreen,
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
    color: AppColor.slate700,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginBottom: 32,
  },
  forgotLogo: {
    borderWidth: 1,
    borderColor: AppColor.lightGrey,
    shadowColor: AppColor.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 1.84,

    elevation: 1,
    backgroundColor: AppColor.white,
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
    color: AppColor.slate700,
  },
});

export default SignIn;
