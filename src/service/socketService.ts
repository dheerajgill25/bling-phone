// import { useRef } from "react";
// import SockJS from "sockjs-client";
// import { Stomp, Client } from "@stomp/stompjs";

// type MessageCallback = (success: boolean) => void;

// interface ChatMessage {
//   id: string;
//   clientId: string;
//   customerNumber: string;
//   message: string;
//   textType: "SMS" | "MMS";
//   status: "incoming" | "outgoing";
//   createdDate: string;
//   updateddate: string;
//   newMessage: boolean;
//   count: number;
//   messageStatus: string;
// }

// interface FileData {
//   uri: string;
//   type: string;
//   name: string;
//   size: number;
// }

// class SocketService {
//   private stompClient: Client | null = null;
//   private userId: string | null = null;
//   private clientId: string | null = null;
//   private phoneNumber: string | null = null;
//   private isConnected = false;
//   private reconnectAttempts = 0;
//   private readonly maxReconnectAttempts: number = 5;
//   private readonly reconnectDelay: number = 5000;

//   // Use the exact WebSocket URL from the document
//   private readonly SERVER_URL =
//     "https://dashback.bling-test.xyz/application/ws";

//   connect(userId: string, clientId: string, phoneNumber: string): void {
//     if (this.stompClient?.connected) return;

//     this.userId = userId;
//     this.clientId = clientId;
//     this.phoneNumber = phoneNumber;
//     console.log("connect info", userId, clientId, phoneNumber);
//     const socket = new SockJS(this.SERVER_URL);

//     const stompClient = Stomp.over(socket);

//     this.stompClient = new Client({
//       webSocketFactory: () => stompClient as any,
//       connectHeaders: {
//         userId,
//         clientId,
//       },
//       reconnectDelay: 2000,
//       heartbeatIncoming: 10000,
//       heartbeatOutgoing: 10000,
//       debug: (msg) => console.log("[STOMP DEBUG]", msg),

//       onConnect: () => {
//         console.log("✅ Connected to WebSocket");
//         this.isConnected = true;
//         this.reconnectAttempts = 0;
//         this.subscribeToChats();
//       },

//       onStompError: (frame) => {
//         console.error("❌ STOMP error:", frame.headers["message"], frame.body);
//       },

//       onWebSocketError: (e) => {
//         console.error("❌ WebSocket error", e);
//       },

//       onDisconnect: () => {
//         console.warn("🔌 Disconnected");
//         this.isConnected = false;
//       },
//     });

//     this.stompClient.activate();
//   }

//   // connect(userId: string, clientId: string, phoneNumber: string): void {
//   //   if (this.stompClient?.connected) return;

//   //   this.userId = userId;
//   //   this.clientId = clientId;
//   //   this.phoneNumber = phoneNumber;

//   //   this.stompClient = new Client({
//   //     brokerURL: "wss://dashback.bling-test.xyz/application/ws-native", // ✅ native WebSocket URL
//   //     connectHeaders: {},
//   //     reconnectDelay: 2000,
//   //     heartbeatIncoming: 10000,
//   //     heartbeatOutgoing: 10000,
//   //     debug: (msg) => console.log("[STOMP DEBUG]", msg), // optional but helpful for debugging

//   //     onConnect: () => {
//   //       console.log("✅ Connected to WebSocket");
//   //       this.isConnected = true;
//   //       this.reconnectAttempts = 0;
//   //       this.subscribeToChats();
//   //     },

//   //     onStompError: (frame) => {
//   //       console.error("❌ STOMP error:", frame.headers["message"], frame.body);
//   //     },

//   //     onWebSocketError: (e) => {
//   //       console.error("❌ WebSocket error", e);
//   //       this.handleConnectionError();
//   //     },

//   //     onDisconnect: () => {
//   //       console.warn("🔌 Disconnected from WebSocket");
//   //       this.isConnected = false;
//   //     },
//   //   });

//   //   this.stompClient.activate();
//   // }

