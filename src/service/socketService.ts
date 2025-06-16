import { io, type Socket } from "socket.io-client";
import { loaderService } from "./LoaderService";
import {
  chatloader,
  setChatList,
  setPersonChatList,
  upDateChatList,
  updatePersonChatList,
} from "../store/ChatList";
import { appDispatch } from "../store/app";
import { defaultUrl } from "../util/fetch";
import { auth } from "../util/auth";

type MessageCallback = (success: boolean) => void;

interface ChatMessage {
  id: string;
  clientId: string;
  customerNumber: string;
  message: string;
  textType: "SMS" | "MMS";
  status: "incoming" | "outgoing";
  createdDate: string;
  updateddate: string;
  newMessage: boolean;
  count: number;
  messageStatus: string;
}

interface FileData {
  uri: string;
  type: string;
  name: string;
  size: number;
}

class SocketService {
  private socket: Socket | null = null;
  private userId: string | null = null;
  private clientId: string | null = null;
  private phoneNumber: string | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts: number = 5;
  private readonly reconnectDelay: number = 5000;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private serverUrl: string = "https://apitest.blingcall.org";
  // private serverUrl: string =
  //   "https://4521-2405-201-6810-9842-e416-6ace-6db1-1e11.ngrok-free.app/";
  private onConnectCallbacks: (() => void)[] = [];
  // Connect to socket server
  connect(
    userId: string,
    clientId: string,
    phoneNumber: string
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket && this.isConnected) return resolve();
      this.userId = userId;
      this.clientId = clientId;
      this.phoneNumber = phoneNumber;
      console.log(
        "connection payloads",
        this.userId,
        this.clientId,
        this.phoneNumber
      );

