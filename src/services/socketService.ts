import { io, Socket } from 'socket.io-client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export type MessageRealtimeEvent = {
  conversationId: string;
  messageId: number;
  senderId: number;
  receiverId: number;
  content: string;
  sentAt: string;
  conversationStatus?: 'pending_response' | 'active' | 'closed';
  conversationActivated?: boolean;
};

export type ConversationUpdatedEvent = {
  conversationId: string;
  status: 'pending_response' | 'active' | 'closed';
};

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      auth: { token }
    });

    return this.socket;
  }

  disconnect() {
    if (!this.socket) return;
    this.socket.disconnect();
    this.socket = null;
  }

  onMessageNew(callback: (payload: MessageRealtimeEvent) => void) {
    this.socket?.on('message:new', callback);
    return () => this.socket?.off('message:new', callback);
  }

  onConversationUpdated(callback: (payload: ConversationUpdatedEvent) => void) {
    this.socket?.on('conversation:updated', callback);
    return () => this.socket?.off('conversation:updated', callback);
  }
}

export const socketService = new SocketService();