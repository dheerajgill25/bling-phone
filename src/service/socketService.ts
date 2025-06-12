import { io, type Socket } from "socket.io-client";
import { loaderService } from "./LoaderService";
import { setChatList } from "../store/ChatList";
import { appDispatch } from "../store/app";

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
  // Connect to socket server
  connect(
    userId: string,
    clientId: string,
    phoneNumber: string
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.serverUrl, {
          transports: ["websocket", "polling"],
          timeout: 20000,
          forceNew: true,
        });
        this.socket.on("connect", () => {
          console.log("✅ Connected to WebSocket", this.socket?.id);
          this.isConnected = true;
          this.userId = userId;
          this.clientId = clientId;
          this.phoneNumber = phoneNumber;
          this.reconnectAttempts = 0;
          // this.subscribeToChats(clientId);
          resolve();
        });

        this.socket.on("connect_error", (error) => {
          console.error("❌ WebSocket connection error", error);
          this.handleConnectionError();
          reject(error);
        });

        this.socket.on("disconnect", (reason) => {
          console.warn("🔌 Disconnected:", reason);
          this.isConnected = false;
          this.handleConnectionError();
        });

        this.socket.on("error", (error) => {
          console.error("❌ Socket error:", error);
        });
      } catch (error) {
        console.error("Socket connection error:", error);
        reject(error);
      }
    });
  }

  // Subscribe to chat and conversation events
  private subscribeToChats(clientId: string): void {
    if (!this.socket?.connected || !clientId) return;

    this.socket.on(`chat/${clientId}`, (message: any) => {
      try {
        console.log("gggggggg");
        console.log("📨 Received chat message:", message);
        const format = {
          chat: message,
          name: message.dataType,
        };
        this.handleNewMessage(format);
      } catch (e) {
        console.error("Failed to parse chat message", e);
      }
    });

    this.socket.on(`conversation/${clientId}`, (message: any) => {
      try {
        console.log("hhhhh");
        console.log("💬 Received conversation update:", message);
        this.handleConversationUpdate(message);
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

    const endpoint = `https://apitest.blingcall.org/application/platform/twilio/send/message`;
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

    const endpoint = `https://apitest.blingcall.org/application/platform/twilio/send/message/mms/v2`;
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
    if (!this.isConnected || !this.clientId) return;

    fetch(`https://apitest.blingcall.org/application/social/fb/doSeen`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: chatId,
        clientId: this.clientId,
      }),
    }).catch((error) => {
      console.error("Error marking messages as seen:", error);
    });
  }

  // Get chat list
  requestChatList(
    clientId: string,
    setIsLoading?: (value: boolean) => void
  ): void {
    if (!this.isConnected || !this.userId || !this.clientId) return;
    const textMessage = "TEXT_MESSAGE";
    // const url = `https://dashback.bling-test.xyz/application/social/fb/list/chats/v2?chatType=${textMessage}&clientId=602`;
    const url = `https://dashback.bling-test.xyz/application/social/fb/list/chats/v2?chatType=${textMessage}&clientId=${clientId}`;
    loaderService.showLoader();
    if (setIsLoading) {
      setIsLoading(true);
    }
    fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(async (response) => {
        const data = await response.json();
        loaderService.hideLoader();
        if (!data) throw new Error("Request Failed");

        const keys = Object.keys(data?.data || {});
        if (data?.data?.[keys[0]]?.chats?.length > 0) {
          appDispatch(setChatList(data.data[keys[0]].chats));
        } else {
          appDispatch(setChatList([]));
        }
        if (setIsLoading) {
          setIsLoading(false);
        }
      })
      .catch(async (error) => {
        loaderService.hideLoader();
        if (setIsLoading) {
          setIsLoading(true);
        }
        console.error("Error fetching chat list:", error);
      });
  }

  // Get messages for a chat
  requestChatMessages(
    chatId: string,
    profileIds: string,
    clientId: string,
    page = 0
  ): void {
    if (!this.isConnected) return;

    const endpoint = `https://apitest.blingcall.org/application/social/fb/list/chatDetails/v2?type=text_message&phonenumber=${profileIds}&clientId=${clientId}&socialId=${chatId}&id=${
      this.phoneNumber || ""
    }`;
    fetch(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Chat messages received:", data);
        // Redux store dispatch here if needed
      })
      .catch((error) => {
        console.error("Error fetching chat messages:", error);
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

  // Handle conversation update
  private handleConversationUpdate(update: any): void {
    console.log("🧾 Conversation update:", update);
    this.requestChatList();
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
