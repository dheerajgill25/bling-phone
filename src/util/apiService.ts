import { loaderService } from "../service/LoaderService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultUrl } from "./fetch";
import { auth } from "./auth";

export type FetchOptions = {
      method?: "GET" | "POST" | "PUT" | "DELETE";
      body?: any;
      headers?: Record<string, string>;
      queryParams?: Record<string, any>;
};

export const commonFetch = async <T>(
      endpoint: string,
      options?: FetchOptions
): Promise<T> => {
      loaderService.showLoader();
      const user_data = await AsyncStorage.getItem("loggedInUser");
      const _user = JSON.parse(String(user_data));
      try {
            console.log('====================================');
            console.log(_user);
            console.log('====================================');
            const urlWithParams = new URL(`${defaultUrl}${endpoint}`);
            if (options?.queryParams) {
                  if (_user) {
                        options.queryParams.session = _user?.token || ""
                        options.queryParams.id = _user?.agentId || ""
                  }

                  Object.keys(options.queryParams).forEach((key) => {
                        //@ts-ignore
                        urlWithParams.searchParams.append(key, options.queryParams[key]);
                  });
            }
            const headers = {
                  "Content-Type": "application/json",
                  ...options?.headers,
            };

            const response = await fetch(urlWithParams.toString(), {
                  method: options?.method || "GET",
                  headers,
                  body: options?.body ? JSON.stringify(options.body) : undefined,
            });


            return response as T;
      } catch (error: any) {
            console.error("API Error:", error.message);
            await auth.doPostError({ message: error.message });
            throw error;
      } finally {
            loaderService.hideLoader();
      }
};
