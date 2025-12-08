import { getEnvVariable } from "./env";
import Auth0, { type SaveCredentialsParams } from "react-native-auth0";
import { fetch, defaultUrl } from "./fetch";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { appDispatch, State } from "../store/app";
import { showToast } from "../store/toast";
import { OneSignal } from "react-native-onesignal";
import {
  setCallHold,
  setChannel,
  setCountryCode,
  setPlanEndDate,
} from "../store/appUser";
import { setCallHistory, setPhoneNumber } from "../store/callHistory";
import SoundRepo from "../repo/SoundRepo";
import { setConfId } from "../store/voice/call/activeCall";
import { removeCallInvite } from "../store/voice/call/callInvite";
import {
  chatloader,
  setChatList,
  setHeaderData,
  setPersonChatList,
} from "../store/ChatList";
import { navigationRef } from "./navigation";
import { logout as Signout } from "../store/user";
import { showAlert } from "../components/Alert";
import { capitalizeWords } from "./behavior";
import { Platform } from "react-native";
import { loaderService } from "../service/LoaderService";
import { getQuery } from "./query";
import VoipPushNotification from "react-native-voip-push-notification";
import { useSelector } from "react-redux";
import {
  setPersonViberList,
  setViberList,
  setViberListPaginated,
  viberloader,
} from "../store/ViberList";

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
  planEndDate: Date;
};

