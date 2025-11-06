// Custom hook for whale monitoring data
import { useState, useEffect, useMemo } from 'react';
import { useSocket } from './useSocket';
import apiService from '../services/api';

/**
 * Custom hook to manage whale data (stats, transactions, alerts)
 */
export const useWhaleData = () => {
  const { socket, isConnected } = useSocket();
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [whaleAlerts, setWhaleAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

    // Memoize filtered transactions to avoid recalculations
  const significantTransactions = useMemo(() => 
    transactions.filter(tx => tx.isSignificant),
    [transactions]
  );

  // Fetch initial data
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        
        // Fetch stats and recent transactions
        const [statsData, transactionsData] = await Promise.all([
          apiService.getStats(),
          apiService.getTransactions({ limit: 50 }),
        ]);

        setStats(statsData.data);
        setTransactions(transactionsData.data);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Listen for real-time updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Stats updates
    const handleStatsUpdate = (data) => {
      console.log('Stats updated:', data);
      setStats(data);
    };

    // New transaction
    const handleNewTransaction = (data) => {
      console.log('New transaction:', data);
      setTransactions((prev) => [data.transaction, ...prev].slice(0, 50)); // Keep latest 50
    };

    // Whale alert!
    const handleWhaleAlert = (data) => {
      console.log('🚨 WHALE ALERT:', data);
      setWhaleAlerts((prev) => [data, ...prev].slice(0, 10)); // Keep latest 10
      
      // Show browser notification if permitted
      if (Notification.permission === 'granted') {
        new Notification('🐋 Whale Alert!', {
          body: `${data.transaction.value} ETH moved (${data.transaction.valueUSD})`,
          icon: '/whale-icon.png',
        });
      }
    };

    // Register event listeners
    socket.on('stats-update', handleStatsUpdate);
    socket.on('new-transaction', handleNewTransaction);
    socket.on('whale-alert', handleWhaleAlert);

    // Cleanup
    return () => {
      socket.off('stats-update', handleStatsUpdate);
      socket.off('new-transaction', handleNewTransaction);
      socket.off('whale-alert', handleWhaleAlert);
    };
  }, [socket, isConnected]);

  // Request notification permission
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return {
    stats,
    transactions,
    significantTransactions, 
    whaleAlerts,
    loading,
    isConnected,
  };
};

export default useWhaleData;