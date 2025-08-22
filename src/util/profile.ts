import { createURLWithParams, getUserData, handleRequest } from "./customers";
import { defaultUrl } from "./fetch";

export const getProfileData = async () => {
  const userData = await getUserData();
  if (!userData) return;
  const params = {
    session: userData?.token,
    id: userData?.agentId,
  };

  const url = createURLWithParams(`/client/${userData.userId}`, params);
  return await handleRequest(url);
};

export const updateProfile = async (request: any) => {
  const userData = await getUserData();
  if (!userData) return;
  const formData = new FormData();
  formData.append("file", request.file);
  formData.append("id", userData.userId);
  formData.append("fullname", request.fullName);
  formData.append("number", request.number);
  formData.append("businessName", request.businessName);
  const url = new URL(`${defaultUrl}/clientInfo`);

  return await handleRequest(url, {
    method: "POST",
    body: formData,
    headers: {
      "Content-type": "multipart/form-data",
    },
  });
};

export const updateUserPassword = async (request: any) => {
  const userData = await getUserData();
  if (!userData) return;
  const url = new URL(`${defaultUrl}/forgot/updatepassword`);
  url.searchParams.append("token", userData?.token);
  url.searchParams.append("email", userData?.email);
  url.searchParams.append("password", encodeURIComponent(request?.password));
  console.log(url);

  return await handleRequest(url, {
    method: "POST",
  });
};

export const getDisplayName = (
  userData?: any,
  user?: any
): string | undefined => {
  return (
    userData?.client?.businessName ||
    userData?.client?.fullName ||
    user?.name ||
    undefined
  );
};

export const getSplitFullName = (userData?: any, user?: any): string[] => {
  return (
    userData?.client?.fullName?.split(" ") ||
    userData?.client?.businessName?.split(" ") ||
    user?.name?.split(" ") ||
    []
  );
};
