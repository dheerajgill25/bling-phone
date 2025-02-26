import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Image,
} from "react-native";
import { StackParamList } from "../../../routes/types";
const BlingLogo = require("../../../../assets/icons/logo.png");
import { useDispatch, useSelector } from "react-redux";
import { type Dispatch, type State } from "../../../store/app";
import { signupAndRegister } from "../../../store/loginAndRegister";
import { Button, TextInput } from "react-native-paper";
import { showToast } from "../../../store/toast";
import { AppColor } from "../../../theme/AppColor";
import { AppFontFamily } from "../../../theme/AppFontFamily";
import AppText from "../../../components/UI/AppText";
import AppTextInput from "../../../components/UI/AppTextInput";
import Icon from "react-native-vector-icons/Ionicons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import KeyboardAvoidingWrapper from "../../../components/UI/AppKeyboardAvoidingView";
import AppButton from "../../../components/UI/AppButton";
type userLoginProp = {
  username?: string;
  password?: string;
};

type singUpProp = NativeStackScreenProps<StackParamList, "SignUp">;
const SignUp = ({ navigation }: singUpProp): JSX.Element => {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [phoneNumber, setPhone] = React.useState("");
  const [fullname, setFullName] = React.useState("");
  const [referredBy, setReffered] = React.useState("");
  const [isSecureEntry, setIsSecureEntry] = useState(false);
  const dispatch = useDispatch<Dispatch>();
  const isValidEmail = (email: string) => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    return emailRegex.test(email);
  };
  const handleSignUp = async () => {
    if (fullname && phoneNumber) {
      if (!email || !isValidEmail(email)) {
        dispatch(
          showToast({
            message: "Please enter a valid email address",
            visible: true,
          })
        );
        return;
      }

      if (!phoneNumber || !isValidPhoneNumber(phoneNumber)) {
        dispatch(
          showToast({
            message: "Please enter a valid phone number",
            visible: true,
          })
        );
        return;
      }

      if (!password || password.length < 8) {
        dispatch(
          showToast({
            message: "Password must be at least 8 characters long",
            visible: true,
          })
        );
        return;
      }

      const params = {
        email,
        password,
        phoneNumber,
        fullname,
        referredBy,
      };

      const singupAction = await dispatch(signupAndRegister(params));

      if (signupAndRegister.rejected.match(singupAction)) {
        dispatch(
          showToast({
            //@ts-ignore
            message: signupAndRegister.payload || signupAndRegister.error,
            visible: true,
          })
        );
        //@ts-ignore
        console.error(signupAndRegister.payload || signupAndRegister.error);
      }
    } else {
      dispatch(
        showToast({
          message: "Please fill Name, PhoneNo email ",
          visible: true,
        })
      );
    }
  };

  const isValidPhoneNumber = (phoneNumber: string) => {
    const phoneNumberRegex = /^\d{10}$/;
    return phoneNumberRegex.test(phoneNumber);
  };
  return (
    <View style={styles.container}>
      <KeyboardAvoidingWrapper scrollable>
        <React.Fragment>
          <View style={styles.logoContainer}>
            <Image
              source={BlingLogo}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <AppText style={styles.heading}>Create Account</AppText>
          <AppTextInput
            label="Enter Name"
            leftIcon={
              <FontAwesome
                name="user-circle-o"
                size={20}
                color={AppColor.primary}
              />
            }
            placeholder="Enter Name"
            placeholderTextColor={AppColor.textSecondary}
            keyboardType="default"
            onChangeText={setFullName}
            value={fullname}
          />
          <AppTextInput
            label="Email Address"
            leftIcon={<Icon name="at" size={20} color={AppColor.primary} />}
            placeholder="user@email.com"
            placeholderTextColor={AppColor.textSecondary}
            keyboardType="email-address"
            onChangeText={setEmail}
            value={email}
          />
          <AppTextInput
            label="Phone number"
            leftIcon={
              <FontAwesome name="phone" size={20} color={AppColor.primary} />
            }
            placeholder="Phone number"
            placeholderTextColor={AppColor.textSecondary}
            keyboardType="number-pad"
            onChangeText={setPhone}
            value={phoneNumber}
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

          <AppTextInput
            label="Reffered By"
            placeholder="Reffered By"
            placeholderTextColor={AppColor.textSecondary}
            onChangeText={setReffered}
            value={referredBy}
          />

          <AppButton onPress={handleSignUp} label="Sign Up" />
          <View style={styles.footerSingin}>
            <AppText style={styles.label}>Already have a account ?</AppText>
            <AppText
              style={styles.signUp}
              onPress={() => navigation.navigate("SignIn")}
            >
              Sign In
            </AppText>
          </View>
        </React.Fragment>
      </KeyboardAvoidingWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 30,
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
    color: AppColor.textPrimary,
    fontFamily: AppFontFamily.INTER_BOLD,
    marginBottom: 20,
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
    marginVertical: 30,
  },
  logo: {
    height: 50,
    width: 150,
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
});

export default SignUp;
