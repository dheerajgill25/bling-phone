import { getEnvVariable } from "./env";
import Auth0, { type SaveCredentialsParams } from "react-native-auth0";
import { fetch, defaultUrl } from "./fetch";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { json } from "../../jest.config";
import { CallInvite } from "@twilio/voice-react-native-sdk";
import { appDispatch } from "../store/app";
import { showloader } from "../store/loader";
import { showToast } from "../store/toast";
import OneSignal from "react-native-onesignal";
import { setCallHold, setChannel } from "../store/appUser";

export type loginParam = {
  username: string;
  password: string;
};

export type loginResponse = {
  name: string;
  userId: string;
  email: string;
  worker: string;
};

export type signupParam = {
  email: string;
  password: string;
  referredBy?: string;
  fullname: string;
  phoneNumber: string;
};

export type phoneResponseType = {
  blingPhoneNumber: string;
};

export type getProfileResType = {
  phone: string;
  playerId: string;
  clientId: string;
  image: string;
};

export type CallLog = {
  operatorName: string;
  toNumber: string;
  callType: string;
  recordUrl: string;
  customerNumber: string;
  id: string;
  startTime: string;
  endTime: string;
};

export function initializeAuth() {
  const domain = getEnvVariable("DOMAIN_NAME");
  const clientId = getEnvVariable("CLIENT_ID");

  const auth0 = new Auth0({
    domain,
    clientId,
  });

  const checkLoginStatus = async (params: loginParam) => {
    const authData = _paramsToString(params);
    const payload = await fetch(`${defaultUrl}/platform/login?${authData}`, {
      method: "POST",
    });
    const { data } = await payload.json();
    if (data.status !== "success") {
      throw new Error("Failed to check login");
    }
    return data as loginResponse;
  };

  const _paramsToString = (params: any) => {
    if (!params || typeof params !== "object") {
      return "";
    }
    return Object.keys(params)
      .map((param) => `${param}=${params[param]}`)
      .join("&");
  };
  const login = async (params: loginParam) => {
    try {
      const authData = _paramsToString(params);
      const res = await fetch(`${defaultUrl}/platform/login?${authData}`, {
        method: "POST",
      });
      if (res && res.status == 502) {
        throw new Error("502 Bad Gateway Error");
      }
      const { data } = await res.json();
      if (data.status !== "success") {
        appDispatch(showloader(false));
        throw new Error("Failed to Login");
      }
      appDispatch(showloader(false));
      return data;
    } catch (error) {}
  };

  //data handling client
  const getProfile = async (userId: string) => {
    appDispatch(showloader(true));
    const res = await fetch(`${defaultUrl}/client/${userId}`);
    const { data } = await res.json();
    appDispatch(showloader(false));
    return {
      phone: data.client.phoneNumber,
      playerId: data.client.playerId,
      clientId: data.client.id,
      image: data.image,
    } as getProfileResType;
  };

  // data handling phone
  const getPhone = async (userId: string) => {
    const res = await fetch(`${defaultUrl}/platform/clientPhone/${userId}`);
    const data = await res.json();
    return data as phoneResponseType;
  };

  const getCallLogs = async (userId: string) => {
    appDispatch(showloader(true));
    try {
      const res = await fetch(
        `${defaultUrl}/platform/callRecords/?clientId=${userId}`
      );
      const data = await res.json();
      appDispatch(showloader(false));
      if (!data) {
        appDispatch(showloader(false));
        throw new Error("Request Failed");
      }
      appDispatch(showloader(false));
      return data as [CallLog];
    } catch (e) {
      appDispatch(showloader(false));
      throw new Error("Request Failed");
    }
  };

  const signup = async (params: signupParam) => {
    appDispatch(showloader(true));
    const { ...signupData } = params;
    Object.assign(signupData, {
      plan: "free",
      mainPlan: "free",
      ipadd: null,
    });
    const authData = _paramsToString(signupData);
    const payload = await fetch(`${defaultUrl}/platform/signup?${authData}`, {
      method: "POST",
    });
    if (payload && payload.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    const { data } = await payload.json();
    appDispatch(showloader(false));
    return data;
  };

  const logout = async () => {
    // await auth0.webAuth.clearSession({ federated: true });
    // await auth0.credentialsManager.clearCredentials();
    // Alert("In Progress");
  };

  //Verifies oneSignal device player-id and userId with backend
  const verifyPlayerId = async (
    playerId: string | undefined,
    userId: string
  ) => {
    if (!playerId) {
      OneSignal.getDeviceState().then((device) => {
        if (device && !device.hasNotificationPermission) {
          OneSignal.addTrigger("showPrompt", "true");
          return;
        }
        playerId = device?.userId;
      });
    }
    const urlWithParams: any = new URL(
      "https://www.bling-center.com/phone/player"
    );
    urlWithParams.searchParams.append("playerId", playerId);
    urlWithParams.searchParams.append("userId", userId);
    fetch(urlWithParams, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(async (response) => {
        if (response.status == 200) {
          if (playerId) {
            await AsyncStorage.setItem("oneSignalId", playerId);
          }
        }
      })
      .catch((err) => {
        console.log("Store player Id Error: ", err);
      });
  };
  const rejectCall = async (clientId: string, confId: string) => {
    const data = await fetch(`${defaultUrl}/platform/rejectCall`, {
      method: "POST",
      body: JSON.stringify({
        clientId,
        confId,
        callType: "reject_incoming_call",
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    const res = await data.json();
    return res;
  };

  const getCallReceipt = async (phoneNumber: string, clientId: string) => {
    const data = await fetch(
      `${defaultUrl}/crm/phone?phone=${phoneNumber}&clientId=${clientId}`,
      {
        method: "GET",
      }
    );
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    const res = await data.json();
    return res;
  };

  const doHoldCall = async (req: any) => {
    const data = await fetch(`${defaultUrl}/platform/twilio/holdCall?${req}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    if (data && data.status == 200) {
      appDispatch(setCallHold(true));
    }
  };

  const doUnhold = async (req: any) => {
    const data = await fetch(
      `${defaultUrl}/platform/twilio/resumeCall?${req}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    if (data && data.status == 200) {
      appDispatch(setCallHold(false));
    }
  };

  const doSendDigits = async (req: any) => {
    console.log(`${defaultUrl}/platform/twilio/send/digit?${req}`);
    const data = await fetch(
      `${defaultUrl}/platform/twilio/send/digit?${req}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
  };
  const getChannel = async () => {
    const data = await fetch(
      `https://discord.com/api/webhooks/1062335107123380275/z8U_6gL0-eez6rHi5yd1UobGk8ZhY2CYZPGNljZeDgIVbIu2P8UQi09lNaL-e9v9JFLu`,
      {
        method: "GET",
      }
    );
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    const res = await data.json();
    appDispatch(setChannel(res));
  };

  const doPostError = async (req: any) => {
    const data = await fetch(`${defaultUrl}/platform/discord`, {
      method: "POST",
      body: req,
    });
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    const res = await data.json();
  };

  return {
    checkLoginStatus,
    login,
    logout,
    signup,
    getProfile,
    getCallLogs,
    getPhone,
    verifyPlayerId,
    rejectCall,
    getCallReceipt,
    doHoldCall,
    doSendDigits,
    doUnhold,
    getChannel,
    doPostError,
  };
}

export const auth = initializeAuth();
