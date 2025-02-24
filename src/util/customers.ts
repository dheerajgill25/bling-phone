import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultUrl } from "./fetch";
import { loaderService } from "../service/LoaderService";
import { getQuery } from "./query";

export const getUserData = async () => {
      const _user = await AsyncStorage.getItem("loggedInUser");
      return _user ? JSON.parse(_user) : null;
};


export const getUserProfileData = async () => {
      const _user = await AsyncStorage.getItem("profileData");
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
      if (setIsLoading) setIsLoading(true)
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

      const data = await handleRequest(url);
      return data?.data?.crm;
};
export const getCrmStatus = async (request: any) => {
      const _userData = await getUserData();
      if (!_userData) return;
      const params = {
            combineCrm: request?.combineCrm,
            agentCombineCrm: request?.agentCombineCrm,
            agentCombineIds: request?.agentCombineIds,
            crmLeadAssigned: request?.crmLeadAssigned,
            clientId: request?.clientId || _userData.userId,
      };
      const url = createURLWithParams("/crm/status/clientStatus", params);
      const data = await handleRequest(url);
      return data?.data?.clintStatus || [];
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

      const formData = new FormData();
      if (req?.crmId) {
            formData.append("crmId", req?.crmId || "")
      }
      formData.append("clientId", _userData.userId)
      formData.append("phone", req?.phone)
      formData.append("name", req?.name)
      formData.append("email", req?.email)
      formData.append("address", req?.address)
      formData.append("city", req?.city)
      formData.append("state", req?.state)
      formData.append("zipcode", req?.zipcode)
      formData.append("country", req?.country)
      formData.append("website", req?.website)
      formData.append("linkedin", req?.linkedin)
      formData.append("tag", req?.tag || "")
      formData.append("labels", req?.labels)
      formData.append("status", req?.status || "")
      formData.append("createdDate", new Date())
      formData.append("updatedDate", new Date())
      formData.append("lastContactDate", new Date())
      formData.append("lastContactSource", "gmail")
      formData.append("lastSource", req?.lastSource || "")
      formData.append("lastDate", new Date())
      formData.append("combineCrm", false)
      formData.append("agentCombineCrm", _userData.agentCombineCrm)
      formData.append("agentCombineIds", _userData.userId)
      formData.append("modifiedById", _userData?.agentId)
      formData.append("modifiedBy", _userData?.agentName)
      formData.append("externalSource", "")
      const url = new URL(`${defaultUrl}/crm/details`);
      await fetch(url, {
            method: "POST",
            body: formData,
            headers: {
                  "content-type": "multipart/form-data"
            }
      }).then(async (res) => {
            const response = await res.json()
            if (response?.data) {
                  callBack(true);

            }
      }).catch((errror) => {
            callBack(false);
            console.log("error", errror)
      })

};

export const doAddNotes = async (notes: string, crmId: string, callBack: (success: boolean) => void) => {
      const _userData = await getUserData();
      if (!_userData) return;

      const formData = new FormData();
      formData.append("crmId", crmId);
      formData.append("clientId", _userData.userId);
      formData.append("starred", true);
      formData.append("note", notes);
      formData.append("operatorName", _userData?.operatorName || "");
      formData.append("operatorId", _userData?.agentId || "");
      formData.append("ownerId", null);
      console.log(formData)
      const url = new URL(`${defaultUrl}/crm/notes`);
      const res = await handleRequest(url, { method: "POST", body: formData });
      console.log(res);

      callBack(true);
};

export const doUpdateNotes = async (notes: string, crmId: string, noteId: string, callBack: (success: boolean) => void) => {
      const _userData = await getUserData();
      if (!_userData) return;
      console.log("_userData", _userData)
      const formData = new FormData();
      formData.append("crmId", crmId);
      formData.append("clientId", _userData.userId);
      formData.append("starred", true);
      formData.append("note", notes);
      formData.append("operatorName", _userData?.operatorName || "");
      formData.append("operatorId", _userData?.agentId || "");
      formData.append("ownerId", null);
      console.log(formData)
      const url = new URL(`${defaultUrl}/crm/notes/${noteId}`);
      console.log(url)
      const res = await handleRequest(url, { method: "POST", body: formData });
      console.log(res);

      callBack(true);
}

export const deleteNote = async (crmId: string, callBack: (success: boolean) => void) => {
      const _userData = await getUserData();
      if (!_userData) return;

      const formData = new FormData();
      formData.append("crmNoteId", crmId);
      formData.append("clientId", _userData.userId);
      formData.append("ownerId", null);
      console.log(formData)
      const url = new URL(`${defaultUrl}/crm/notes`);
      const res = await handleRequest(url, { method: "DELETE", body: formData });
      console.log(res);

      callBack(true);
};

