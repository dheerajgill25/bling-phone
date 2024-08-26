import AsyncStorage from "@react-native-async-storage/async-storage";
import { appDispatch } from "../store/app";
import { showloader } from "../store/loader";
import { defaultUrl } from "./fetch";

export const getCustomerTableData = async () => {
      appDispatch(showloader(true));
      try {
            const urlWithParams: any = new URL(`${defaultUrl}/crm/search`);
            const _user = await AsyncStorage.getItem("loggedInUser");
            const _userData = JSON.parse(String(_user));

            const params = {
                  clientId: _userData?.userId,
                  combineCrm: _userData?.combineCrm,
                  agentCombineCrm: _userData?.agentCombineCrm,
                  agentCombineIds: _userData?.agentId
            };

            Object.entries(params).forEach(([key, value]) => {
                  if (value !== undefined) {
                        urlWithParams.searchParams.append(key, value);
                  }
            });
            const response = await fetch(urlWithParams, {
                  method: "GET",
            });
            const data = await response.json()
            appDispatch(showloader(false));
            return data
      } catch (error) {
            console.log(error)
            appDispatch(showloader(false));
      }

};
export const getCrmSummary = async () => {
      appDispatch(showloader(true));
      try {
            const urlWithParams: any = new URL(`${defaultUrl}/crm/summary/100`);
            const _user = await AsyncStorage.getItem("loggedInUser");
            const _userData = JSON.parse(String(_user));

            const params = {
                  clientId: _userData?.userId,
                  combineCrm: _userData?.combineCrm,
                  agentCombineCrm: _userData?.agentCombineCrm,
                  agentCombineIds: _userData?.agentId,
                  crmLeadAssigned: _userData?.crmLeadAssigned,
                  operatorId: _userData?.operatorId,
            };

            Object.entries(params).forEach(([key, value]) => {
                  if (value !== undefined) {
                        urlWithParams.searchParams.append(key, value);
                  }
            });
            const response = await fetch(urlWithParams, {
                  method: "GET",
            });
            const data = await response.json()
            appDispatch(showloader(false));
            return data
      } catch (error) {
            console.log(error)
            appDispatch(showloader(false));
      }

};