//   private subscribeToChats(): void {
//     if (!this.stompClient?.connected || !this.clientId) return;

//     // Subscribe to chat messages using the exact format from the document
//     this.stompClient.subscribe(
//       `/topic/chat/${this.clientId}`,
//       (message: any) => {
//         try {
//           const chatMsg = JSON.parse(message.body);
//           console.log("📨 Received chat message:", chatMsg);

//           // Format the message as shown in the document
//           const format = {
//             chat: chatMsg,
//             name: chatMsg.dataType,
//           };

//           this.handleNewMessage(format);
//         } catch (e) {
//           console.error("Failed to parse chat message", e);
//         }
//       }
//     );

//     // Subscribe to conversation updates
//     this.stompClient.subscribe(
//       `/topic/conversation/${this.clientId}`,
//       (message: any) => {
//         try {
//           const msg = JSON.parse(message.body);
//           console.log("💬 Received conversation update:", msg);
//           this.handleConversationUpdate(msg);
//         } catch (e) {
//           console.error("Failed to parse conversation update", e);
//         }
//       }
//     );
//   }

//   sendMessage(
//     profileIds: string,
//     fromNumber: string,
//     message: string,
//     clientId: string,
//     userName: string,
//     chatId: string,
//     currentPage: number,
//     isNewChat: boolean,
//     callback?: MessageCallback
//   ): void {
//     if (!this.stompClient?.connected) {
//       console.log("Socket not connected, falling back to HTTP");
//       return callback?.(false);
//     }

//     // Using the exact API endpoint and payload format from the document
//     const endpoint = `https://apitest.blingcall.org/application/platform/twilio/send/message`;

//     // Create FormData with exact fields from the document
//     const formData = new FormData();
//     formData.append("Caller", profileIds);
//     formData.append("Called", fromNumber);
//     formData.append("clientId", clientId);
//     formData.append("hasMultipleNumbers", "false");
//     formData.append("name", userName || "");
//     formData.append("ownerId", "");
//     formData.append("Content", message);

//     // Make a direct HTTP request as shown in the document
//     fetch(endpoint, {
//       method: "POST",
//       body: formData,
//     })
//       .then((response) => {
//         if (response.ok) {
//           console.log("Message sent successfully");
//           callback?.(true);

//           // Request updated chat list after sending
//           setTimeout(() => {
//             this.requestChatList();
//             if (chatId) {
//               this.requestChatMessages(
//                 chatId,
//                 profileIds,
//                 clientId,
//                 currentPage
//               );
//             }
//           }, 500);
//         } else {
//           throw new Error("Failed to send message");
//         }
//       })
//       .catch((error) => {
//         console.error("Message send failed", error);
//         callback?.(false);
//       });
//   }

//   sendFile(
//     profileIds: string,
//     fromNumber: string,
//     file: FileData,
//     clientId: string,
//     userName: string,
//     chatId: string,
//     currentPage: number,
//     callback?: MessageCallback
//   ): void {
//     if (!this.stompClient?.connected) return callback?.(false);

//     // Using the exact MMS API endpoint from the document
//     const endpoint = `https://apitest.blingcall.org/application/platform/twilio/send/message/mms/v2`;

//     // Create FormData with exact fields from the document for MMS
//     const formData = new FormData();
//     formData.append("Caller", profileIds);
//     formData.append("Called", fromNumber);
//     formData.append("clientId", clientId);
//     formData.append("hasMultipleNumbers", "false");
//     formData.append("name", userName || "");
//     formData.append("ownerId", "");
//     formData.append("file", file.uri);
//     formData.append("key", `${clientId}/${Date.now()}/${file.name}`);

//     // Make a direct HTTP request as shown in the document
//     fetch(endpoint, {
//       method: "POST",
//       body: formData,
//     })
//       .then((response) => {
//         if (response.ok) {
//           console.log("File sent successfully");
//           callback?.(true);
//           setTimeout(() => {
//             this.requestChatList();
//             if (chatId) {
//               this.requestChatMessages(
//                 chatId,
//                 profileIds,
//                 clientId,
//                 currentPage
//               );
//             }
//           }, 1000);
//         } else {
//           throw new Error("Failed to send file");
//         }
//       })
//       .catch((error) => {
//         console.error("File send failed", error);
//         callback?.(false);
//       });
//   }

