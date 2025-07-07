// import { io, type Socket } from "socket.io-client";
// import { upDateChatList, updatePersonChatList } from "../store/ChatList";
// import { appDispatch } from "../store/app";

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
//   private socket: Socket | null = null;
//   private userId: string | null = null;
//   private clientId: string | null = null;
//   private phoneNumber: string | null = null;
//   private isConnected = false;
//   private reconnectAttempts = 0;
//   private readonly maxReconnectAttempts: number = 5;
//   private readonly reconnectDelay: number = 5000;
//   private reconnectTimer: NodeJS.Timeout | null = null;
//   // private serverUrl: string = "https://apitest.blingcall.org";
//   private serverUrl: string = "http://3.142.135.140:8000";
//   private onConnectCallbacks: (() => void)[] = [];
//   // Connect to socket server
//   connect(
//     userId: string,
//     clientId: string,
//     phoneNumber: string
//   ): Promise<void> {
//     return new Promise((resolve, reject) => {
//       if (this.socket && this.isConnected) return resolve();
//       this.userId = userId;
//       this.clientId = clientId;
//       this.phoneNumber = phoneNumber;
//       this.socket = io(this.serverUrl, {
//         transports: ["websocket", "polling"],
//         timeout: 20000,
//         forceNew: true,
//         // path: "/socket.io/",
//       });
//       this.socket.on("connect", () => {
//         this.isConnected = true;
//         this.reconnectAttempts = 0;
//         console.log("✅ Connected to WebSocket", this.socket?.id);
//         this.onConnectCallbacks.forEach((cb) => cb());
//         this.clientId = clientId;
//         this.subscribeToChats(clientId);
//         resolve();
//       });

//       this.socket.on("connect_error", (error) => {
//         console.error("❌ Socket connection error", error);
//         this.handleConnectionError();
//         reject(error);
//       });

//       this.socket.on("disconnect", (reason) => {
//         console.warn("🔌 Disconnected:", reason);
//         this.isConnected = false;
//         // this.handleConnectionError();
//       });

//       this.socket.on("error", (error) => {
//         console.error("❌ Socket error:", error);
//       });
//     });
//   }
//   onConnect(callback: () => void): void {
//     if (this.isConnected) callback();
//     else this.onConnectCallbacks.push(callback);
//   }
//   // Subscribe to chat and conversation events
//   private subscribeToChats(clientId: string): void {
//     console.log("is subscribing", this.socket?.connected || !clientId);
//     if (!this.socket?.connected || !clientId) return;
//     console.log("✅ Subscribing to Socket.IO events for client:", clientId);

//     const chatEvent = `topic/chat/${clientId}`;
//     const conversationEvent = `topic/conversation/${clientId}`;
//     this.socket.on(chatEvent, (message: any) => {
//       console.log("message", message);
//       try {
//         const parsedMessage = JSON.parse(message);
//         appDispatch(upDateChatList(parsedMessage));
//       } catch (e) {
//         console.error("Failed to parse chat message", e);
//       }
//     });

//     this.socket.on(conversationEvent, (message: any) => {
//       console.log("conversation message", message);
//       try {
//         const parsedMessage = JSON.parse(message);
//         appDispatch(
//           updatePersonChatList({
//             personChatList: parsedMessage,
//           })
//         );
//       } catch (e) {
//         console.error("Failed to parse conversation update", e);
//       }
//     });
//   }

//   // Mark messages as seen
//   // markMessagesAsSeen(chatId: number | string): void {
//   //   const currentRouteName = navigationRef.current?.getCurrentRoute()?.name;
//   //   if (currentRouteName == "ChatDetails" && chatId) {
//   //     auth.doSeenMessage(chatId);
//   //   }
//   // }
//   // Reconnection logic
//   private handleConnectionError(): void {
//     this.isConnected = false;
//     if (this.reconnectTimer) {
//       clearTimeout(this.reconnectTimer);
//       this.reconnectTimer = null;
//     }
//     if (this.reconnectAttempts < this.maxReconnectAttempts) {
//       this.reconnectAttempts++;
//       console.log(
//         `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`
//       );
//       this.reconnectTimer = setTimeout(() => {
//         if (this.userId && this.clientId && this.phoneNumber) {
//           if (this.socket) {
//             this.socket.close();
//             this.socket = null;
//           }
//           this.connect(this.userId, this.clientId, this.phoneNumber);
//         }
//       }, this.reconnectDelay);
//     } else {
//       console.error("Maximum reconnection attempts reached");
//       this.disconnect();
//     }
//   }

