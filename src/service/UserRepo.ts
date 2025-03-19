import AsyncStorage from "@react-native-async-storage/async-storage";
import { appDispatch } from "../store/app";
import { setUserData } from "../store/appUser";

class UserRepo {
  async fetchUserData() {
    try {
      const profileData = await AsyncStorage.getItem("profileData");
      if (profileData) {
        const parsedData = JSON.parse(profileData);
        appDispatch(setUserData(parsedData));
      }
    } catch (error) {
      console.error("Error loading profileData from AsyncStorage", error);
    }
  }
}
export default new UserRepo();