//   markMessagesAsSeen(chatId: string): void {
//     if (!this.stompClient?.connected || !this.clientId) return;

//     // Using the correct endpoint for marking messages as seen
//     fetch(`https://apitest.blingcall.org/application/social/fb/doSeen`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         id: chatId,
//         clientId: this.clientId,
//       }),
//     }).catch((error) => {
//       console.error("Error marking messages as seen:", error);
//     });
//   }

//   requestChatList(): void {
//     if (!this.stompClient?.connected || !this.userId || !this.clientId) return;

//     // Using the correct endpoint for getting chat list
//     fetch(
//       `https://apitest.blingcall.org/application/social/fb/list/chats/v2?chatType=TEXT_MESSAGE&clientId=${this.clientId}`,
//       {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//         },
//       }
//     )
//       .then((response) => response.json())
//       .then((data) => {
//         console.log("Chat list received:", data);
//         // You can dispatch this data to your Redux store here
//         // Example: store.dispatch(setChatList(data))
//       })
//       .catch((error) => {
//         console.error("Error fetching chat list:", error);
//       });
//   }

//   requestChatMessages(
//     chatId: string,
//     profileIds: string,
//     clientId: string,
//     page = 0
//   ): void {
//     if (!this.stompClient?.connected) return;

//     // Using the correct endpoint for getting chat messages
//     const endpoint = `https://apitest.blingcall.org/application/social/fb/list/chatDetails/v2?type=text_message&phonenumber=${profileIds}&clientId=${clientId}&socialId=${chatId}&id=${
//       this.phoneNumber || ""
//     }`;

//     fetch(endpoint, {
//       method: "GET",
//       headers: {
//         "Content-Type": "application/json",
//       },
//     })
//       .then((response) => response.json())
//       .then((data) => {
//         console.log("Chat messages received:", data);
//         // You can dispatch this data to your Redux store here
//         // Example: store.dispatch(setPersonChatList(data))
//       })
//       .catch((error) => {
//         console.error("Error fetching chat messages:", error);
//       });
//   }

//   private handleNewMessage(message: { chat: any; name: string }): void {
//     console.log("🔔 New Message:", message);

//     // Add the message to your local storage as mentioned in the document
//     // window.parent.addMessageToStorage(message); // This is for web, you'll need React Native equivalent

//     this.requestChatList();
//     if (message.chat.chatId) {
//       this.requestChatMessages(
//         message.chat.chatId,
//         message.chat.profileIds,
//         message.chat.clientId,
//         0
//       );
//     }
//   }

//   private handleConversationUpdate(update: any): void {
//     console.log("🧾 Conversation update:", update);
//     this.requestChatList();
//   }

//   private handleConnectionError(): void {
//     this.isConnected = false;

//     if (this.reconnectAttempts < this.maxReconnectAttempts) {
//       this.reconnectAttempts++;
//       console.log(
//         `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`
//       );

//       setTimeout(() => {
//         if (this.userId && this.clientId && this.phoneNumber) {
//           this.connect(this.userId, this.clientId, this.phoneNumber);
//         }
//       }, this.reconnectDelay);
//     } else {
//       console.error("Maximum reconnection attempts reached");
//     }
//   }

//   disconnect(): void {
//     if (this.stompClient) {
//       //@ts-ignore
//       this.stompClient.disconnect();
//       this.stompClient = null;
//       this.isConnected = false;
//       this.userId = null;
//       this.clientId = null;
//       this.phoneNumber = null;
//       console.log("🔌 Disconnected from WebSocket");
//     }
//   }

//   isSocketConnected(): boolean {
//     return this.isConnected && this.stompClient?.connected === true;
//   }

