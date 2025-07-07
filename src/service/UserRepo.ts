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

      if (!storedProfile && profileData) {
        try {
          await AsyncStorage.setItem("completeUserData", profileData);
          storedProfile = await AsyncStorage.getItem("completeUserData");

          // Trigger refresh (optional)
          if (onMissingProfile) onMissingProfile();
        } catch (error) {
          console.error("❌ Error storing complete userData:", error);
        }
      }
      if (data && storedProfile) {
        const parsedStoredProfile = JSON.parse(storedProfile);
        const parsedData = JSON.parse(data);
        const mergedUserData = {
          ...parsedData,
          ...parsedStoredProfile,
        }; 
        appDispatch(setStoredUserData(mergedUserData));
      }
      if (profileData && data && !storedProfile) {
        const parsedProfileData = JSON.parse(profileData);
        const parsedData = JSON.parse(data);
        appDispatch(setUserData(parsedData));
        appDispatch(setProfileUserData(parsedProfileData));
      }  
    } catch (error) {
      console.error("Error loading profileData from AsyncStorage", error);
    }
  }
}

export default new UserRepo();
