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
      console.log(
        "this.socket && this.isConnected",
        this.socket,
        this.isConnected
      );

      console.log("about", userId, clientId, phoneNumber);
      if (this.socket && this.isConnected) {
        return resolve();
      }

      this.userId = userId;
      this.clientId = clientId;
      this.phoneNumber = phoneNumber;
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
        this.subscribeToChats(clientId);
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

  private subscribeToChats(clientId: string): void {
    console.log(!this.socket, !this.isConnected, clientId);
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
