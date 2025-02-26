import AsyncStorage from "@react-native-async-storage/async-storage";

class AppUser {
  getUserAccessToken = async () => {
    const token = await AsyncStorage.getItem("accessToken");
    return JSON.parse(String(token));
  };
}

export default new AppUser();