      this.socket = io(this.serverUrl, {
        transports: ["websocket", "polling"],
        timeout: 20000,
        forceNew: true,
        // path: "/socket.io/",
      });
      this.socket.on("connect", () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        console.log("✅ Connected to WebSocket", this.socket?.id);
        this.onConnectCallbacks.forEach((cb) => cb());
        this.clientId = clientId;
        console.log("first", this.clientId, clientId);
        this.subscribeToChats(clientId);
        resolve();
      });

      this.socket.on("connect_error", (error) => {
        console.error("❌ Socket connection error", error);
        this.handleConnectionError();
        reject(error);
      });

      this.socket.on("disconnect", (reason) => {
        console.warn("🔌 Disconnected:", reason);
        this.isConnected = false;
        // this.handleConnectionError();
      });

      this.socket.on("error", (error) => {
        console.error("❌ Socket error:", error);
      });
    });
  }
  onConnect(callback: () => void): void {
    if (this.isConnected) callback();
    else this.onConnectCallbacks.push(callback);
  }
  // Subscribe to chat and conversation events
  private subscribeToChats(clientId: string): void {
    console.log(
      "!this.socket?.connected || !clientId",
      !this.socket?.connected || !clientId
    );
    if (!this.socket?.connected || !clientId) return;
    console.log("✅ Subscribing to Socket.IO events for client:", clientId);

    const chatEvent = `topic/chat/${clientId}`;
    const conversationEvent = `topic/conversation/${clientId}`;

    this.socket.on(chatEvent, (message: any) => {
      console.log("📨 Received chat message:", message);
      try {
        appDispatch(upDateChatList(JSON.parse(message)));
      } catch (e) {
        console.error("Failed to parse chat message", e);
      }
    });

    this.socket.on(conversationEvent, (message: any) => {
      try {
        console.log("💬 Received conversation update:", message);
        appDispatch(
          updatePersonChatList({
            personChatList: JSON.parse(message),
          })
        );
        // this.handleConversationUpdate(message);
      } catch (e) {
        console.error("Failed to parse conversation update", e);
      }
    });
  }

  // Send text message (fallback to HTTP if socket not connected)
  sendMessage(
    profileIds: string,
    fromNumber: string,
    message: string,
    clientId: string,
    userName: string,
    chatId: string,
    currentPage: number,
    isNewChat: boolean,
    callback?: MessageCallback
  ): void {
    if (!this.isConnected) {
      console.log("Socket not connected, falling back to HTTP");
      return callback?.(false);
    }

    const endpoint = `${defaultUrl}/application/platform/twilio/send/message`;
    const formData = new FormData();
    formData.append("Caller", profileIds);
    formData.append("Called", fromNumber);
    formData.append("clientId", clientId);
    formData.append("hasMultipleNumbers", "false");
    formData.append("name", userName || "");
    formData.append("ownerId", "");
    formData.append("Content", message);

    fetch(endpoint, {
      method: "POST",
      body: formData,
    })
      .then((response) => {
        if (response.ok) {
          console.log("Message sent successfully");
          callback?.(true);
          setTimeout(() => {
            this.requestChatList();
            if (chatId) {
              this.requestChatMessages(
                chatId,
                profileIds,
                clientId,
                currentPage
              );
            }
          }, 500);
        } else {
          throw new Error("Failed to send message");
        }
      })
      .catch((error) => {
        console.error("Message send failed", error);
        callback?.(false);
      });
  }

  // Send file (MMS)
  sendFile(
    profileIds: string,
    fromNumber: string,
    file: FileData,
    clientId: string,
    userName: string,
    chatId: string,
    currentPage: number,
    callback?: MessageCallback
  ): void {
    if (!this.isConnected) return callback?.(false);

    const endpoint = `${defaultUrl}/application/platform/twilio/send/message/mms/v2`;
    const formData = new FormData();
    formData.append("Caller", profileIds);
    formData.append("Called", fromNumber);
    formData.append("clientId", clientId);
    formData.append("hasMultipleNumbers", "false");
    formData.append("name", userName || "");
    formData.append("ownerId", "");
    formData.append("file", file.uri);
    formData.append("key", `${clientId}/${Date.now()}/${file.name}`);

    fetch(endpoint, {
      method: "POST",
      body: formData,
    })
      .then((response) => {
        if (response.ok) {
          console.log("File sent successfully");
          callback?.(true);
          setTimeout(() => {
            this.requestChatList();
            if (chatId) {
              this.requestChatMessages(
                chatId,
                profileIds,
                clientId,
                currentPage
              );
            }
          }, 1000);
        } else {
          throw new Error("Failed to send file");
        }
      })
      .catch((error) => {
        console.error("File send failed", error);
        callback?.(false);
      });
  }

  // Mark messages as seen
  markMessagesAsSeen(chatId: string): void {
    if (!this.isConnected || !chatId) return;
    const formdata = new FormData();
    formdata.append("socialId", chatId);
    formdata.append("seen", "true");

    fetch(`${defaultUrl}/social/fb/newcount`, {
      method: "POST",
      body: formdata,
    })
      .then((response) => {
        if (response.status === 502) {
          console.error("SEEN MESSAGE 502 Bad Gateway Error");
          throw new Error("502 Bad Gateway Error");
        } else if (response.status === 200) {
          loaderService.hideLoader();
        } else {
          console.error(
            "SEEN MESSAGE ERROR: Unexpected response status",
            response.status
          );
        }
      })
      .catch((error) => {
        console.error("SEEN MESSAGE FETCH ERROR:", error);
      });
  }

  // Handle new message
  private handleNewMessage(message: { chat: any; name: string }): void {
    console.log("🔔 New Message:", message);
    // Local storage logic (React Native equivalent)
    this.requestChatList();
    if (message.chat.chatId) {
      this.requestChatMessages(
        message.chat.chatId,
        message.chat.profileIds,
        message.chat.clientId,
        0
      );
    }
  }
  // Reconnection logic
  private handleConnectionError(): void {
    this.isConnected = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(
        `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`
      );
      this.reconnectTimer = setTimeout(() => {
        if (this.userId && this.clientId && this.phoneNumber) {
          if (this.socket) {
            this.socket.close();
            this.socket = null;
          }
          this.connect(this.userId, this.clientId, this.phoneNumber);
        }
      }, this.reconnectDelay);
    } else {
      console.error("Maximum reconnection attempts reached");
      this.disconnect();
    }
  }

  // Disconnect
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      console.log("🔌 Disconnected from WebSocket");
    }
  }

  // Socket connection status
  // isSocketConnected(): boolean {
  //   // console.log("is Socket Connected", this.isConnected);
  //   return this.isConnected || false;
  // }
  isSocketConnected(): boolean {
    return this.isConnected === true;
  }
  // Connection status summary
  getConnectionStatus(): {
    connected: boolean;
    reconnectAttempts: number;
    clientId: string | null;
  } {
    //@ts-ignore
    // console.log("status", connected, reconnectAttempts, clientId);
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      clientId: this.clientId,
    };
  }

  // Get socket ID
  getSocketId(): string | undefined {
    return this.socket?.id;
  }
}