export type CallLog = {
  operatorName: string;
  toNumber: string;
  callType: string;
  recordUrl: string;
  customerNumber: string;
  customerName: string;
  id: string;
  startTime: string;
  endTime: string;
};
export type ChatList = {
  Image: string;
  number: string;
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
  // const login = async (params: loginParam) => {
  //   loaderService.showLoader();
  //   const _parms = new URLSearchParams({
  //     username: params.username,
  //     password: encodeURIComponent(params.password),
  //   });
  //   const authData = _paramsToString(_parms);
  //   const res = await fetch(`${defaultUrl}/platform/login?${authData}`, {
  //     method: "POST",
  //   });
  //   if (res && res.status == 502) {
  //     await doPostError({
  //       message: `SIGN_IN ERROR 502 Bad Gateway Error / ${params.username}`,
  //     });
  //     throw new Error("502 Bad Gateway Error");
  //   }
  //   const { data } = await res.json();
  //   if (data.status !== "success") {
  //     await doPostError({
  //       message: `SIGN_IN ERROR ${data?.status} / ${params.username}`,
  //     });
  //     loaderService.hideLoader();
  //     throw new Error("Failed to Login");
  //   }
  //   if (Platform.OS === "ios") {
  //     saveIosToken(data?.userId);
  //   }
  //   return data;
  // };
  const login = async (params: loginParam) => {
    loaderService.showLoader();

    try {
      // Prepare form data
      const formData = new URLSearchParams({
        username: params.username,
        password: params.password, // no need to encode yourself; URLSearchParams does it
      });

      // Call API
      const res = await fetch(`${defaultUrl}/platform/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });
      console.log("res login", res, formData);

      if (res.status === 502) {
        await doPostError({
          message: `SIGN_IN ERROR 502 Bad Gateway Error / ${params.username}`,
        });
        throw new Error("502 Bad Gateway Error");
      }

      const { data } = await res.json();

      if (!data || data.status !== "success") {
        await doPostError({
          message: `SIGN_IN ERROR ${data?.status || "UNKNOWN"} / ${params.username
            }`,
        });
        throw new Error("Failed to Login");
      }

      if (Platform.OS === "ios") {
        saveIosToken(data.userId);
      }

      return data;
    } catch (err) {
      throw err; // Let caller handle if needed
    } finally {
      loaderService.hideLoader(); // Always hide loader
    }
  };

  //data handling client
  const getProfile = async (userId: string) => {
    loaderService.showLoader();
    try {
      const user_data = await AsyncStorage.getItem("loggedInUser");
      const _user = JSON.parse(String(user_data));
      let _userId = userId;
      if (!_userId) {
        _userId = _user?.userId;
      }
      await doPostError({ message: `PROFILE CHECK CLIENT_ID ${_userId}` });
      const res = await fetch(
        `${defaultUrl}/client/${_userId}?${getQuery({
          session: _user?.token,
          id: _user?.agentId,
        })}`
      );
      const { data } = await res.json();
      appDispatch(setPlanEndDate(data?.client?.planEndDate));
      loaderService.hideLoader();
      return {
        phone: data.client.phoneNumber,
        playerId: data.client.playerId,
        clientId: data.client.id,
        image: data.image,
        planEndDate: data.client.planEndDate,
        ...data,
      } as getProfileResType;
    } catch (error: any) {
      loaderService.hideLoader();
      await doPostError({
        message: `PROFILE CHECK CLIENT_ID ${JSON.stringify(error)}`,
      });
      appDispatch(Signout());
    }
  };
  const registerIosToken = async (token: string) => {
    loaderService.showLoader();
    try {
      const user_data = await AsyncStorage.getItem("loggedInUser");
      const _user = JSON.parse(String(user_data));
      let _userId = _user?.userId;
      const url = `${defaultUrl}/phone/iosToken?userId=${_userId}&iosToken=${token}`;
      const response = await fetch(url, {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
    } catch (error: any) {
      loaderService.hideLoader();
      console.error("Error:", error.message);
    }
  };

  // data handling phone
  const getPhone = async (userId: string) => {
    const user_data = await AsyncStorage.getItem("loggedInUser");
    const _user = JSON.parse(String(user_data));
    const res = await fetch(
      `${defaultUrl}/platform/clientPhone/${userId}?${getQuery({
        session: _user?.token,
        id: _user?.agentId,
      })}`
    );
    const data = await res.json();
    appDispatch(setPhoneNumber(data?.blingPhoneNumber));
    return data as phoneResponseType;
  };
  // data handling phone
  const getClientPhone = async (userId: string) => {
    const user_data = await AsyncStorage.getItem("loggedInUser");
    const _user = JSON.parse(String(user_data));
    const res = await fetch(
      `${defaultUrl}/platform/clientPhone/${userId}?${getQuery({
        session: _user?.token,
        id: _user?.agentId,
      })}`
    );
    const data = await res.json();
    appDispatch(setPhoneNumber(data));
  };

  const getCallLogs = async (
    userId: string,
    setIsLoading: (value: boolean) => void
  ) => {
    loaderService.showLoader();
    setIsLoading(true);
    try {
      const res = await fetch(
        `${defaultUrl}/platform/callRecords/?clientId=${userId}`
      );
      // https://dashback.bling-test.xyz/platform/callRecords/?clientId=9553
      const data: CallLog[] = await res.json();

      if (!data) {
        loaderService.hideLoader();
        throw new Error("Request Failed");
      }
      if (data && data && data.length > 0) {
        const sortedCallLogs = data.sort((a, b) => {
          return (
            //@ts-ignore
            new Date(b.createdDate).getTime() -
            //@ts-ignore
            new Date(a.createdDate).getTime()
          );
        });
        const top10CallLogs = sortedCallLogs.slice(0, 100);
        appDispatch(setCallHistory(top10CallLogs));
        loaderService.hideLoader();
        setIsLoading(false);
        return top10CallLogs;
      } else {
        setIsLoading(false);
        appDispatch(setCallHistory([]));
      }
    } catch (e) {
      await doPostError({ message: `CALL LOGS ${JSON.stringify(e)}` });
      loaderService.hideLoader();
      throw new Error("Request Failed");
    }
  };

  const signup = async (params: signupParam) => {
    loaderService.showLoader();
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
      await doPostError({ message: `SIGN_UP 502 Bad Gateway Error` });
      throw new Error("502 Bad Gateway Error");
    }

    const { data } = await payload.json();
    if (data && data.status !== "success") {
      await doPostError({ message: `SIGN_UP ${payload?.status}` });
      loaderService.hideLoader();
      throw new Error("Failed to SIGN UP");
    }

    return data;
  };

  const forgotPassword = async (email: string) => {
    loaderService.showLoader();
    const payload = await fetch(
      `${defaultUrl}/platform/forgotpassword?email=${email}`,
      {
        method: "POST",
      }
    );
    if (payload && payload.status == 502) {
      await doPostError({ message: `SIGN_UP 502 Bad Gateway Error` });
      throw new Error("502 Bad Gateway Error");
    }
    appDispatch(
      showToast({ message: "Please check your email", visible: true })
    );

    navigationRef.current?.goBack();
  };

  const getChat = async (
    userId: string,
    setIsLoading?: (value: boolean) => void
  ) => {
    loaderService.showLoader();
    if (setIsLoading) {
      setIsLoading(true);
    }
    const textMessage = "TEXT_MESSAGE";
    try {
      const res = await fetch(
        `${defaultUrl}/social/fb/list/chats?chatType=${textMessage}&clientId=${userId}`
      );
      const data: any = await res.json();
      loaderService.hideLoader();
      if (!data) {
        loaderService.hideLoader();
        throw new Error("Request Failed");
      }
      const keys = Object.keys(data?.data);
      if (data && data && data?.data?.[keys[0]]?.chats.length > 0) {
        appDispatch(setChatList(data?.data?.[keys[0]]?.chats));
      } else {
        appDispatch(setChatList([]));
      }
      loaderService.hideLoader();
      if (setIsLoading) {
        setIsLoading(false);
      }
    } catch (e) {
      await doPostError({ message: `CALL LOGS ${JSON.stringify(e)}` });
      loaderService.hideLoader();
      if (setIsLoading) {
        setIsLoading(true);
      }
    }
  };
  const getChatDetails = async (
    userId: string,
    phoneNumber: string,
    socialId: string,
    page: number
  ) => {
    try {
      appDispatch(chatloader(true));
      const res = await fetch(
        `${defaultUrl}/social/fb/list/chatDetails/text?phonenumber=${phoneNumber}&clientId=${userId}&page=${page}`
      );
      console.log("res chat", res);

      const data: any = await res.json();
      if (!data) {
        throw new Error("Request Failed");
      }
      if (data && data?.data?.data?.content?.length > 0) {
        const sortedContent = data?.data?.data?.content;
        appDispatch(chatloader(false));
        appDispatch(
          setPersonChatList({
            personChatList: sortedContent,
            totalRows: data?.data?.data?.totalPages,
            currentPage: data?.data?.data?.number,
          })
        );
      } else {
        appDispatch(
          setPersonChatList({
            personChatList: [],
            totalRows: 0,
            currentPage: 0,
          })
        );
        appDispatch(chatloader(false));
      }
    } catch (e) {
      appDispatch(chatloader(false));
      await doPostError({ message: `VIBER_LOGS ${JSON.stringify(e)}` });
      throw new Error("Request Failed");
    }
  };
  const getViberChat = async (
    clientId: string,
    setIsLoading?: (value: boolean) => void,
    page: number = 0,
    size: number = 20,
    append: boolean = false
  ) => {
    loaderService.showLoader();
    if (setIsLoading) setIsLoading(true);

    try {
      const res = await fetch(
        `${defaultUrl}/social/fb/list/chats/v2?chatType=VIBER&clientId=${clientId}&page=${page}&size=${size}`
      );
      console.log("viber res", res);

      const data: any = await res.json();
      loaderService.hideLoader();

      if (!data) throw new Error("Request Failed");

      const keys = Object.keys(data?.data);

      const viberList = data?.data?.[keys[0]]?.chats ?? [];
      const pagination = data?.data?.[keys[0]]?.pagination || {
        currentPage: page,
        totalPages: 1,
        totalItems: viberList.length,
        pageSize: size,
        hasNextPage: viberList.length === size
      };
      appDispatch(setViberListPaginated({
        data: viberList,
        pagination,
        append
      }));

      if (setIsLoading) setIsLoading(false);
    } catch (e) {
      await doPostError({
        message: `VIBER_CHAT_LIST_ERROR ${JSON.stringify(e)}`,
      });

      loaderService.hideLoader();
      if (setIsLoading) setIsLoading(false);
    }
  };
  const getViberChatDetails = async (
    clientId: string,
    phoneNumber: string,
    socialId: string,
    page: number
  ) => {
    try {
      appDispatch(viberloader(true));

      const res = await fetch(
        `${defaultUrl}/social/fb/list/chatDetails/v2?type=viber&phonenumber=${phoneNumber}&clientId=${clientId}&socialId=${socialId}&page=${page}`
      );

      console.log("res viber", res);
      const data: any = await res.json();

      if (!data) throw new Error("Request Failed");

      const content = data?.data?.data?.content ?? [];

      if (content.length > 0) {
        appDispatch(
          setPersonViberList({
            personViberList: content,
            totalRows: data?.data?.data?.totalPages,
            currentPage: data?.data?.data?.number,
          })
        );
      } else {
        appDispatch(
          setPersonViberList({
            personViberList: [],
            totalRows: 0,
            currentPage: 0,
          })
        );
      }

      appDispatch(viberloader(false));
    } catch (e) {
      appDispatch(viberloader(false));
      await doPostError({
        message: `VIBER_CHAT_DETAILS_ERROR ${JSON.stringify(e)}`,
      });
      throw new Error("Request Failed");
    }
  };
  const sendViberMessage = async (
    sender: string,
    receiver: string,
    message: string,
    clientId: string,
    socialId: string,
    page: number,
    initialPage?: boolean,
    callback?: (success: boolean) => void
  ) => {
    try {
      const payload = {
        clientId: Number(clientId),
        recipientNumber: receiver,
        message: message,
      };
      // console.log("payload", payload);

      const response = await fetch(`${defaultUrl}/api/viber/sendMessage/v2`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      // console.log("send viber", response);

      const res = await response.json();
      console.log("send res", res);

      if (response.status === 400) {
        if (callback) callback(false);
        showAlert({
          message: capitalizeWords(res?.messageId) || "Something went wrong",
        });
        return;
      }

      /// **************
      ///    SUCCESS
      /// **************

      if (callback) callback(true);

      // Load updated chat messages
      // console.log("loading start", "clientId", clientId, "receiver", receiver, "socialId", socialId, "page", page);
      await getViberChatDetails(clientId, receiver, res?.data?.id, page);
      if (initialPage) {
        setTimeout(() => {
          appDispatch(setHeaderData(res));
          // @ts-ignore
          navigationRef.navigate("ViberDetails");
        }, 300);
      }
      // console.log("end");

    } catch (error: any) {
      console.log("erroree", error);

      if (callback) callback(false);
      showAlert({
        message:
          capitalizeWords(error?.response?.message) || "Something went wronggg",
      });
    }
  };

  const getViberAccount = async (clientId: string) => {
    try {
      const res = await fetch(
        `${defaultUrl}/api/v1/viber-credentials?clientId=${clientId}`
      );
      console.log("res", res);

      return await res.json();
    } catch (e) {
      await doPostError({
        message: `VIBER_ACCOUNT_ERROR ${JSON.stringify(e)}`,
      });
      return null;
    }
  };

  const logout = async (userId?: string) => {
    const _user = await AsyncStorage.getItem("loggedInUser");
    const _userData = JSON.parse(String(_user));

    const urlWithParams: any = new URL(`${defaultUrl}/phone/player`);
    if (Platform.OS == "ios") {
      urlWithParams.searchParams.append("iosToken", null);
    }
    if (!userId) {
      userId = _userData.userId;
    }
    urlWithParams.searchParams.append("userId", userId);
    urlWithParams.searchParams.append("iosBkToken", null);
    urlWithParams.searchParams.append("playerId", null);
    urlWithParams.searchParams.append("phoneDevice", `${Platform.OS} v-1.0.24`);
    fetch(urlWithParams, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(async (response) => {
        if (response.status == 200) {
          await AsyncStorage.removeItem("oneSignalId");
          await AsyncStorage.removeItem("iosBkToken");
          appDispatch(setCountryCode(""));
        }
      })
      .catch(async (err) => {
        await doPostError({ message: `PLAYER_ID ${JSON.stringify(err)}` });
      });
  };
  const saveIosToken = async (userId?: string) => {
    // try {
    //   VoipPushNotification.registerVoipToken();
    //   const tokenPromise = new Promise<string>((resolve, reject) => {
    //     VoipPushNotification.addEventListener("register", async (token) => {
    //       if (token) {
    //         const voipToken = await AsyncStorage.getItem("iosToken");
    //         resolve(token || String(voipToken));
    //       } else {
    //         reject(new Error("Failed to register VoIP token"));
    //       }
    //     });
    //   });
    //   // Fetch and parse logged-in user data
    //   const [voipToken, loggedInUser] = await Promise.all([
    //     tokenPromise,
    //     AsyncStorage.getItem("loggedInUser"),
    //   ]);
    //   const userData = JSON.parse(String(loggedInUser));
    //   // Set the VoIP token in AsyncStorage
    //   await AsyncStorage.setItem("iosToken", voipToken);
    //   // Fetch iOS background token and player ID
    //   const [iosBkToken, playerId] = await Promise.all([
    //     OneSignal.User.pushSubscription.getTokenAsync(),
    //     OneSignal.User.pushSubscription.getIdAsync(),
    //   ]);
    //   if (!userId) {
    //     userId = userData?.userId;
    //   }
    //   // Build URL with query parameters
    //   const urlWithParams = new URL(`${defaultUrl}/phone/player`);
    //   if (Platform.OS === "ios") {
    //     urlWithParams.searchParams.append("iosToken", voipToken);
    //   }
    //   urlWithParams.searchParams.append("userId", userId || "");
    //   urlWithParams.searchParams.append("iosBkToken", String(iosBkToken));
    //   urlWithParams.searchParams.append("playerId", String(playerId));
    //   urlWithParams.searchParams.append("phoneDevice", Platform.OS);
    //   // Send the POST request
    //   const response = await fetch(urlWithParams.toString(), {
    //     method: "POST",
    //     headers: {
    //       "Content-Type": "application/json",
    //     },
    //   });
    //   if (response.status === 200) {
    //     await Promise.all([
    //       AsyncStorage.setItem("oneSignalId", String(playerId)),
    //       AsyncStorage.setItem("iosBkToken", String(iosBkToken)),
    //     ]);
    //   } else {
    //     console.error("Failed to verify Player ID: ", response.status);
    //   }
    // } catch (error) {
    //   console.error("Error in verifyPlayerId:", error);
    //   await doPostError({ message: `PLAYER_ID ${JSON.stringify(error)}` });
    // }
  };

  //Verifies oneSignal device player-id and userId with backend
  const verifyPlayerId = async (userId?: string) => {
    const _user = await AsyncStorage.getItem("loggedInUser");
    const voipToken = await AsyncStorage.getItem("iosToken");
    const _userData = JSON.parse(String(_user));
    // const iosBkToken = await OneSignal.User.pushSubscription.getTokenAsync();
    if (!userId) {
      userId = _userData?.userId;
    }
    const _playerId = await AsyncStorage.getItem("firebaseToken");
    console.log("_playerId", _playerId);

    const urlWithParams: any = new URL(`${defaultUrl}/phone/player`);
    if (Platform.OS == "ios") {
      urlWithParams.searchParams.append("iosToken", voipToken);
    }
    urlWithParams.searchParams.append("userId", userId);
    // urlWithParams.searchParams.append("iosBkToken", String(iosBkToken));
    urlWithParams.searchParams.append("playerId", String(_playerId));
    urlWithParams.searchParams.append("phoneDevice", `${Platform.OS} v-1.0.24`);
    fetch(urlWithParams, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(async (response) => {
        if (response.status == 200) {
          await AsyncStorage.setItem("oneSignalId", String(_playerId));
          // await AsyncStorage.setItem("iosBkToken", String(iosBkToken));
        }
      })
      .catch(async (err) => {
        await doPostError({ message: `PLAYER_ID ${JSON.stringify(err)}` });
      });
  };
  const saveDeviceInformation = async (userId?: string) => {
    const _user = await AsyncStorage.getItem("loggedInUser");
    const voipToken = await AsyncStorage.getItem("iosToken");
    const _userData = JSON.parse(String(_user));
    // const iosBkToken = await OneSignal.User.pushSubscription.getTokenAsync();
    if (!userId) {
      userId = _userData?.userId;
    }
    const _playerId = await AsyncStorage.getItem("firebaseToken");

    const urlWithParams: any = new URL(`${defaultUrl}/phone/player/v2`);
    if (Platform.OS == "ios") {
      urlWithParams.searchParams.append("iosToken", voipToken);
    }
    urlWithParams.searchParams.append("userId", userId);
    urlWithParams.searchParams.append("agentId", _userData?.agentId);
    // urlWithParams.searchParams.append("iosBkToken", String(iosBkToken));
    urlWithParams.searchParams.append("playerId", String(_playerId));
    urlWithParams.searchParams.append("phoneDevice", `${Platform.OS} v-1.0.24`);

    fetch(urlWithParams, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(async (response) => {
        if (response.status == 200) {
          await AsyncStorage.setItem("oneSignalId", String(_playerId));
          // await AsyncStorage.setItem("iosBkToken", String(iosBkToken));
        }
      })
      .catch(async (err) => {
        await doPostError({ message: `PLAYER_ID ${JSON.stringify(err)}` });
      });
  };
  const verifyPlayerIdLogout = async (userId?: string) => {
    const _user = await AsyncStorage.getItem("loggedInUser");
    const _userData = JSON.parse(String(_user));
    // Set default values for the parameters
    const voipToken = "";
    const iosBkToken = "";
    const playerId = null;
    const phoneDevice = "";

    if (!userId) {
      userId = _userData?.userId;
    }

    const urlWithParams: any = new URL(`${defaultUrl}/phone/player`);

    // Append only the userId to the URL, other parameters will be blank
    urlWithParams.searchParams.append("userId", userId);
    urlWithParams.searchParams.append("agentId", _userData.agentId);
    urlWithParams.searchParams.append("iosToken", voipToken); // Empty string for iosToken
    urlWithParams.searchParams.append("iosBkToken", iosBkToken); // Empty string for iosBkToken
    urlWithParams.searchParams.append("playerId", playerId); // Empty string for playerId
    urlWithParams.searchParams.append("phoneDevice", phoneDevice); // Empty string for phoneDevice

    fetch(urlWithParams, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(async (response) => {
        if (response.status == 200) {
          //@ts-ignore
          await AsyncStorage.setItem("oneSignalId", playerId);
          await AsyncStorage.setItem("iosBkToken", iosBkToken);
        }
      })
      .catch(async (err) => {
        await doPostError({ message: `PLAYER_ID ${JSON.stringify(err)}` });
      });
  };

  const rejectCall = async (confId: string, userId?: string) => {
    const urlWithParams: any = new URL(
      `${defaultUrl}/platform/twilio/rejectCall`
    );
    const _user = await AsyncStorage.getItem("loggedInUser");
    const _userData = JSON.parse(String(_user));
    if (!userId) {
      userId = _userData.userId;
    }
    urlWithParams.searchParams.append("clientId", userId);
    urlWithParams.searchParams.append("confId", confId);
    urlWithParams.searchParams.append("callType", "reject_incoming_call");
    urlWithParams.searchParams.append("operatorId", _userData?.agentId);
    const data = await fetch(urlWithParams, {
      method: "POST",
    });
    if (data && data.status == 502) {
      await doPostError({ message: "REJECT_CALL 502 Bad Gateway Error" });
      throw new Error("502 Bad Gateway Error");
    }
    if (data && data.status == 200) {
      SoundRepo.stop();
      setTimeout(() => {
        appDispatch(removeCallInvite(confId));
        appDispatch(setConfId(""));
        appDispatch(setCallHold(false));
      }, 1000);
    }
  };

  const endCall = async (confId: string, Caller: string, userId?: string) => {
    const urlWithParams: any = new URL(`${defaultUrl}/platform/endcall/update`);
    const _user = await AsyncStorage.getItem("loggedInUser");
    const _userData = JSON.parse(String(_user));
    if (!userId) {
      userId = _userData.userId;
    }
    urlWithParams.searchParams.append("clientId", userId);
    urlWithParams.searchParams.append("confId", confId);
    urlWithParams.searchParams.append("Caller", Caller);
    urlWithParams.searchParams.append("operatorId", _userData?.agentId);
    urlWithParams.searchParams.append("operatorName", _userData?.name);

    const data = await fetch(urlWithParams, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (data && data.status == 502) {
      await doPostError({ message: "REJECT_CALL 502 Bad Gateway Error" });
      throw new Error("502 Bad Gateway Error");
    }
  };
  const sendMessage = async (
    Caller: any,
    Called: any,
    Content: string,
    clientId: any,
    userName: any,
    socialId: any,
    page: number,
    initialPage?: boolean,
    callback?: (success: boolean) => void
  ) => {
    try {
      const formdata = new FormData();
      formdata.append("Caller", String(Caller));
      formdata.append("Called", String(Called));
      formdata.append("Content", Content);
      formdata.append("clientId", String(clientId));
      formdata.append("name", userName);
      formdata.append("source", "New Message");
      console.log("send payload", formdata);

      const data = await fetch(`${defaultUrl}/platform/twilio/send/message`, {
        method: "POST",
        body: formdata,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const res = await data.json();
      console.log("send res", data);

      if (data && data.status == 400 && res && res.messageId) {
        if (callback) callback(false);
        showAlert({
          message: capitalizeWords(res?.messageId) || "Something went wrong",
        });
        return;
      }
      if (initialPage && res) {
        if (callback) callback(true);

        console.log("loading start", "clientId", clientId, "Caller", Caller, "socialId", socialId, "page", page);
        getChatDetails(clientId, Caller, socialId, 1);
        setTimeout(() => {
          appDispatch(setHeaderData(res));
          //@ts-ignore
          navigationRef.navigate("ChatDetails");
        }, 500);
      }
      if (res) {
        if (callback) callback(true);
        getChatDetails(clientId, Caller, socialId, page);
      }
    } catch (error: any) {
      showAlert({
        message:
          capitalizeWords(error?.response?.message) || "Something went wrong",
      });
    }
  };
  const sendFile = async (
    Caller: any,
    Called: any,
    file: any,
    clientId: any,
    userName: any,
    socialId: any,
    page: number,
    callback?: (success: boolean) => void
  ) => {
    try {
      const _formdata = new FormData();
      _formdata.append("Caller", String(Caller));
      _formdata.append("Called", String(Called));
      _formdata.append("file", file);
      _formdata.append("clientId", String(clientId));
      _formdata.append("name", "userName");
      const data = await fetch(
        `${defaultUrl}/platform/twilio/send/message/mms`,
        {
          method: "POST",
          body: _formdata,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      const _res = await data.json();
      if (data && data?.status == 200) {
        getChatDetails(clientId, Caller, socialId, page);
        callback?.(true);
      } else {
        callback?.(false);
      }
    } catch (error: any) {
      callback?.(false);
    }
  };
  const getCallReceipt = async (phoneNumber: string, clientId: string) => {
    const data = await fetch(
      `${defaultUrl}/crm/phone?phone=${phoneNumber}&clientId=${clientId}`,
      {
        method: "GET",
      }
    );
    if (data && data.status == 502) {
      await doPostError({ message: "CALL_RECEIPT 502 Bad Gateway Error" });
      throw new Error("502 Bad Gateway Error");
    }
    const res = await data.json();
    if (res && res.status !== "success") {
      await doPostError({ message: `CALL_RECEIPT ${res?.status}` });
      loaderService.hideLoader();
    }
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
      await doPostError({ message: "HOLD_CALL 502 Bad Gateway Error" });
      throw new Error("502 Bad Gateway Error");
    }

    if (data && data.status == 200) {
      appDispatch(setCallHold(true));
    } else {
      await doPostError({ message: "HOLD_CALL ERROR IN HOLD CALL" });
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
      await doPostError({ message: "RESUME_HOLD 502 Bad Gateway Error" });
      throw new Error("502 Bad Gateway Error");
    }
    if (data && data.status == 200) {
      appDispatch(setCallHold(false));
    } else {
      await doPostError({ message: "RESUME_HOLD ERROR IN RESUME HOLD CALL" });
    }
  };

  const doSendDigits = async (req: any) => {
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
      await doPostError({ message: "SEND DIGIT 502 Bad Gateway Error" });
      throw new Error("502 Bad Gateway Error");
    }
    if (data && data.status == 200) {
      loaderService.hideLoader();
    } else {
      await doPostError({
        message: "RESUME_HOLD ERROR IN SEND DIGIT API",
      });
    }
  };
  const doSeenMessage = async (id: any) => {
    const formdata = new FormData();
    formdata.append("socialId", id);
    // formdata.append("seen", "true");
    const data = await fetch(`${defaultUrl}/social/fb/newcount`, {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data",
      },
      body: formdata,
    });

    if (data && data.status == 502) {
      await doPostError({ message: "SEEN MESSAGE 502 Bad Gateway Error" });
      throw new Error("502 Bad Gateway Error");
    }
    if (data && data.status == 200) {
      loaderService.hideLoader();
    } else {
      await doPostError({
        message: "SEEN MESSAGE ERROR",
      });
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
    return res;
  };
  const getCrmContacts = async (clientId: string, search: string) => {
    const params = _paramsToString({ clientId, search });
    const data = await fetch(`${defaultUrl}/crm/searchname?${params}`, {
      method: "GET",
    });
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    const res = await data.json();
    return res?.data?.search;
  };

  const doPostError = async (req: any) => {
    try {
      const ress = await getChannel();
      const formdata = new FormData();
      formdata.append("channel", ress?.url);
      formdata.append("message", req?.message);
      const data = await fetch(`${defaultUrl}/platform/discord`, {
        method: "POST",
        body: formdata,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (data && data.status == 502) {
        throw new Error("502 Bad Gateway Error");
      }
    } catch (error) {
      console.log("error in post error", error);
    }
  };
  const sanitizePhone = (value: string) =>
    String(value || "")
      .trim()
      .replace(/\s+/g, "")
      .replace(/\+/g, "");

  const getCrmPhoneDetails = async (
    clientId: string,
    phone: string,
    dataType: string
  ) => {
    const cleanPhone = sanitizePhone(phone);
    const cleanDataType = String(dataType || "").trim();
    const params = _paramsToString({
      clientId,
      phone: cleanPhone,
      dataType: cleanDataType,
    });

    const data = await fetch(`${defaultUrl}/crm/phone?${params}`, {
      method: "GET",
    });

    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    const res = await data.json();
    return res?.data;
  };

  const getCrmPhoneDetailsProd = async ({
    clientId,
    phone,
    dataType,
    name,
    blingNumber,
  }: {
    clientId: string | number;
    phone: string | number;
    dataType?: string;
    name?: string;
    blingNumber?: string;
  }) => {
    const params = new URLSearchParams({
      clientId: String(clientId),
      phone: sanitizePhone(String(phone)),
      dataType: dataType ? String(dataType).trim() : "",
      name: name ? String(name).trim() : "",
      blingNumber: blingNumber || "13476869515",
    }).toString();

    console.log("params", params);

    const response = await fetch(`${defaultUrl}/crm/phone?${params}`, {
      method: "GET",
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `CRM phone lookup failed (${response.status}): ${errorText.slice(
          0,
          200
        )}`
      );
    }

    const json = await response.json();
    return json?.data ?? json;
  };
  const getRecording = async (clientId: string, confId: string) => {
    const data = await fetch(
      `${defaultUrl}/platform/user/recordurl/${confId}/${clientId}`,
      {
        method: "GET",
      }
    );
    if (data && data.status == 502) {
      throw new Error("502 Bad Gateway Error");
    }
    const res = await data.json();
    return res?.recordUrl;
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
    saveDeviceInformation,
    rejectCall,
    getCallReceipt,
    doHoldCall,
    doSendDigits,
    doUnhold,
    getChannel,
    doPostError,
    getClientPhone,
    getChat,
    getChatDetails,
    sendMessage,
    getViberChat,
    getViberChatDetails,
    sendViberMessage,
    getViberAccount,
    sendFile,
    doSeenMessage,
    getCrmContacts,
    endCall,
    getCrmPhoneDetails,
    getCrmPhoneDetailsProd,
    getRecording,
    registerIosToken,
    forgotPassword,
    saveIosToken,
    verifyPlayerIdLogout,
  };
}

export const auth = initializeAuth();
