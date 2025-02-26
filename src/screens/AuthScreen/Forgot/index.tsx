import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
} from "react-native";
import React, { useState } from "react";
import { useHeaderHeight } from "@react-navigation/elements";

// icons
import Icon from "react-native-vector-icons/Ionicons";

// components
import { AppButton, AppTextInput, AppText } from "../../../components";
import { styles } from "../SignIn";
import { AppColor } from "../../../theme";
import { auth } from "../../../util/auth";
import { navigationRef } from "../../../util/navigation";

const BlingLogo = require("../../../../assets/icons/key-01.png");

const Forgot = ({}): React.JSX.Element => {
  //

  const [username, setUsername] = useState<string>("");
  const height = useHeaderHeight();

  const handleSubmit = () => {
    if (!!username) {
      auth.forgotPassword(username);
    }
  };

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
          <View style={[styles.logoContainer, styles.forgotLogo]}>
            <Image
              source={BlingLogo}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <AppText style={styles.heading}>Forgot Password</AppText>
          <AppText style={styles.description}>
            No worries, we’ll send you reset instructions.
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

          <AppButton
            label="Reset password"
            disabled={!username}
            onPress={handleSubmit}
          />
          <TouchableOpacity
            onPress={() => navigationRef.goBack()}
            style={styles.backToLogin}
          >
            <Icon name="arrow-back" size={20} color="#475467" />
            <AppText style={styles.backToLoginText}>Back to log in</AppText>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
};

export default Forgot;