//   getConnectionStatus(): {
//     connected: boolean;
//     reconnectAttempts: number;
//     clientId: string | null;
//   } {
//     return {
//       connected: this.isConnected,
//       reconnectAttempts: this.reconnectAttempts,
//       clientId: this.clientId,
//     };
//   }
// }

// export const socketService = new SocketService();

// import SockJS from "sockjs-client";
// import { Client, Frame, Message, Stomp } from "@stomp/stompjs";
// import { useRef } from "react";

// type MessageCallback = (success: boolean) => void;

// interface ChatMessage {
//   /* … */
// }
// interface FileData {
//   /* … */
// }

// class SocketService {
//   private stompClient: Client | null = null;
//   private userId: string | null = null;
//   private clientId: string | null = null;
//   private phoneNumber: string | null = null;
//   private isConnected = false;
//   private reconnectAttempts = 0;

//   private readonly maxReconnectAttempts = 5;
//   private readonly reconnectDelay = 5000;
//   private readonly SERVER_URL =
//     "https://dashback.bling-test.xyz/application/ws";

//   connect(userId: string, clientId: string, phoneNumber: string): void {
//     // Avoid reconnecting if already active
//     if (this.stompClient?.active) return;

//     this.userId = userId;
//     this.clientId = clientId;
//     this.phoneNumber = phoneNumber;
//     console.log("Connecting socket:", { userId, clientId, phoneNumber });

//     const socket = new SockJS(this.SERVER_URL);
//     const stompClient = new Client({
//       webSocketFactory: () => socket,
//       reconnectDelay: this.reconnectDelay,
//       onConnect: () => {
//         console.log("✅ STOMP connected");

//         // Set connection state
//         this.isConnected = true;
//         this.reconnectAttempts = 0;

//         // Subscribe to a topic
//         stompClient.subscribe("/topic/some-topic", (message: IMessage) => {
//           const body = JSON.parse(message.body);
//           console.log("📩 Received message:", body);
//         });
//       },
//       onStompError: (frame) => {
//         console.error("❌ STOMP error:", frame.headers["message"], frame.body);
//       },
//       onWebSocketError: (error) => {
//         console.error("❌ WebSocket error:", error);
//         this.handleConnectionError();
//       },
//     });

//     // Optional: disable debug logs
//     stompClient.debug = () => {};

//     // Save reference
//     this.stompClient = stompClient;

//     // Connect
//     this.stompClient.activate();
//   }
//   private subscribeToChats(): void {
//     if (!this.stompClient?.active || !this.clientId) return;

//     // chat messages
//     this.stompClient.subscribe(
//       `/topic/chat/${this.clientId}`,
//       (msg: Message) => {
//         try {
//           const chatMsg = JSON.parse(msg.body) as ChatMessage;
//           console.log("📨 Received chat message:", chatMsg);
//           //@ts-ignore
//           this.handleNewMessage({ chat: chatMsg, name: chatMsg.textType });
//         } catch (e) {
//           console.error("Failed to parse chat message", e);
//         }
//       }
//     );

//     // conversation updates
//     this.stompClient.subscribe(
//       `/topic/conversation/${this.clientId}`,
//       (msg: Message) => {
//         try {
//           const update = JSON.parse(msg.body);
//           console.log("💬 Received conversation update:", update);
//           this.handleConversationUpdate(update);
//         } catch (e) {
//           console.error("Failed to parse conversation update", e);
//         }
//       }
//     );
//   }

//   sendMessage(
//     profileIds: string,
//     fromNumber: string,
//     message: string,
//     clientId: string,
//     userName: string,
//     chatId: string,
//     currentPage: number,
//     isNewChat: boolean,
//     callback?: MessageCallback
//   ): void {
//     if (!this.stompClient?.active) {
//       console.log("Socket not connected, falling back to HTTP");
//       return callback?.(false);
//     }

