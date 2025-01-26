import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  Image,
} from "react-native";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import AppHeader from "../../components/AppHeader";
import KeyboardAvoidingWrapper from "../../components/UI/AppKeyboardAvoidingView";
import AppTextInput from "../../components/UI/AppTextInput";
import { AppColor } from "../../theme/AppColor";
import AppText from "../../components/UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import AppButton from "../../components/UI/AppButton";
import * as ImagePicker from "react-native-image-picker";
import { Alert } from "react-native";
import { DrawerHeaderProps } from "@react-navigation/drawer";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import { getProfileData } from "../../util/profile";
import { formatPhoneNumber } from "../../util/behavior";

const ProfileContainer = () => {
  const navigation = useNavigation();
  const isFocus = useIsFocused();

  const [profileImage, setProfileImage] = useState(null);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showChangePassword, setShowChangePassword] = useState(false);
  const profile = useSelector((state:State)=>state.profile.data)
  useEffect(() => {
    navigation.setOptions({
      header: (
        props: React.JSX.IntrinsicAttributes &
          (DrawerHeaderProps | NativeStackHeaderProps)
      ) => <AppHeader {...props} />,
      headerShown: true,
    });
    getProfile()
  }, [navigation, isFocus]);
  const getProfile = async () => {
    const response = await getProfileData();
    if(response && response.data && response.data.client){
      const client = response.data.client;
      setName(client.fullName);
      setPhoneNumber(formatPhoneNumber(String(profile?.phone)) as string);
      setBusinessName(client.businessName);
    }
  };
  const handleImageUpload = () => {
    Alert.alert("Select Image", "Choose an option", [
      {
        text: "Camera",
        onPress: () => {
          ImagePicker.launchCamera({ mediaType: "photo" }, (response) => {
            if (response.didCancel) return;
            if (response.assets && response.assets.length > 0) {
              setProfileImage(response.assets[0].uri as any);
            }
          });
        },
      },
      {
        text: "Gallery",
        onPress: () => {
          ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
            if (response.didCancel) return;
            if (response.assets && response.assets.length > 0) {
              setProfileImage(response.assets[0].uri as any);
            }
          });
        },
      },
      {
        text: "Cancel",
        style: "cancel",
      },
    ]);
  };

  const handleSave = () => {
    if (showChangePassword && newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match. Please try again.");
      return;
    }

    console.log({
      name,
      phoneNumber,
      businessName,
      password: showChangePassword ? newPassword : password,
      profileImage,
    });
  };

  const style = useStyle();

  return (
    <>
      <KeyboardAvoidingWrapper scrollable>
        <View style={style.container}>
          <View style={style.imageContainer}>
            <TouchableOpacity onPress={handleImageUpload}>
              <View style={style.imageWrapper}>
                {profileImage ? (
                  <Image source={{ uri: profileImage }} style={style.image} />
                ) : (
                  <AppText style={style.imagePlaceholder}>Upload Image</AppText>
                )}
              </View>
            </TouchableOpacity>
            <AppText style={style.textTitle}>{name}</AppText>
            <AppText style={style.textSubtitle}>{profile?.phone}</AppText>
          </View>
          <View>
            <AppTextInput label={"Name"} value={name} onChangeText={setName} />
            <AppTextInput
              label={"Phone Number"}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
            />
            <AppTextInput
              label={"Business Name"}
              value={businessName}
              onChangeText={setBusinessName}
            />
            {showChangePassword ? (
              <>
                <AppTextInput
                  label={"New Password"}
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <AppTextInput
                  label={"Confirm Password"}
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
              </>
            ) : (
              <AppTextInput
                label={"Password"}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            )}
            <Pressable
              onPress={() => setShowChangePassword(!showChangePassword)}
            >
              <AppText style={style.changeText}>Change Password</AppText>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingWrapper>
      <View style={style.buttonContainer}>
        <AppButton
          label="Cancel"
          variant="outline"
          buttonStyle={style.outlineBtn}
          onPress={() => navigation.goBack()}
        />
        <AppButton
          label="Save"
          buttonStyle={style.primaryBtn}
          onPress={handleSave}
        />
      </View>
    </>
  );
};

export default ProfileContainer;

const useStyle = () =>
  useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: AppColor.white,
          paddingHorizontal: 32,
          paddingVertical: 25,
        },
        imageContainer: {
          alignItems: "center",
          marginBottom: 20,
        },
        imageWrapper: {
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: AppColor.border,
          justifyContent: "center",
          alignItems: "center",
        },
        image: {
          width: "100%",
          height: "100%",
          borderRadius: 50,
        },
        imagePlaceholder: {
          color: AppColor.border,
          fontFamily: AppFontFamily.JOSEFIN_MEDIUM,
          fontSize: 12,
        },
        textTitle: {
          fontSize: 18,
          fontFamily: AppFontFamily.JOSEFIN_MEDIUM,
          marginTop: 10,
          color: "#344054",
        },
        textSubtitle: {
          fontSize: 14,
          fontFamily: AppFontFamily.JOSEFIN_REGULAR,
          color: "#344054",
        },
        changeText: {
          color: AppColor.link,
          textDecorationLine: "underline",
          fontSize: 10,
          fontFamily: AppFontFamily.JOSEFIN_MEDIUM,
        },
        buttonContainer: {
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderTopWidth: 1,
          borderColor: AppColor.border,
          backgroundColor: AppColor.white,
          paddingHorizontal: 32,
        },
        outlineBtn: {
          borderWidth: 1,
          borderColor: AppColor.primary,
          flex: 1,
          paddingVertical: 10,
        },
        primaryBtn: {
          flex: 1,
          paddingVertical: 10,
        },
      }),
    []
  );