//   // Disconnect
//   disconnect(): void {
//     if (this.socket) {
//       this.socket.disconnect();
//       this.socket = null;
//       console.log("🔌 Disconnected from WebSocket");
//     }
//   }

//   isSocketConnected(): boolean {
//     return this.isConnected === true;
//   }
//   // Connection status summary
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

//   // Get socket ID
//   getSocketId(): string | undefined {
//     return this.socket?.id;
//   }
// }

// export default new SocketService();
// export type { ChatMessage, FileData };

// // import { io, Socket } from "socket.io-client";

// // interface MessageData {
// //   message: string;
// //   username: string;
// //   room?: string;
// //   timestamp?: number;
// // }

// // interface RoomData {
// //   room: string;
// //   username: string;
// // }

// // class SocketService {
// //   private socket: Socket | null = null;
// //   private serverUrl: string = "https://apitest.blingcall.org"; // Change to your server IP for device testing

// //   connect(): Promise<boolean> {
// //     return new Promise((resolve, reject) => {
// //       try {
// //         this.socket = io(this.serverUrl, {
// //           transports: ["websocket", "polling"],
// //           timeout: 20000,
// //           forceNew: true,
// //         });

// //         this.socket.on("connect", () => {
// //           console.log("Connected to server:", this.socket?.id);
// //           resolve(true);
// //         });

// //         this.socket.on("connect_error", (error) => {
// //           console.error("Connection error:", error);
// //           reject(error);
// //         });

// //         this.socket.on("disconnect", (reason) => {
// //           console.log("Disconnected:", reason);
// //         });

// //         this.socket.on("welcome", (message: string) => {
// //           console.log("Welcome message:", message);
// //         });
// //       } catch (error) {
// //         console.error("Socket connection error:", error);
// //         reject(error);
// //       }
// //     });
// //   }

// //   disconnect(): void {
// //     if (this.socket) {
// //       this.socket.disconnect();
// //       this.socket = null;
// //     }
// //   }

// //   // Send message
// //   sendMessage(messageData: MessageData): void {
// //     if (this.socket) {
// //       this.socket.emit("send_message", messageData);
// //     }
// //   }

// //   // Join room
// //   joinRoom(roomData: RoomData): void {
// //     if (this.socket) {
// //       this.socket.emit("join_room", roomData);
// //     }
// //   }

// //   // Leave room
// //   leaveRoom(roomData: RoomData): void {
// //     if (this.socket) {
// //       this.socket.emit("leave_room", roomData);
// //     }
// //   }

// //   // Listen for messages
// //   onMessageReceived(callback: (data: MessageData) => void): void {
// //     if (this.socket) {
// //       this.socket.on("message_broadcast", callback);
// //     }
// //   }

// //   // Listen for room messages
// //   onRoomMessage(callback: (data: MessageData) => void): void {
// //     if (this.socket) {
// //       this.socket.on("room_message", callback);
// //     }
// //   }

// //   // Listen for user joined
// //   onUserJoined(
// //     callback: (data: { username: string; room: string }) => void
// //   ): void {
// //     if (this.socket) {
// //       this.socket.on("user_joined", callback);
// //     }
// //   }

// //   // Listen for user left
// //   onUserLeft(
// //     callback: (data: { username: string; room: string }) => void
// //   ): void {
// //     if (this.socket) {
// //       this.socket.on("user_left", callback);
// //     }
// //   }

// //   // Listen for server messages
// //   onServerMessage(callback: (data: any) => void): void {
// //     if (this.socket) {
// //       this.socket.on("server_message", callback);
// //     }
// //   }