//     const endpoint =
//       "https://apitest.blingcall.org/application/platform/twilio/send/message";
//     const formData = new FormData();
//     formData.append("Caller", profileIds);
//     formData.append("Called", fromNumber);
//     formData.append("clientId", clientId);
//     formData.append("hasMultipleNumbers", "false");
//     formData.append("name", userName || "");
//     formData.append("ownerId", "");
//     formData.append("Content", message);

//     fetch(endpoint, { method: "POST", body: formData })
//       .then((res) => {
//         if (!res.ok) throw new Error("Failed to send message");
//         console.log("Message sent successfully");
//         callback?.(true);

//         setTimeout(() => {
//           this.requestChatList();
//           if (chatId) {
//             this.requestChatMessages(chatId, profileIds, clientId, currentPage);
//           }
//         }, 500);
//       })
//       .catch((err) => {
//         console.error("Message send failed", err);
//         callback?.(false);
//       });
//   }

//   sendFile(
//     profileIds: string,
//     fromNumber: string,
//     file: FileData,
//     clientId: string,
//     userName: string,
//     chatId: string,
//     currentPage: number,
//     callback?: MessageCallback
//   ): void {
//     if (!this.stompClient?.active) return callback?.(false);

//     const endpoint =
//       "https://apitest.blingcall.org/application/platform/twilio/send/message/mms/v2";
//     const formData = new FormData();
//     formData.append("Caller", profileIds);
//     formData.append("Called", fromNumber);
//     formData.append("clientId", clientId);
//     formData.append("hasMultipleNumbers", "false");
//     formData.append("name", userName || "");
//     formData.append("ownerId", "");
//     // formData.append("file", file.uri);
//     // formData.append("key", `${clientId}/${Date.now()}/${file.name}`);

//     fetch(endpoint, { method: "POST", body: formData })
//       .then((res) => {
//         if (!res.ok) throw new Error("Failed to send file");
//         console.log("File sent successfully");
//         callback?.(true);

//         setTimeout(() => {
//           this.requestChatList();
//           if (chatId) {
//             this.requestChatMessages(chatId, profileIds, clientId, currentPage);
//           }
//         }, 1000);
//       })
//       .catch((err) => {
//         console.error("File send failed", err);
//         callback?.(false);
//       });
//   }

//   markMessagesAsSeen(chatId: string): void {
//     if (!this.stompClient?.active || !this.clientId) return;

//     fetch("https://apitest.blingcall.org/application/social/fb/doSeen", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ id: chatId, clientId: this.clientId }),
//     }).catch((e) => console.error("Error marking seen:", e));
//   }

//   requestChatList(): void {
//     if (!this.stompClient?.active || !this.clientId) return;

//     fetch(
//       `https://apitest.blingcall.org/application/social/fb/list/chats/v2?chatType=TEXT_MESSAGE&clientId=${this.clientId}`
//     )
//       .then((res) => res.json())
//       .then((data) => console.log("Chat list:", data))
//       .catch((e) => console.error("Error fetching chat list:", e));
//   }

//   requestChatMessages(
//     chatId: string,
//     profileIds: string,
//     clientId: string,
//     page = 0
//   ): void {
//     if (!this.stompClient?.active) return;

//     const endpoint = `https://apitest.blingcall.org/application/social/fb/list/chatDetails/v2?type=text_message&phonenumber=${profileIds}&clientId=${clientId}&socialId=${chatId}&id=${this.phoneNumber}`;

//     fetch(endpoint)
//       .then((res) => res.json())
//       .then((data) => console.log("Chat messages:", data))
//       .catch((e) => console.error("Error fetching chat msgs:", e));
//   }

//   private handleNewMessage(message: { chat: any; name: string }): void {
//     console.log("🔔 New Message:", message);
//     this.requestChatList();
//     if (message.chat.chatId) {
//       this.requestChatMessages(
//         message.chat.chatId,
//         message.chat.profileIds,
//         message.chat.clientId,
//         0
//       );
//     }
//   }

