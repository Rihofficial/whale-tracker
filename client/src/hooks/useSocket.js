// Custom hook for Socket.io connection
import { useEffect, useState } from 'react';
import { getSocket, initSocket } from '../services/socket';

/**
 * Custom hook to manage Socket.io connection
 */
export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Initialize socket
    const socketInstance = initSocket();
    setSocket(socketInstance);

    // Connection handlers
    const handleConnect = () => {
      console.log('Socket connected');
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    };

    socketInstance.on('connect', handleConnect);
    socketInstance.on('disconnect', handleDisconnect);

    // Check if already connected
    if (socketInstance.connected) {
      setIsConnected(true);
    }

    // Cleanup
    return () => {
      socketInstance.off('connect', handleConnect);
      socketInstance.off('disconnect', handleDisconnect);
    };
  }, []);

  return { socket, isConnected };
};

export default useSocket;