// //   // Remove listeners
// //   removeAllListeners(): void {
// //     if (this.socket) {
// //       this.socket.removeAllListeners();
// //     }
// //   }

// //   // Get connection status
// //   isConnected(): boolean {
// //     return this.isConnected || false;
// //   }

// //   // Get socket ID
// //   getSocketId(): string | undefined {
// //     return this.socket?.id;
// //   }
// // }

// // export default new SocketService();
// // export type { MessageData, RoomData };
import io from "socket.io-client";
import { upDateChatList, updatePersonChatList } from "../store/ChatList";
import { appDispatch } from "../store/app";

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
  private socket: SocketIOClient.Socket | null = null;
  private userId: string | null = null;
  private clientId: string | null = null;
  private phoneNumber: string | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private readonly reconnectDelay = 5000;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private serverUrl = "https://apitest.blingcall.org";
  private onConnectCallbacks: (() => void)[] = [];

  connect(
    userId: string,
    clientId: string,
    phoneNumber: string
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket && this.isConnected) {
        return resolve();
      }

      this.userId = userId;
      this.clientId = clientId;
      this.phoneNumber = phoneNumber;
      // console.log(
      //   "this.userId = usthis.clientId =this.phoneNumber",
      //   this.userId,
      //   this.clientId,
      //   this.phoneNumber
      // );
      this.socket = io(this.serverUrl, {
        transports: ["websocket", "polling"],
        timeout: 10000,
        forceNew: true,
      });

      this.socket.on("connect", () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        console.log("✅ Connected to WebSocket", this.socket?.id);
        this.onConnectCallbacks.forEach((cb) => cb());
        this.subscribeToChats(userId);
        resolve();
      });

      this.socket.on("connect_error", (err: any) => {
        console.error("❌ Connection error", err);
        this.handleConnectionError();
        reject(err);
      });

      this.socket.on("disconnect", (reason: any) => {
        console.warn("🔌 Disconnected:", reason);
        this.isConnected = false;
        this.handleConnectionError();
      });

      this.socket.on("error", (err: any) => {
        console.error("❌ Socket error:", err);
      });
    });
  }

  onConnect(callback: () => void): void {
    if (this.isConnected) {
      callback();
    } else {
      this.onConnectCallbacks.push(callback);
    }
  }

  private subscribeToChats(clientId: string): void {
    if (!this.socket || !this.isConnected || !clientId) return;
    console.log("✅ Subscribing to events for client:", clientId);

    const chatEvent = `topic/chat/${clientId}`;
    const conversationEvent = `topic/conversation/${clientId}`;
    // this.socket.emit("subscribe", { clientId: clientId });
    this.socket.on(chatEvent, (message: any) => {
      console.log("message", message);
      try {
        const parsedMessage = JSON.parse(message);
        appDispatch(upDateChatList(parsedMessage));
      } catch (e) {
        console.error("Failed to parse chat message", e);
      }
    });

    this.socket.on(conversationEvent, (message: any) => {
      console.log("conversation", message);
      try {
        const parsedMessage = JSON.parse(message);
        appDispatch(updatePersonChatList({ personChatList: parsedMessage }));
      } catch (e) {
        console.error("Failed to parse conversation update", e);
      }
    });
  }

  private handleConnectionError(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(
        `Reconnecting attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`
      );

      this.reconnectTimer = setTimeout(() => {
        if (this.userId && this.clientId && this.phoneNumber) {
          if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
          }
          this.connect(this.userId, this.clientId, this.phoneNumber).catch(
            () => {}
          );
        }
      }, this.reconnectDelay);
    } else {
      console.error("❌ Max reconnection attempts reached");
      this.disconnect();
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      console.log("🔌 Disconnected from WebSocket");
    }
  }

  isSocketConnected(): boolean {
    return this.isConnected;
  }

  getConnectionStatus(): {
    connected: boolean;
    reconnectAttempts: number;
    clientId: string | null;
  } {
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      clientId: this.clientId,
    };
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }
}

export default new SocketService();
export type { ChatMessage, FileData };
