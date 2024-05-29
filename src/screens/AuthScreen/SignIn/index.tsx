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
} from "react-native";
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

const BlingLogo = require("../../../../assets/icons/logo.png");

type singInProp = NativeStackScreenProps<StackParamList, "SignIn">;
const SignIn = ({ navigation }: singInProp): JSX.Element => {
  const dispatch = useDispatch<Dispatch>();

  const handleSignIn = async () => {
    if (username && password) {
      const params = {
        username: username,
        password: password,
      };
      dispatch(loginAndRegister(params));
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
          <AppText style={styles.heading}>Welcome Back</AppText>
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
            style={{ alignSelf: "flex-end", marginBottom: 10 }}
          >
            <AppText style={styles.forgetText}>Forgot Password</AppText>
          </TouchableOpacity>
          <AppButton label="Sign In" onPress={handleSignIn} />
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 30,
    backgroundColor: AppColor.white,
  },
  scrollContainer: {
    flex: 1,
    justifyContent: "center",
  },
  innerContainer: {
    flex: 1,
    justifyContent: "center",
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
    fontFamily: AppFontFamily.JOSEFIN_BOLD,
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
    marginBottom: 30,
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
    fontFamily: AppFontFamily.JOSEFIN_BOLD,
    color: AppColor.primary,
    textDecorationLine: "underline",
    fontSize: 14,
  },
  signUp: {
    fontFamily: AppFontFamily.JOSEFIN_BOLD,
    color: AppColor.primary,
  },
});

export default SignIn;
