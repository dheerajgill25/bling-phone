import { getEnvVariable } from './env';
import Auth0, { type SaveCredentialsParams } from 'react-native-auth0';
import { fetch, defaultUrl } from './fetch';
import AsyncStorage from '@react-native-async-storage/async-storage';

type loginParam = {
  username: string;
  password: string;
};

type signupParam = {
  email: string;
  password: string;
  referredBy?: string;
  fullname: string;
  phoneNumber: string;
};

export function initializeAuth() {
  const domain = getEnvVariable('DOMAIN_NAME');
  const clientId = getEnvVariable('CLIENT_ID');

  const auth0 = new Auth0({
    domain,
    clientId,
  });

  const storeSession = async (value) => {
    try {
      await AsyncStorage.setItem('my-key', value);
    } catch (e) {
      // saving error
    }
  };

  const getSession = () => {};

  const checkLoginStatus = async () => {
    const { accessToken } = await auth0.credentialsManager.getCredentials();
    const { email } = await auth0.auth.userInfo({ token: accessToken });
    return {
      accessToken,
      email,
    };
  };

  // const signup = async (params: signupParam) => {
  //   const {} = await fetch('platform/login', params);
  // }

  const _paramsToString = (params: any) => {
    if (!params || typeof params !== 'object') {
      return '';
    }
    return Object.keys(params)
      .map((param) => `${param}=${params[param]}`)
      .join('&');
  };
  const login = async (params: loginParam) => {
    const authData = _paramsToString(params);
    console.log('loginData', authData);
    const payload = await fetch(`${defaultUrl}/platform/login?${authData}`, {
      method: 'POST',
    });
    console.log('login-payload', payload);
    const { data } = await payload.json();
    return data;
  };

  const signup = async (params: signupParam) => {
    const { ...signupData } = params;
    Object.assign(signupData, {
      plan: 'free',
      mainPlan: 'free',
      ipadd: null,
    });
    const authData = _paramsToString(signupData);
    console.log('signupData', authData);
    const payload = await fetch(`${defaultUrl}/platform/signup?${authData}`, {
      method: 'POST',
    });
    console.log('payload from response', payload);
    const { data } = await payload.json();
    console.log('return data from auth', data);
    return data;
  };

  const logout = async () => {
    // await auth0.webAuth.clearSession({ federated: true });
    // await auth0.credentialsManager.clearCredentials();
    // Alert("In Progress");
  };

  return {
    checkLoginStatus,
    login,
    logout,
    signup,
  };
}

export const auth = initializeAuth();
