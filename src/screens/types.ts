import { type CompositeNavigationProp } from "@react-navigation/native";
import {
  type NativeStackScreenProps,
  type NativeStackNavigationProp,
} from "@react-navigation/native-stack";
import {
  type BottomTabScreenProps,
  type BottomTabNavigationProp,
} from "@react-navigation/bottom-tabs";
import React from "react";

export type StackParamList = {
  Call: { callSid?: string };
  App: undefined;
  "Sign In": undefined;
  "Incoming Call": undefined;
  "Multiple Incoming Call": undefined;
  Forgot: undefined;
  Auth: undefined;
  SignIn: undefined;
  SignUp: undefined;
  Drawer: undefined;
  Welcome: {};
  Messages: undefined;
  Filters: undefined;
  ChatSupport: { data: any };
  CallDetails: { data: any };
  ViberSupport: { data?: any };
  ViberDetails: { data: any };
  EditCallInfo: { data: any };
  Settings: undefined;
  Calendly: { req?: any };
  Download: { req?: any };
  UploadFile: { req?: any };
  AddContact: { req?: any };
  SelectColumnsScreen: { req?: any };
  VoipIncoming: { type?: string; uuid?: string };
  ProfileContainer: undefined;
  AddNewContact: { req?: any };
  AddCallInformation: { req?: any };
  TransferCallContainer: undefined;
  TicketList: undefined;
  CreateTicket: undefined;
  EditTicket: { id: string | number };
};
export type DrawerParamList = {
  "Incoming Call": undefined;
  Call: { callSid?: string };
  App: undefined;
  "Call History": undefined;
  Messages: undefined;
  Customers: undefined;
  ChatSupport: { data: any };
  ChatDetails: { data: any };
  ViberSupport: { data?: any };
  ViberDetails: { data: any };
  Contacts: undefined;
  AddNewContact: undefined;
  AddCallInformation: undefined;
  TicketList: undefined;
};

export type StackScreenProps<T extends keyof StackParamList> =
  NativeStackScreenProps<StackParamList, T>;

export type TabParamList = {
  Home: undefined;
  Dialer: undefined;
  About: undefined;
};

export type TabNavScreenProps<T extends keyof TabParamList> =
  BottomTabScreenProps<TabParamList, T>;

export type StackNavigationProp<T extends keyof StackParamList> =
  CompositeNavigationProp<
    NativeStackNavigationProp<StackParamList, T>,
    BottomTabNavigationProp<TabParamList>
  >;