//   private handleConversationUpdate(update: any): void {
//     console.log("🧾 Conversation update:", update);
//     this.requestChatList();
//   }

//   disconnect(): void {
//     if (this.stompClient?.connected) {
//       this.stompClient.deactivate();
//       console.log("🛑 STOMP disconnected");
//       this.stompClient = null;
//       this.isConnected = false;
//     }
//   }

//   private handleConnectionError() {
//     this.isConnected = false;
//     this.reconnectAttempts++;
//     if (this.reconnectAttempts <= this.maxReconnectAttempts) {
//       console.warn(`🔁 Attempting reconnect #${this.reconnectAttempts}...`);
//       setTimeout(() => {
//         if (this.userId && this.clientId && this.phoneNumber) {
//           this.connect(this.userId, this.clientId, this.phoneNumber);
//         }
//       }, this.reconnectDelay);
//     } else {
//       console.error("❌ Max reconnect attempts reached.");
//     }
//   }

//   getConnectionStatus(): {
//     connected: boolean;
//     reconnectAttempts: number;
//     clientId: string | null;
//   } {
//     return {
//       connected: this.isConnected,
//       reconnectAttempts: this.reconnectAttempts,
//       clientId: this.clientId,
//     };
//   }
// }

// export const socketService = new SocketService();

// import SockJS from "sockjs-client";
// import { Client } from "@stomp/stompjs";

// class SocketService {
//   private client: Client | null = null;

//   connect(onMessage: (message: any) => void) {
//     const socket = new SockJS("https://apitest.blingcall.org/application/ws");

//     this.client = new Client({
//       webSocketFactory: () => socket, // ✅ Use SockJS
//       reconnectDelay: 2000,
//       heartbeatIncoming: 10000, // client expects pings
//       heartbeatOutgoing: 10000, // client sends pings
//       debug: (str) => console.log("[STOMP]", str),
//       onConnect: () => {
//         console.log("✅ Connected to STOMP via SockJS");
//         this.client?.subscribe("/topic/chat", (msg) => {
//           const body = JSON.parse(msg.body);
//           onMessage(body);
//         });
//         //@ts-ignore
//         this.client.publish({
//           destination: "/app/hello",
//           body: "Hello from React Native!",
//         });
//       },
//       onStompError: (frame) => {
//         console.error("❌ STOMP error", frame.headers["message"], frame.body);
//       },
//     });
//     // console.log("Activating STOMP client...");
//     this.client.activate();
//   }

//   disconnect() {
//     this.client?.deactivate();
//   }
// }

// export default new SocketService();

import { io, Socket } from "socket.io-client";
import { Platform } from "react-native";

interface SocialIntegrationDTO {
  from: string;
  to: string;
  clientId: string;
  message: string;
  [key: string]: any; // in case there are more fields
}

class SocketService {
  private socket: Socket | null = null;
  private readonly SERVER_URL = "https://dashback.bling-test.xyz:9092"; // Update this

  connect(clientId: string) {
    if (this.socket && this.socket.connected) return;

    this.socket = io(this.SERVER_URL, {
      reconnection: true,
      reconnectionDelay: 10000,
      reconnectionAttempts: Infinity,
      transports: ["websocket"],
      forceNew: true,
      query: {
        clientId: 602,
      },
    });
    this.socket.on("connect", () => {
      console.log(`✅ Connected to socket server as ${clientId}`);
    });

    this.socket.on("disconnect", () => {
      console.log("❌ Disconnected from socket server");
    });

    this.socket.on("connect_error", (e) => {
      console.log("❌ Connect error:", e?.message, e?.name);
    });

    this.socket.on("receiveMessage", (data: SocialIntegrationDTO) => {
      console.log("📥 New message received:", data);
      // You can forward this to your state/store here
    });
  }

  sendMessage(data: SocialIntegrationDTO, ack?: (response: any) => void) {
    if (this.socket) {
      console.log("📤 Sending message:", data);
      this.socket.emit("sendMessage", data, ack);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

const socketService = new SocketService();
export default socketService;
