import { useEffect } from "react";
import { Platform, NativeEventEmitter, NativeModules } from "react-native";
import {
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
import { defaultStore, State } from "../store/app";
import { navigationRef } from "../util/navigation";
import { isRejectedWithValue, miniSerializeError } from "@reduxjs/toolkit";
import VoipPushNotification from "react-native-voip-push-notification";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateUUID } from "../util/behavior";
import { useCallInvite } from "../screens/CallInvite/hooks";
import { auth } from "../util/auth";
import { voice } from "../util/voice";
import { connectEvent, sendDigitsActiveCall, setActiveCallInfo, setConfId } from "../store/voice/call/activeCall";
import { showAlert } from "../components/Alert";
import SoundRepo from "../repo/SoundRepo";
import { showToast } from "../store/toast";
import { settlePromise } from "../util/settlePromise";
import { UserStoreData } from "../store/user";
import { getAccessToken } from "../store/voice/accessToken";
import { showloader } from "../store/loader";
import { getCallInfo } from "../store/voice/call";
import { useSelector } from "react-redux";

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

const useVoIP = () => {
      const { handleAccept, handleReject } = useCallInvite();
      const user = defaultStore.getState().user;
      const requestId = useSelector((state: State) => state.appUser.requestId)
      const handleVoipNotification = async (
            payload: any,
            phoneNumber: any
      ) => {
            const uuid = generateUUID();
            // RNCallKeep.displayIncomingCall(
            //       uuid,
            //       payload?.customerNumber,
            //       payload?.customerNumber,
            //       "number",
            //       false
            // );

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

      // Handle Incoming Call from Notification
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

            if (callType === "incoming") {
                  handleIncomingCall(callInvite, meta, phoneNumber);
            } else if (meta && meta?.name === "TEXT_MESSAGE") {
                  handleTextMessage(meta);
            } else if (meta && meta?.type === "queue") {
                  handleQueueCall(callInvite, meta, phoneNumber);
            } else if (notification.body.toLowerCase().includes("missed call")) {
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
                  }, 500);
            } else {
                  showAlert({ message: "Call ended" });
            }
      };

      const handleTextMessage = (meta: NotificationMeta) => {
            const chat = meta.chat;
            //@ts-ignore
            const currentRoute = navigationRef.getCurrentRoute()?.params?.data;

            if (currentRoute?.clientId === chat?.clientId) {
                  auth.getChatDetails(chat.clientId, chat.profileIds, chat.id, 0);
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
            defaultStore.dispatch(setDescreseIncomingCount(1));
            defaultStore.dispatch(setHasAccept(false));
            const callSid = meta.confId as string;
            const callInviteEntities =
                  defaultStore.getState().voice.call.callInvite.entities;
            const callInviteEntity = Object.values(callInviteEntities).find((entity) => {
                  if (typeof entity === "undefined") {
                        return false;
                  }
                  return entity.info.callSid === callSid;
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
      };

      const handlePersonCall = (meta: NotificationMeta) => {
            defaultStore.dispatch(setCallDisConnect(true));
            defaultStore.dispatch(setCallReceipt({ phoneNumber: "", name: "" }));
            SoundRepo.stop();
      };
      useEffect(() => {
            const setupListeners = async () => {
                  try {
                        const userId =
                              user && user.status == "fulfilled" && (user?.userId as string);

                        if (user && user.status == "fulfilled") {
                              OneSignal.Notifications.requestPermission(true);
                              VoipPushNotification.registerVoipToken();
                              auth.verifyPlayerId(userId as string);
                        }

                        OneSignal.Notifications.addEventListener(
                              "foregroundWillDisplay",
                              async (notificationReceivedEvent: NotificationWillDisplayEvent) => {
                                    const notification =
                                          notificationReceivedEvent.getNotification() as NotificationData;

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
                                    await handleCallInvite(
                                          notification.notification as NotificationData,
                                          phoneNumber
                                    );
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
                                                console.log('checking', data);
                                          } else if (name === VoipPushNotification.RNVoipPushRemoteNotificationReceivedEvent) {

                                                const payload = data?.payload;
                                                if (payload?.type === "incoming") {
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
                                                      const getAccessTokenResult = await defaultStore.dispatch(getAccessToken());
                                                      if (getAccessToken.rejected.match(getAccessTokenResult)) {
                                                            return isRejectedWithValue({ reason: "GET_ACCESS_TOKEN_REJECTED" });
                                                      }
                                                      await handleVoipNotification(payload, phoneNumber);
                                                }

                                          }
                                    }

                              });

                              VoipPushNotification.addEventListener("notification", async (notification) => {
                                    console.log('notification0-----', notification)
                              });

                              const eventEmitter = new NativeEventEmitter(
                                    NativeModules.NotificationManager
                              );
                              const eventListener = eventEmitter.addListener(
                                    "onNotificationReceived",
                                    async (notification) => {
                                          const payload = notification?.payload;
                                          if (payload?.type === "incoming") {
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
                                                const getAccessTokenResult = await defaultStore.dispatch(getAccessToken());
                                                if (getAccessToken.rejected.match(getAccessTokenResult)) {
                                                      return isRejectedWithValue({ reason: "GET_ACCESS_TOKEN_REJECTED" });
                                                }
                                                await handleVoipNotification(payload, phoneNumber);
                                          }
                                    }
                              );

                              RNCallKeep.addEventListener("answerCall", async ({ callUUID }) => {
                                    const token = defaultStore.getState().voice.accessToken;

                                    const phoneNumber = defaultStore.getState().appUser.callReceipt.phoneNumber;
                                    if (token.status == 'fulfilled') {
                                          const _user = await AsyncStorage.getItem("loggedInUser");
                                          const _payload = await AsyncStorage.getItem("payload");

                                          const _userData = JSON.parse(String(_user))
                                          const payload = JSON.parse(String(_payload))
                                          console.log('requestId----', {
                                                To: `+${payload.customerNumber}`,
                                                uuId: payload.confId,
                                                ClientId: _userData.userId,
                                                name: _userData.name,
                                                operatorId: _userData?.agentId,
                                                From: `+${phoneNumber}`,
                                                accept: "true",
                                                callNotFromCampaign: "true",
                                                operatorName: _userData?.name
                                          })
                                          const acceptResult = await settlePromise(
                                                voice.connect(token.value, {
                                                      params: {
                                                            To: `+${payload.customerNumber}`,
                                                            uuId: payload.confId,
                                                            ClientId: _userData.userId,
                                                            name: _userData.name,
                                                            operatorId: _userData?.agentId,
                                                            From: `+${phoneNumber}`,
                                                            accept: "true",
                                                            callNotFromCampaign: "true",
                                                            operatorName: _userData?.name
                                                      },
                                                })
                                          );
                                          console.log('acceptResult', acceptResult)
                                          defaultStore.dispatch(setDigits(""));
                                          defaultStore.dispatch(sendDigitsActiveCall({ id: "", digits: "" }));
                                          if (acceptResult.status === "rejected") {
                                                if (acceptResult && acceptResult.status == "rejected") {
                                                      await auth.doPostError({
                                                            message: `REJECT_CALL ${acceptResult?.status}`,
                                                      });
                                                      defaultStore.dispatch(showloader(false));
                                                }
                                                await auth.doPostError({
                                                      message: `ACCEPT_CALL ${acceptResult.reason}`,
                                                });
                                                return isRejectedWithValue({
                                                      reason: "NATIVE_MODULE_REJECTED",
                                                      error: miniSerializeError(acceptResult.reason),
                                                });
                                          }

                                          defaultStore.dispatch(removeCallInvite(requestId));

                                          const call = acceptResult.value;

                                          call.on(TwilioCall.Event.ConnectFailure, (error: any) =>
                                                console.error("ConnectFailure:", error)
                                          );
                                          call.on(TwilioCall.Event.Ringing, () => console.log('ringing'))
                                          call.on(TwilioCall.Event.Reconnecting, (error: any) =>
                                                console.error("Reconnecting:", error)
                                          );
                                          call.on(TwilioCall.Event.Disconnected, (error: any) => {
                                                if (error) {
                                                      console.error("Disconnected:", error);
                                                }
                                          });

                                          Object.values(TwilioCall.Event).forEach((callEvent) => {
                                                call.on(callEvent, () => {
                                                      defaultStore.dispatch(setActiveCallInfo({ id: requestId, info: getCallInfo(call) }));
                                                });
                                          });

                                          call.once(TwilioCall.Event.Connected, () => {
                                                defaultStore.dispatch(connectEvent({ id: requestId, timestamp: Date.now() }));
                                          });

                                          //return callInvite;

                                    }
                                    // await voice.initializePushRegistry();

                                    // VoipPushNotification.onVoipNotificationCompleted(callUUID)
                                    // handleAccept();
                              });

                              RNCallKeep.addEventListener("endCall", ({ callUUID }) => {
                                    VoipPushNotification.onVoipNotificationCompleted(callUUID)
                                    RNCallKeep.endCall(callUUID)
                                    // handleReject(); // Use handleReject from the hook
                              });

                              return () => {
                                    eventListener.remove();
                              };
                        }
                  } catch (error) {
                        console.error("Error setting up listeners", error);
                  }
            };
            setupListeners();
      }, [user]);

      return null;
};

export default useVoIP;
