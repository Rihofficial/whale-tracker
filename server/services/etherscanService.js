// This service talks to Etherscan API to get blockchain data
const axios = require('axios');

class EtherscanService {
  constructor() {
    this.apiKey = process.env.ETHERSCAN_API_KEY;
    this.baseUrl = 'https://api.etherscan.io/api';
  }

  /**
   * Get ETH balance for a wallet address
   * @param {string} address - Ethereum wallet address
   * @returns {Promise<number>} - Balance in ETH
   */
  async getBalance(address) {
    if (!address) {
      throw new Error('Address is required to fetch balance');
    }

    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          module: 'account',
          action: 'balance',
          address: address,
          tag: 'latest',
          apikey: this.apiKey
        }
      });

      // Validate response
      if (!response || !response.data) {
        throw new Error('Invalid response from Etherscan');
      }
      // Etherscan returns status '1' on success and result contains the balance in Wei
      if (response.data.status !== '1' && response.data.result === undefined) {
        const msg = response.data.message || 'Unknown error from Etherscan';
        throw new Error(`Etherscan error: ${msg}`);
      }

      // Etherscan returns balance in Wei (smallest ETH unit) as a string
      // 1 ETH = 1000000000000000000 Wei (18 zeros)
      const balanceInWeiStr = String(response.data.result || '0');

      // Try to safely convert using BigInt to avoid precision loss for large balances
      try {
        const WEI_IN_ETH = BigInt('1000000000000000000');
        const wei = BigInt(balanceInWeiStr);
        const integerPart = wei / WEI_IN_ETH;
        const remainder = wei % WEI_IN_ETH;
        let ethStr;
        if (remainder === BigInt(0)) {
          ethStr = integerPart.toString();
        } else {
          // create a decimal string with up to 18 decimals, trim trailing zeros
          const remainderStr = remainder.toString().padStart(18, '0').replace(/0+$/, '');
          ethStr = remainderStr ? `${integerPart.toString()}.${remainderStr}` : integerPart.toString();
        }
        const balanceInEth = parseFloat(ethStr);
        return balanceInEth;
      } catch (bigIntErr) {
        // Fallback to safe numeric conversion if BigInt isn't available or parsing fails
        const numeric = Number(balanceInWeiStr);
        if (Number.isFinite(numeric)) {
          return numeric / 1e18;
        }
        // As a last resort return 0
        return 0;
      }
    } catch (error) {
      console.error('Error fetching balance:', error && error.message ? error.message : error);
      throw error;
    }
  }

  /**
   * Get recent transactions for a wallet
   * @param {string} address - Ethereum wallet address
   * @param {number} page - Page number for pagination
   * @returns {Promise<Array>} - Array of transactions
   */
  async getTransactions(address, page = 1) {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          module: 'account',
          action: 'txlist',
          address: address,
          startblock: 0,
          endblock: 99999999,
          page: page,
          offset: 10, // Get 10 transactions per page
          sort: 'desc', // Most recent first
          apikey: this.apiKey
        }
      });

      const transactions = Array.isArray(response.data.result) ? response.data.result : [];
      
      // Transform data to our format (with defensive parsing/fallbacks)
      return transactions.map(tx => {
        const valueWei = tx && tx.value ? tx.value : '0';
        const timeStamp = tx && (tx.timeStamp !== undefined && tx.timeStamp !== null) ? tx.timeStamp : null;
        const block = tx && (tx.blockNumber !== undefined && tx.blockNumber !== null) ? tx.blockNumber : null;
        const gasUsed = tx && (tx.gasUsed !== undefined && tx.gasUsed !== null) ? tx.gasUsed : null;
        const gasPrice = tx && (tx.gasPrice !== undefined && tx.gasPrice !== null) ? tx.gasPrice : null;

        return {
          hash: tx && tx.hash ? tx.hash : null,
          from: tx && tx.from ? tx.from : null,
          to: tx && tx.to ? tx.to : null,
          value: Number(valueWei) ? Number(valueWei) / 1e18 : 0, // Convert Wei to ETH
          timestamp: timeStamp ? new Date(parseInt(String(timeStamp), 10) * 1000) : null, // Convert Unix to Date
          blockNumber: block ? parseInt(String(block), 10) : null,
          gasUsed: gasUsed ? parseInt(String(gasUsed), 10) : null,
          gasPrice: gasPrice ? parseFloat(String(gasPrice)) / 1e9 : null // Convert to Gwei
        };
      });
    } catch (error) {
      console.error('Error fetching transactions:', error.message);
      throw error;
    }
  }

  /**
   * Get current ETH price in USD
   * @returns {Promise<number>} - ETH price in USD
   */
  async getEthPrice() {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          module: 'stats',
          action: 'ethprice',
          apikey: this.apiKey
        }
      });

      return parseFloat(response.data.result.ethusd);
    } catch (error) {
      console.error('Error fetching ETH price:', error.message);
      throw error;
    }
  }
}

module.exports = new EtherscanService();