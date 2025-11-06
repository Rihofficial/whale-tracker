// Socket.io service for real-time communication
import { io } from 'socket.io-client';


const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

/**
 * Initialize socket connection
 */
export const initSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    // Connection event handlers
    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
  }

  return socket;
};

/**
 * Get socket instance
 */
export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

/**
 * Disconnect socket
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

/**
 * Subscribe to specific wallet
 */
export const subscribeToWallet = (address) => {
  const socket = getSocket();
  socket.emit('subscribe-wallet', address);
};

/**
 * Request current stats
 */
export const requestStats = () => {
  const socket = getSocket();
  socket.emit('request-stats');
};

export default {
  initSocket,
  getSocket,
  disconnectSocket,
  subscribeToWallet,
  requestStats,
};