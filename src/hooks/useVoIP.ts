import { useEffect, useState } from "react";
import { Platform, NativeEventEmitter, NativeModules, PermissionsAndroid, InteractionManager } from "react-native";
import {
      NotificationClickEvent,
      NotificationWillDisplayEvent,
      OneSignal,
} from "react-native-onesignal";
import RNCallKeep from "react-native-callkeep";
import moment from "moment";
import {
      Voice,
      Call as TwilioCall,
      CallInvite as TwilioCallInvite,
      CallInvite,
} from "@twilio/voice-react-native-sdk";
import {
      setCallDisConnect,
      setCallReceipt,
      setDescreseIncomingCount,
      setDigits,
      setHasAccept,
      setIncomingCount,
      setMultipleCallInvity,
      setMuteCall,
      setRemoveMultipleCallInvity,
      setUUId,
} from "../store/appUser";
import {
      receiveCallFromVOIP,
      receiveCallInvite,
      receiveMultipleCallInvite,
      receiveQueueCallInvite,
      removeCallInvite,
} from "../store/voice/call/callInvite";
import { appDispatch, defaultStore, State } from "../store/app";
import { navigationRef } from "../util/navigation";
import { isRejectedWithValue, miniSerializeError } from "@reduxjs/toolkit";
import VoipPushNotification from "react-native-voip-push-notification";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateUUID } from "../util/behavior";
import { useCallInvite } from "../screens/CallInvite/hooks";
import { auth } from "../util/auth";
import { setConfId } from "../store/voice/call/activeCall";
import { showAlert } from "../components/Alert";
import SoundRepo from "../repo/SoundRepo";
import { showToast } from "../store/toast";
import { settlePromise } from "../util/settlePromise";
import { UserStoreData } from "../store/user";
import { useDispatch, useSelector } from "react-redux";
import { loaderService } from "../service/LoaderService";
import useUUID from "./useUUID";

let timeout: any;

interface NotificationMeta {
      confId?: string;
      customerNumber?: string;
      name?: string;
      timestamp?: string;
      type?: string;
      chat?: any;
}

