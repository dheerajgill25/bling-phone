import AsyncStorage from "@react-native-async-storage/async-storage";
import { appDispatch } from "../store/app";
import {
  setProfileUserData,
  setStoredUserData,
  setUserData,
} from "../store/appUser";

class UserRepo {
  async fetchUserData(onMissingProfile?: () => void) {
    try {
      const profileData = await AsyncStorage.getItem("profileData");
      const data = await AsyncStorage.getItem("loggedInUser");
      let storedProfile = await AsyncStorage.getItem("completeUserData");

      // console.log("Before Save ->", { profileData, data, storedProfile });

      if (!storedProfile && profileData) {
        try {
          await AsyncStorage.setItem("completeUserData", profileData);
          // 🔁 Re-fetch it AFTER setting to ensure it's updated
          storedProfile = await AsyncStorage.getItem("completeUserData");

          // Trigger refresh (optional)
          if (onMissingProfile) onMissingProfile();
        } catch (error) {
          console.error("❌ Error storing complete userData:", error);
        }
      }

      if (profileData && data && storedProfile) {
        const parsedProfileData = JSON.parse(profileData);
        const parsedData = JSON.parse(data);
        const parsedStoredProfile = JSON.parse(storedProfile);

        // console.log("✅ After Save ->", {
        //   parsedProfileData,
        //   parsedData,
        //   parsedStoredProfile,
        // });
        console.log("first");
        appDispatch(setUserData(parsedData));
        appDispatch(setProfileUserData(parsedProfileData));
        // appDispatch(setStoredUserData(parsedStoredProfile));
      } else {
        console.warn("⚠️ Incomplete data found", {
          profileData,
          data,
          storedProfile,
        });
      }
    } catch (error) {
      console.error("Error loading profileData from AsyncStorage", error);
    }
  }
}

export default new UserRepo();
