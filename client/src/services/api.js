// API service for making HTTP requests to our backend
import axios from 'axios';


// Base URL - change this when deploying
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// API functions
export const apiService = {
  /**
   * Get all monitored wallets
   */
  getWallets: async () => {
    try {
      const response = await api.get('/wallets');
      return response.data;
    } catch (error) {
      console.error('Error fetching wallets:', error);
      throw error;
    }
  },

  /**
   * Get specific wallet details
   */
  getWallet: async (address) => {
    try {
      const response = await api.get(`/wallets/${address}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching wallet:', error);
      throw error;
    }
  },

  /**
   * Add new wallet to monitor
   */
  addWallet: async (address, label) => {
    try {
      const response = await api.post('/wallets', { address, label });
      return response.data;
    } catch (error) {
      console.error('Error adding wallet:', error);
      throw error;
    }
  },

  /**
   * Stop monitoring a wallet
   */
  deleteWallet: async (address) => {
    try {
      const response = await api.delete(`/wallets/${address}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting wallet:', error);
      throw error;
    }
  },

  /**
   * Get recent transactions
   */
  getTransactions: async (params = {}) => {
    try {
      const response = await api.get('/transactions', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  },

  /**
   * Get transaction statistics
   */
  getTransactionStats: async () => {
    try {
      const response = await api.get('/transactions/stats/summary');
      return response.data;
    } catch (error) {
      console.error('Error fetching transaction stats:', error);
      throw error;
    }
  },

  /**
   * Get monitoring statistics
   */
  getStats: async () => {
    try {
      const response = await api.get('/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  },
};

export default apiService;