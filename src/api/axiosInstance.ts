import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultUrl } from "../util/fetch";

const axiosInstance = axios.create({
  baseURL: defaultUrl, // Or load from a config file
  headers: {
    "Content-Type": "application/json",
    "Cache-Control": "no-cache",
  },
  timeout: 10000,
});

// Add token before every request
axiosInstance.interceptors.request.use(
  async (config) => {
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle errors globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("Axios Error:", error?.response || error.message);

    if (error.response?.status === 401) {
      console.warn("Unauthorized: You might want to redirect or logout.");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
