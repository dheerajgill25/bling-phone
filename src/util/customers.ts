import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultUrl } from "./fetch";
import { loaderService } from "../service/LoaderService";
import { getQuery } from "./query";

export const getUserData = async () => {
      const _user = await AsyncStorage.getItem("loggedInUser");
      return _user ? JSON.parse(_user) : null;
};

export const createURLWithParams = (endpoint: string, params: Record<string, any>) => {
      const urlWithParams = new URL(`${defaultUrl}${endpoint}`);
      Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== "") {
                  urlWithParams.searchParams.append(key, value);
            }
      });
      return urlWithParams;
};

export const handleRequest = async (url: URL, options: RequestInit = {}) => {
      try {
            loaderService.showLoader()
            const response = await fetch(url, options);
            const contentType = response.headers.get("content-type");

            let data;
            if (contentType && contentType.includes("application/json")) {
                  data = await response.json();
            } else if (contentType && contentType.includes("text/plain")) {
                  data = await response.text();
            } else {
                  data = await response.text();
            }
            loaderService.hideLoader()
            return data;
      } catch (error) {
            console.log(JSON.stringify(error));
            console.error(error);
            loaderService.hideLoader()
      } finally {
            loaderService.hideLoader()
      }
};


export const getCustomerTableData = async (page: number, firstName?: string, sort?: string, setIsLoading?: (load: boolean) => void) => {
      const _userData = await getUserData();
      if (!_userData) return;

      const params = {
            clientId: _userData.userId,
            combineCrm: _userData.combineCrm,
            agentCombineCrm: _userData.agentCombineCrm,
            agentCombineIds: _userData.agentId,
            page,
            sortOrder: sort,
            firstName: firstName,
      };

      const url = createURLWithParams("/crm/search", params);
      return await handleRequest(url);
};

export const getCrmSummary = async () => {
      const _userData = await getUserData();
      if (!_userData) return;

      const params = {
            clientId: _userData.userId,
            combineCrm: _userData.combineCrm,
            agentCombineCrm: _userData.agentCombineCrm,
            agentCombineIds: _userData.agentId,
            crmLeadAssigned: _userData.crmLeadAssigned,
            operatorId: _userData.operatorId,
      };

      const url = createURLWithParams(`/crm/summary/${_userData.userId}`, params);
      return await handleRequest(url);
};

export const getClientSummary = async () => {
      const _userData = await getUserData();
      if (!_userData) return;

      const url = `${defaultUrl}/client/${_userData.userId}?${getQuery({ session: _userData?.token, id: _userData?.agentId })}`;
      return await handleRequest(url as any);
};

export const getCrmDetail = async (request: any) => {
      const params = {
            combineCrm: request.combineCrm,
            agentCombineCrm: request.agentCombineCrm,
            agentCombineIds: request.agentCombineIds,
            crmLeadAssigned: request.crmLeadAssigned,
            crmId: request.id,
            clientId: request.clientId,
      };

      const url = createURLWithParams("/crm/data", params);
      console.log(url);

      const data = await handleRequest(url);
      return data?.data?.crm;
};

export const doAddNewCLink = async (link: string, callBack: (success: boolean) => void) => {
      const _userData = await getUserData();
      if (!_userData) return;

      const formData = new FormData();
      formData.append("clientId", _userData.userId);
      formData.append("calendar", link);

      const url = new URL(`${defaultUrl}/crm/calendar`);
      const res = await handleRequest(url, { method: "POST", body: formData });
      console.log(res);

      callBack(true);
};

export const getLimit = async () => {
      const _userData = await getUserData();
      if (!_userData) return;

      const url = new URL(`${defaultUrl}/client/${_userData.userId}/freeCallLimit`);
      return await handleRequest(url);
};

export const doAddNewCustomer = async (req: any, callBack: (success: boolean) => void) => {
      const _userData = await getUserData();
      if (!_userData) return;

      const params = {
            clientId: _userData.userId,
            modifiedById: _userData.userId,
            modifiedBy: _userData.name,
            combineCrm: _userData.combineCrm,
            agentCombineCrm: _userData.agentCombineCrm,
            agentCombineIds: _userData.userId,
            crmLeadAssigned: _userData.crmLeadAssigned,
            operatorId: _userData.operatorId,
      };

      const formData = new FormData();
      Object.entries({ ...req, ...params }).forEach(([key, value]) => {
            if (value !== undefined) {
                  formData.append(key, value);
            }
      });
      const url = new URL(`${defaultUrl}/crm/details`);
      console.log(_userData);
      
      await handleRequest(url, { method: "POST", body: formData });
      callBack(true);
};