export default new SocketService();
export type { ChatMessage, FileData };

// import { io, Socket } from "socket.io-client";

// interface MessageData {
//   message: string;
//   username: string;
//   room?: string;
//   timestamp?: number;
// }

// interface RoomData {
//   room: string;
//   username: string;
// }

// class SocketService {
//   private socket: Socket | null = null;
//   private serverUrl: string = "https://apitest.blingcall.org"; // Change to your server IP for device testing

//   connect(): Promise<boolean> {
//     return new Promise((resolve, reject) => {
//       try {
//         this.socket = io(this.serverUrl, {
//           transports: ["websocket", "polling"],
//           timeout: 20000,
//           forceNew: true,
//         });

//         this.socket.on("connect", () => {
//           console.log("Connected to server:", this.socket?.id);
//           resolve(true);
//         });

//         this.socket.on("connect_error", (error) => {
//           console.error("Connection error:", error);
//           reject(error);
//         });

//         this.socket.on("disconnect", (reason) => {
//           console.log("Disconnected:", reason);
//         });

//         this.socket.on("welcome", (message: string) => {
//           console.log("Welcome message:", message);
//         });
//       } catch (error) {
//         console.error("Socket connection error:", error);
//         reject(error);
//       }
//     });
//   }

//   disconnect(): void {
//     if (this.socket) {
//       this.socket.disconnect();
//       this.socket = null;
//     }
//   }

//   // Send message
//   sendMessage(messageData: MessageData): void {
//     if (this.socket) {
//       this.socket.emit("send_message", messageData);
//     }
//   }

//   // Join room
//   joinRoom(roomData: RoomData): void {
//     if (this.socket) {
//       this.socket.emit("join_room", roomData);
//     }
//   }

//   // Leave room
//   leaveRoom(roomData: RoomData): void {
//     if (this.socket) {
//       this.socket.emit("leave_room", roomData);
//     }
//   }

//   // Listen for messages
//   onMessageReceived(callback: (data: MessageData) => void): void {
//     if (this.socket) {
//       this.socket.on("message_broadcast", callback);
//     }
//   }

//   // Listen for room messages
//   onRoomMessage(callback: (data: MessageData) => void): void {
//     if (this.socket) {
//       this.socket.on("room_message", callback);
//     }
//   }

//   // Listen for user joined
//   onUserJoined(
//     callback: (data: { username: string; room: string }) => void
//   ): void {
//     if (this.socket) {
//       this.socket.on("user_joined", callback);
//     }
//   }

//   // Listen for user left
//   onUserLeft(
//     callback: (data: { username: string; room: string }) => void
//   ): void {
//     if (this.socket) {
//       this.socket.on("user_left", callback);
//     }
//   }

//   // Listen for server messages
//   onServerMessage(callback: (data: any) => void): void {
//     if (this.socket) {
//       this.socket.on("server_message", callback);
//     }
//   }

//   // Remove listeners
//   removeAllListeners(): void {
//     if (this.socket) {
//       this.socket.removeAllListeners();
//     }
//   }

//   // Get connection status
//   isConnected(): boolean {
//     return this.isConnected || false;
//   }

//   // Get socket ID
//   getSocketId(): string | undefined {
//     return this.socket?.id;
//   }
// }

// export default new SocketService();
// export type { MessageData, RoomData };
