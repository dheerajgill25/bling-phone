import { createURLWithParams, getUserData, handleRequest } from "./customers";

export const getProfileData = async () => {
      const userData = await getUserData();
      if (!userData) return;
      const params = {
            session: userData?.token, id: userData?.agentId
      };

      const url = createURLWithParams(`/client/${userData.userId}`, params);
      return await handleRequest(url);
}