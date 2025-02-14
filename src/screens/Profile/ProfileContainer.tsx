import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import AppHeader from "../../components/AppHeader";
import AppTextInput from "../../components/UI/AppTextInput";
import { AppColor } from "../../theme/AppColor";
import AppText from "../../components/UI/AppText";
import { AppFontFamily } from "../../theme/AppFontFamily";
import AppButton from "../../components/UI/AppButton";
import * as ImagePicker from "react-native-image-picker";
import { useSelector } from "react-redux";
import { State } from "../../store/app";
import {
  getProfileData,
  updateProfile,
  updateUserPassword,
} from "../../util/profile";
import { formatPhoneNumber } from "../../util/behavior";
import { DrawerHeaderProps } from "@react-navigation/drawer";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import {
  requestMultiple,
  PERMISSIONS,
  request,
} from "react-native-permissions";
import { KeyboardAvoidingView } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import UploadIcon from "../../components/Icons/Upload.icon";
const ProfileContainer: React.FC = () => {
  const navigation = useNavigation();
  const isFocus = useIsFocused();

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [name, setName] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [businessName, setBusinessName] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showChangePassword, setShowChangePassword] = useState<boolean>(false);
  const [image, setImage] = useState("");
  const profile = useSelector((state: State) => state.profile.data);
  const [loading, setLoading] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      header: (
        props: React.JSX.IntrinsicAttributes &
          (DrawerHeaderProps | NativeStackHeaderProps)
      ) => <AppHeader {...props} />,
      headerShown: true,
    });
  }, [navigation]);

  useEffect(() => {
    if (isFocus) {
      getProfile();
      requestMultiple([
        PERMISSIONS.IOS.CAMERA,
        PERMISSIONS.IOS.PHOTO_LIBRARY,
      ]).then((statuses) => {
        console.log("Camera", statuses[PERMISSIONS.IOS.CAMERA]);
        console.log("photo", statuses[PERMISSIONS.IOS.PHOTO_LIBRARY]);
      });
    }
  }, [isFocus]);

  const getProfile = async () => {
    try {
      const response = await getProfileData();

      if (response?.data?.client) {
        const client = response.data.client;
        setName(client.fullName || "");
        setPhoneNumber(formatPhoneNumber(profile?.phone as any) || "");
        setBusinessName(client.businessName || "");
        setImage(response.data?.image);
      }
    } catch (error) {
      console.error("Failed to fetch profile data:", error);
      Alert.alert("Error", "Unable to fetch profile data. Please try again.");
    }
  };

  const handleImageUpload = () => {
    Alert.alert("Upload Image", "Choose an option", [
      {
        text: "Camera",
        onPress: () => {
          ImagePicker.launchCamera({ mediaType: "photo" }, (response) => {
            if (response.didCancel) return;

            if (response.assets && response.assets.length > 0) {
              const asset = response.assets[0];

              if (asset.fileSize && asset.fileSize > 2 * 1024 * 1024) {
                Alert.alert("Error", "File size must be less than 2MB.");
                return;
              }

              Alert.alert(
                "Confirm Selection",
                "Are you sure you want to use this image?",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Yes, Use This",
                    onPress: () => setProfileImage(asset.uri as any),
                  },
                ]
              );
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
              const asset = response.assets[0];

              if (asset.fileSize && asset.fileSize > 2 * 1024 * 1024) {
                Alert.alert("Error", "File size must be less than 2MB.");
                return;
              }

              Alert.alert(
                "Confirm Selection",
                "Are you sure you want to use this image?",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Yes, Use This",
                    onPress: () => setProfileImage(asset.uri as any),
                  },
                ]
              );
            }
          });
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };
  const prepareFile = (uri: string) => {
    const fileName = uri.split("/").pop();
    const fileType = fileName?.split(".").pop();

    return {
      uri,
      name: fileName || "image.jpg",
      type: fileType ? `image/${fileType}` : "image/jpeg",
    };
  };

  const handleSave = async () => {
    if (showChangePassword && newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match. Please try again.");
      return;
    }
    if (showChangePassword) {
      updatePassword();
    } else {
      updateProfileSave();
    }
  };
  const updateProfileSave = async () => {
    try {
      setLoading(true);
      const file = profileImage ? prepareFile(profileImage) : null;
      const response = await updateProfile({
        fullName: name,
        number: phoneNumber,
        file,
        businessName: businessName,
      });
      Alert.alert("Success", "Profile updated successfully!");
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile. Please try again.");
    }
  };
  const updatePassword = async () => {
    try {
      const response = await updateUserPassword({
        password: newPassword,
      });
      console.log(response);
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };
  const style = useStyle();
  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "height" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 200 : 20}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={style.container}>
            <View style={style.imageContainer}>
              <TouchableOpacity onPress={handleImageUpload}>
                <View style={style.imageWrapper}>
                  {
                    <>
                      {profileImage ? (
                        <Image
                          source={{ uri: profileImage }}
                          style={style.image}
                        />
                      ) : image ? (
                        <Image
                          source={{ uri: `data:image/png;base64, ${image}` }}
                          style={style.image}
                        />
                      ) : (
                        <AppText style={style.imagePlaceholder}>
                          Upload Image
                        </AppText>
                      )}
                    </>
                  }
                  <View style={style.iconUpload}>
                    <Ionicons name="arrow-up-sharp" size={18} color="white" />
                  </View>
                </View>
              </TouchableOpacity>
              <AppText style={style.textTitle}>{name}</AppText>
              <AppText style={style.textSubtitle}>{phoneNumber}</AppText>
            </View>
            <View>
              <AppTextInput label="Name" value={name} onChangeText={setName} />
              <AppTextInput
                label="Phone Number"
                value={String(phoneNumber)}
                onChangeText={setPhoneNumber}
                editable={false}
              />
              <AppTextInput
                label="Business Name"
                value={businessName}
                onChangeText={setBusinessName}
              />
              {/* {showChangePassword ? (
                <>
                  <AppTextInput
                    label="New Password"
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />
                  <AppTextInput
                    label="Confirm Password"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                </>
              ) : (
                <AppTextInput
                  label="Password"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              )}
              <Pressable
                onPress={() => setShowChangePassword(!showChangePassword)}
              >
                <AppText style={style.changeText}>Change Password</AppText>
              </Pressable> */}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
          loading={loading}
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
          fontFamily: AppFontFamily.INTER_MEDIUM,
          fontSize: 12,
        },
        textTitle: {
          fontSize: 18,
          fontFamily: AppFontFamily.INTER_MEDIUM,
          marginTop: 10,
          color: "#344054",
        },
        textSubtitle: {
          fontSize: 14,
          fontFamily: AppFontFamily.INTER_REGULAR,
          color: "#344054",
        },
        changeText: {
          color: AppColor.link,
          textDecorationLine: "underline",
          fontSize: 12,
          fontFamily: AppFontFamily.INTER_MEDIUM,
        },
        buttonContainer: {
          flexDirection: "row",
          justifyContent: "space-between",
          borderTopWidth: 1,
          borderColor: AppColor.border,
          backgroundColor: AppColor.white,
          paddingHorizontal: 32,
          paddingVertical: 12,
        },
        outlineBtn: {
          borderWidth: 1,
          borderColor: AppColor.primary,
          flex: 1,
          paddingVertical: 10,
          marginRight: 10,
        },
        primaryBtn: {
          flex: 1,
          paddingVertical: 10,
        },
        iconUpload: {
          position: "absolute",
          right: 10,
          bottom: 0,
          height: 24,
          width: 24,
          borderRadius: 15,
          backgroundColor: "#344054",
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
        },
      }),
    []
  );
