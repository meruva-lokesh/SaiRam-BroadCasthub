import io from 'socket.io-client';
import { SOCKET_URL } from '../config';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect(token) {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        auth: {
          token
        },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });

      this.socket.on('connect', () => {
        console.log('Socket connected:', this.socket.id);
      });

      this.socket.on('disconnect', () => {
        console.log('Socket disconnected');
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });
    }

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinUserRoom(userId) {
    if (this.socket) {
      this.socket.emit('join-user-room', userId);
    }
  }

  joinGroupRoom(groupId) {
    if (this.socket) {
      this.socket.emit('join-group', groupId);
    }
  }

  leaveGroupRoom(groupId) {
    if (this.socket) {
      this.socket.emit('leave-group', groupId);
    }
  }

  onMessageReceived(callback) {
    if (this.socket) {
      this.socket.on('message-received', callback);
    }
  }

  onNotification(callback) {
    if (this.socket) {
      this.socket.on('notification', callback);
    }
  }

  onMessageSent(callback) {
    if (this.socket) {
      this.socket.on('message-sent', callback);
    }
  }

  offMessageReceived() {
    if (this.socket) {
      this.socket.off('message-received');
    }
  }

  offNotification() {
    if (this.socket) {
      this.socket.off('notification');
    }
  }

  offMessageSent() {
    if (this.socket) {
      this.socket.off('message-sent');
    }
  }

  emitEvent(event, data) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }
}

export default new SocketService();