interface NotificationData {
      body: string;
      additionalData: NotificationMeta;
}
const getUserData = async () => {
      const _user = await AsyncStorage.getItem("loggedInUser");
      return _user ? JSON.parse(_user) : null;
};
const useVoIP = () => {
      const dispatch = useDispatch()
      const { uuid } = useUUID();
      const user = defaultStore.getState().user;
      const isMute = useSelector((state: State) => state.appUser.isMute)
      const handleVoipNotification = async (
            payload: any,
            phoneNumber: any
      ) => {
            const uuid = generateUUID();
            const callInvite = new CallInvite(
                  {
                        uuid: payload?.confId || "",
                        callSid: payload?.confId || "",
                        from: payload?.customerNumber || "",
                        to: phoneNumber,
                  },
                  "pending" as any
            );
            defaultStore.dispatch(receiveCallFromVOIP(callInvite));
            defaultStore.dispatch(setCallReceipt({ phoneNumber: payload?.customerNumber, name: "" }));
            defaultStore.dispatch(setUUId(uuid));

            AsyncStorage.setItem("payload", JSON.stringify(payload));
      };

      const handleCallInvite = async (
            notification: NotificationData,
            phoneNumber: string
      ) => {
            const meta = notification.additionalData;
            const callInvite = new TwilioCallInvite(
                  {
                        uuid: meta?.confId || "",
                        callSid: meta?.confId || "",
                        from: meta?.customerNumber || "",
                        to: phoneNumber,
                  },
                  "pending" as any
            );

            const callType = (notification.body.split(" ")[0] || "").toLowerCase();
            console.log(callType);

            if (callType === "incoming") {
                  handleIncomingCall(callInvite, meta, phoneNumber);
            } else if (meta && meta?.name === "TEXT_MESSAGE") {
                  handleTextMessage(meta);
            } else if (meta && meta?.type === "queue") {
                  handleQueueCall(callInvite, meta, phoneNumber);
            } else if (callType == "missed") {
                  meta.confId = "Conference" + meta?.customerNumber
                  handleMissedCall(meta);
            } else if (meta?.type === "pullback") {
                  handlePullback(meta);
            } else if (callType?.includes("person")) {
                  handlePersonCall(meta);
            }
      };

      const handleIncomingCall = async (
            callInvite: TwilioCallInvite,
            meta: NotificationMeta,
            phoneNumber: string
      ) => {
            OneSignal.Notifications.clearAll()
            defaultStore.dispatch(setConfId(String(meta?.confId)));
            defaultStore.dispatch(setIncomingCount(1));

            const timestamp = moment(meta?.timestamp);
            const duration = moment.duration(moment().diff(timestamp)).asSeconds();

            if (duration < 60) {
                  defaultStore.dispatch(receiveCallInvite(callInvite));
                  defaultStore.dispatch(setMultipleCallInvity({ ...meta, phoneNumber } as any));
                  defaultStore.dispatch(
                        setCallReceipt({ phoneNumber: meta?.customerNumber || "", name: "" })
                  );
                  setTimeout(() => {
                        const { hasAccept, incomingCount } = defaultStore.getState().appUser;
                        if (!hasAccept && incomingCount > 1) {
                              defaultStore.dispatch(receiveMultipleCallInvite(callInvite)); // Handle multiple invites
                              navigationRef.current?.navigate("Multiple Incoming Call");
                        } else {
                              navigationRef.current?.navigate("Incoming Call");
                        }
                  }, 3000);
            } else {
                  // showAlert({ message: "Call ended" });
            }
      };

      const handleTextMessage = (meta: NotificationMeta) => {
            const chat = meta.chat;
            const userId =
                  user && user.status == "fulfilled" ? user?.userId as string : null;
            //@ts-ignore
            const currentRoute = navigationRef.getCurrentRoute()?.params?.data;
            auth.getChat(String(userId));
            if (currentRoute?.clientId === chat?.clientId) {
                  auth.getChatDetails(chat.clientId, chat.profileIds, chat.id, 0);
            } else {
                  setTimeout(() => {
                        navigationRef.current?.navigate("ChatSupport", { data: chat })
                        auth.getChatDetails(chat.clientId, chat.profileIds, chat.id, 0);
                  }, 3000)
            }
      };

      const handleQueueCall = async (
            callInvite: TwilioCallInvite,
            meta: NotificationMeta,
            phoneNumber: string
      ) => {
            defaultStore.dispatch(receiveQueueCallInvite(callInvite));
            defaultStore.dispatch(setConfId(meta?.confId as string));
            defaultStore.dispatch(setIncomingCount(1));
            defaultStore.dispatch(setMultipleCallInvity({ ...meta, phoneNumber } as any));

            const { hasAccept, incomingCount } = defaultStore.getState().appUser;
            setTimeout(() => {
                  if (hasAccept && incomingCount >= 1) {
                        navigationRef.current?.navigate("Multiple Incoming Call");
                  } else {
                        navigationRef.current?.navigate("Incoming Call");
                  }
            }, 500);
      };

      const handleMissedCall = (meta: NotificationMeta) => {
            RNCallKeep.endCall(String(uuid))

            defaultStore.dispatch(setDescreseIncomingCount(1));
            defaultStore.dispatch(setHasAccept(false));
            const callInviteEntities =
                  defaultStore.getState().voice.call.callInvite.entities;

            const callInviteEntity = Object.values(callInviteEntities).find((entity) => {
                  if (typeof entity === "undefined") {
                        return false;
                  }
                  return entity.info.from === meta.customerNumber;
            });

            if (callInviteEntity) {
                  defaultStore.dispatch(removeCallInvite(callInviteEntity.id));
                  defaultStore.dispatch(setRemoveMultipleCallInvity(meta?.customerNumber as string));
                  navigationRef.current?.navigate("App");
            }

            SoundRepo.stop();
      };

      const handlePullback = (meta: NotificationMeta) => {
            const callInviteEntities =
                  defaultStore.getState().voice.call.callInvite.entities;
            const callSid = meta.confId as string;
            const callInviteEntity = Object.values(callInviteEntities).find((entity) => {
                  if (typeof entity === "undefined") {
                        return false;
                  }
                  return entity.info.callSid === callSid;
            });

            if (callInviteEntity) {
                  defaultStore.dispatch(setCallReceipt({ phoneNumber: "", name: "" }));
                  defaultStore.dispatch(removeCallInvite(callInviteEntity.id));
                  SoundRepo.stop();
                  defaultStore.dispatch(
                        showToast({
                              message: "The call has been picked up from Panel",
                              visible: true,
                        })
                  );

            }
            RNCallKeep.endCall(String(uuid))
      };

      const handlePersonCall = (meta: NotificationMeta) => {
            handleMissedCall(meta)
            defaultStore.dispatch(setCallDisConnect(true));
            defaultStore.dispatch(setCallReceipt({ phoneNumber: "", name: "" }));
            SoundRepo.stop();
      };

      const handleAnswerCall = async ({ callUUID }: any) => {
            if (timeout) {
                  clearTimeout(timeout);
            }
            if (navigationRef.current?.isReady()) {
                  timeout = setTimeout(() => {

                        navigationRef?.current?.navigate("VoipIncoming", { type: "accept" });
                  }, 3000);
            } else {
                  console.warn("Navigation reference is not ready");
            }
      };
      const handleMute = async ({ callUUID }: { callUUID: string }) => {
            RNCallKeep.setMutedCall(callUUID, isMute)
            appDispatch(setMuteCall(!isMute))
      }
      const handleOnClick = async (notification: NotificationClickEvent) => {
            const _userData = await getUserData();
            if (!_userData) return;
            const phoneNumberResult = await settlePromise(
                  auth.getPhone(String(_userData?.userId))
            );
            if (phoneNumberResult.status === "rejected") {
                  return isRejectedWithValue({
                        reason: "PROFILE_ERROR",
                        error: miniSerializeError(phoneNumberResult.reason),
                  });
            }

            const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
            if (notification.notification) {
                  await handleCallInvite(
                        notification.notification as NotificationData,
                        phoneNumber
                  );
                  OneSignal.Notifications.clearAll()
            }

      }

      useEffect(() => {
            const setupListeners = async () => {
                  OneSignal.Notifications.clearAll()
                  try {

                        let timeout: any
                        const _userData = await getUserData();
                        if (!_userData) return;
                        const userId =
                              user && user.status == "fulfilled" ? user?.userId as string : _userData?.userId;

                        if (user && user.status == "fulfilled") {
                              OneSignal.Notifications.requestPermission(true);
                              if (Platform.OS == "ios") {
                                    VoipPushNotification.registerVoipToken();

                              }
                              auth.verifyPlayerId(userId as string);
                              if (Platform.OS == "android") {
                                    RNCallKeep.registerPhoneAccount({
                                          android: {
                                                alertTitle: 'Permissions required',
                                                alertDescription: 'This application needs to access your phone accounts',
                                                cancelButton: 'Cancel',
                                                okButton: 'ok',
                                                imageName: 'phone_account_icon',
                                                additionalPermissions: [PermissionsAndroid.PERMISSIONS.POST_NOTIFICATION],
                                                foregroundService: {
                                                      channelId: 'com.bling.cloud',
                                                      channelName: 'Foreground service for my app',
                                                      notificationTitle: 'My app is running on background',
                                                      notificationIcon: 'Path to the resource icon of the notification',
                                                },
                                          },
                                          ios: {
                                                appName: "Bling Phone",
                                                supportsVideo: true,
                                                maximumCallGroups: '1',
                                                maximumCallsPerCallGroup: '1',
                                          }
                                    });
                                    RNCallKeep.registerAndroidEvents();
                                    RNCallKeep.setAvailable(true);
                              }
                              RNCallKeep.setup({
                                    ios: {
                                          appName: 'Bling Phone',
                                          supportsVideo: true,
                                          maximumCallGroups: '1',
                                          maximumCallsPerCallGroup: '1',
                                    },
                                    android: {
                                          alertTitle: 'Permissions required',
                                          alertDescription: 'This application needs to access your phone accounts',
                                          cancelButton: 'Cancel',
                                          okButton: 'ok',
                                          imageName: 'phone_account_icon',
                                          additionalPermissions: [PermissionsAndroid.PERMISSIONS.POST_NOTIFICATION],
                                          foregroundService: {
                                                channelId: 'com.bling.cloud',
                                                channelName: 'Foreground service for my app',
                                                notificationTitle: 'My app is running on background',
                                                notificationIcon: 'Path to the resource icon of the notification',
                                          },
                                    }
                              })
                        }

                        OneSignal.Notifications.addEventListener(
                              "foregroundWillDisplay",
                              async (notificationReceivedEvent: NotificationWillDisplayEvent) => {
                                    const notification =
                                          notificationReceivedEvent.getNotification() as NotificationData;
                                    OneSignal.Notifications.removeNotification(Number(notificationReceivedEvent.getNotification()?.androidNotificationId))
                                    appDispatch(showToast({ message: notification.body, visible: true }))
                                    if (notification?.additionalData?.name === "TEXT_MESSAGE") {
                                          handleTextMessage(notification.additionalData)
                                    }

                                    const phoneNumberResult = await settlePromise(
                                          auth.getPhone(String(userId))
                                    );
                                    if (phoneNumberResult.status === "rejected") {
                                          return isRejectedWithValue({
                                                reason: "PROFILE_ERROR",
                                                error: miniSerializeError(phoneNumberResult.reason),
                                          });
                                    }

                                    const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
                                    if (notification && notification?.additionalData) {
                                          await handleCallInvite(notification, phoneNumber);

                                    }

                              }
                        );

                        OneSignal.Notifications.addEventListener(
                              "click",
                              async (notification) => {
                                    handleOnClick(notification)
                              }
                        );

                        if (Platform.OS === "ios") {
                              VoipPushNotification.registerVoipToken();
                              VoipPushNotification.addEventListener("register", async (token) => {
                                    await AsyncStorage.setItem("iosToken", token);
                                    auth.verifyPlayerId(userId as string);
                              });
                              VoipPushNotification.addEventListener("didLoadWithEvents", async (events) => {
                                    if (!events || !Array.isArray(events) || events.length < 1) {
                                          return;
                                    }
                                    for (let voipPushEvent of events) {
                                          let { name, data }: any = voipPushEvent;
                                          if (name === VoipPushNotification.RNVoipPushRemoteNotificationsRegisteredEvent) {
                                          } else if (name === VoipPushNotification.RNVoipPushRemoteNotificationReceivedEvent) {

                                                const payload = data?.payload;
                                                if (payload?.type === "incoming") {
                                                      await AsyncStorage.setItem("missedCall", "false")
                                                      const user = await AsyncStorage.getItem("loggedInUser");
                                                      const _user: UserStoreData | null = JSON.parse(user || "null");
                                                      const phoneNumberResult = await settlePromise(
                                                            auth.getPhone(String(userId || _user?.userId))
                                                      );
                                                      if (phoneNumberResult.status === "rejected") {
                                                            return isRejectedWithValue({
                                                                  reason: "PROFILE_ERROR",
                                                                  error: miniSerializeError(phoneNumberResult.reason),
                                                            });
                                                      }

                                                      const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
                                                      await handleVoipNotification(payload, phoneNumber);
                                                }

                                          }
                                    }

                              });

                              VoipPushNotification.addEventListener("notification", async (notification: any) => {

                                    const payload = notification?.payload;
                                    if (payload?.type === "incoming") {
                                          await AsyncStorage.setItem("missedCall", "false")
                                          const user = await AsyncStorage.getItem("loggedInUser");
                                          const _user: UserStoreData | null = JSON.parse(user || "null");
                                          const phoneNumberResult = await settlePromise(
                                                auth.getPhone(String(userId || _user?.userId))
                                          );
                                          if (phoneNumberResult.status === "rejected") {
                                                return isRejectedWithValue({
                                                      reason: "PROFILE_ERROR",
                                                      error: miniSerializeError(phoneNumberResult.reason),
                                                });
                                          }

                                          const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
                                          await handleVoipNotification(payload, phoneNumber);
                                    }

                              });

                              const eventEmitter = new NativeEventEmitter(
                                    NativeModules.NotificationManager
                              );
                              const eventListener = eventEmitter.addListener(
                                    "onNotificationReceived",
                                    async (notification) => {
                                          const payload = notification?.payload;
                                          console.log("payload----", payload)
                                          if (payload?.type === "incoming") {
                                                await AsyncStorage.setItem("missedCall", "false")
                                                const phoneNumberResult = await settlePromise(
                                                      auth.getPhone(String(userId))
                                                );
                                                if (phoneNumberResult.status === "rejected") {
                                                      return isRejectedWithValue({
                                                            reason: "PROFILE_ERROR",
                                                            error: miniSerializeError(phoneNumberResult.reason),
                                                      });
                                                }
                                                const phoneNumber = phoneNumberResult.value.blingPhoneNumber;
                                                await handleVoipNotification(payload, phoneNumber);
                                          } else if (notification?.alert?.includes('Missed call')) {
                                                await AsyncStorage.setItem("missedCall", "true")
                                                RNCallKeep.endAllCalls()
                                                if (uuid) {
                                                      RNCallKeep.reportEndCallWithUUID(String(uuid), 6)
                                                }
                                                handleMissedCall({ confId: "Conference" + payload?.customerNumber, customerNumber: payload?.customerNumber })
                                                appDispatch(showToast({ message: notification?.alert, visible: true }))
                                          } else if (notification?.alert?.includes('Person Disconnected')) {
                                                RNCallKeep.endAllCalls()
                                                appDispatch(showToast({ message: "Person Disconnected", visible: true }))
                                          } else if (notification?.custom?.a?.name == "TEXT_MESSAGE") {
                                                handleTextMessage(notification?.custom?.a as any)
                                          }
                                    }
                              );

                              const answerCallListener = RNCallKeep.addEventListener("answerCall", handleAnswerCall);

                              RNCallKeep.addEventListener("endCall", async ({ callUUID }) => {
                                    const _payload = await AsyncStorage.getItem("payload")
                                    const payload = JSON.parse(_payload || "{}")
                                    VoipPushNotification.onVoipNotificationCompleted(callUUID)
                                    // auth.rejectCall(payload?.confId)
                                    RNCallKeep.rejectCall(callUUID)
                                    // setIsCallAccepted(false)   
                              });
                              RNCallKeep.addEventListener("didPerformSetMutedCallAction", handleMute)
                              RNCallKeep.addEventListener('didToggleHoldCallAction', (data) => {
                                    const { hold, callUUID } = data;
                                    console.log("hold-----", hold, callUUID)
                                    if (hold) {
                                          RNCallKeep.setOnHold(callUUID, hold)
                                    } else {
                                          RNCallKeep.setOnHold(callUUID, hold)
                                    }
                              });
                              return () => {
                                    RNCallKeep.removeEventListener('didToggleHoldCallAction');
                                    RNCallKeep.removeEventListener("didChangeAudioRoute")
                                    answerCallListener.remove();
                                    if (timeout) clearTimeout(timeout);
                                    eventListener.remove();
                              };
                        } else {
                              auth.verifyPlayerId(userId as string);

                        }
                  } catch (error) {
                        console.error("Error setting up listeners", error);
                  }
            };
            setupListeners();
            return () => {
                  RNCallKeep.removeEventListener("answerCall")
                  RNCallKeep.removeEventListener("endCall")
                  RNCallKeep.removeEventListener("didChangeAudioRoute")
                  RNCallKeep.removeEventListener("didPerformSetMutedCallAction")
                  RNCallKeep.removeEventListener("didToggleHoldCallAction")
                  RNCallKeep.removeEventListener("didActivateAudioSession")
                  RNCallKeep.removeEventListener('didToggleHoldCallAction');

                  OneSignal.Notifications.removeEventListener("click", async (notification) => {
                        handleOnClick(notification)
                  })
                  OneSignal.Notifications.removeEventListener("foregroundWillDisplay", () => {

                  })
                  OneSignal.Notifications.clearAll()
                  loaderService.hideLoader()
            }
      }, [user, navigationRef.current, OneSignal]);

      return null;
};

export default useVoIP;
