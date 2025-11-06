// This is the BRAIN of our app - monitors wallets and detects whale movements
const EventEmitter = require('events');
const cron = require('node-cron');
const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const etherscanService = require('./etherscanService');


// EventEmitter allows us to emit custom events
// Think of it like a radio station broadcasting messages
class WhaleMonitor extends EventEmitter {
     constructor() {
    super();
    this.isMonitoring = false;
    this.monitoringInterval = null;
    this.SIGNIFICANT_THRESHOLD = 100;
    this.ethPrice = 0;
    this.requestQueue = []; // Add request queue
    this.isProcessingQueue = false; // Add queue processor flag
  }

  
  async addToQueue(fn) {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({ fn, resolve, reject });
      this.processQueue();
    });
  }

  async processQueue() {
    if (this.isProcessingQueue || this.requestQueue.length === 0) return;
    
    this.isProcessingQueue = true;
    
    while (this.requestQueue.length > 0) {
      const { fn, resolve, reject } = this.requestQueue.shift();
      try {
        const result = await fn();
        resolve(result);
      } catch (error) {
        reject(error);
      }
      // Wait 250ms between requests (4 requests/second - safe for free tier)
      await this.sleep(250);
    }
    
    this.isProcessingQueue = false;
  }

  // Update checkWallet to use queue
  async checkWallet(wallet) {
    try {
      // Use queue for API calls
      const transactions = await this.addToQueue(() => 
        etherscanService.getTransactions(wallet.address, 1)
      );
      
      const balance = await this.addToQueue(() =>
        etherscanService.getBalance(wallet.address)
      );

      wallet.balance = balance;
      wallet.lastChecked = new Date();
      await wallet.save();

      for (const tx of transactions) {
        await this.processTransaction(tx, wallet);
      }
    } catch (error) {
      console.error(`Error checking wallet ${wallet.address}:`, error.message);
    }
  }


  /**
   * Start monitoring all active wallets
   */
  async startMonitoring() {
    if (this.isMonitoring) {
      console.log('⚠️  Monitoring already running');
      return;
    }

    console.log('🚀 Starting whale monitoring...');
    this.isMonitoring = true;

    // Update ETH price every 5 minutes
    await this.updateEthPrice();
    setInterval(() => this.updateEthPrice(), 5 * 60 * 1000);

    // Schedule monitoring to run every minute
    // Cron syntax: '* * * * *' = every minute
    // Format: second minute hour day month dayOfWeek
    this.monitoringInterval = cron.schedule('* * * * *', async () => {
      console.log('🔍 Checking whale wallets...');
      await this.checkAllWallets();
    });

    // Also run immediately on start
    await this.checkAllWallets();
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      this.monitoringInterval.stop();
      this.isMonitoring = false;
      console.log('🛑 Monitoring stopped');
    }
  }

  /**
   * Get current ETH price from Etherscan
   */
  async updateEthPrice() {
    try {
      this.ethPrice = await etherscanService.getEthPrice();
      console.log(`💰 ETH Price: $${this.ethPrice.toFixed(2)}`);
    } catch (error) {
      console.error('Error updating ETH price:', error.message);
    }
  }

  /**
   * Check all active wallets for new transactions
   */
  async checkAllWallets() {
    try {
      // Get all wallets that are active
      const wallets = await Wallet.find({ isActive: true });
      
      if (wallets.length === 0) {
        console.log('📭 No wallets to monitor');
        return;
      }

      console.log(`📊 Monitoring ${wallets.length} wallets`);

      // Check each wallet (we'll do them one by one to avoid rate limits)
      for (const wallet of wallets) {
        await this.checkWallet(wallet);
        
        // Small delay to respect API rate limits
        // Etherscan free tier: 5 calls/second = 200ms between calls
        await this.sleep(250);
      }
    } catch (error) {
      console.error('Error checking wallets:', error.message);
    }
  }

  /**
   * Check a single wallet for new transactions
   */
  async checkWallet(wallet) {
    try {
      // Get latest transactions from Etherscan
      const transactions = await etherscanService.getTransactions(wallet.address, 1);
      
      // Update wallet balance
      const balance = await etherscanService.getBalance(wallet.address);
      wallet.balance = balance;
      wallet.lastChecked = new Date();
      await wallet.save();

      // Process each transaction
      for (const tx of transactions) {
        await this.processTransaction(tx, wallet);
      }
    } catch (error) {
      console.error(`Error checking wallet ${wallet.address}:`, error.message);
    }
  }

  /**
   * Process a single transaction
   */
  async processTransaction(txData, wallet) {
    try {
      // Check if we've already saved this transaction
      const existingTx = await Transaction.findOne({ hash: txData.hash });
      if (existingTx) {
        return; // Already processed, skip
      }

      // Determine transaction type
      const isOutgoing = txData.from.toLowerCase() === wallet.address.toLowerCase();
      const isIncoming = txData.to.toLowerCase() === wallet.address.toLowerCase();
      
      let type = 'internal';
      if (isOutgoing) type = 'outgoing';
      if (isIncoming) type = 'incoming';

      // Calculate USD value
      const valueUSD = txData.value * this.ethPrice;

      // Is this significant?
      const isSignificant = txData.value >= this.SIGNIFICANT_THRESHOLD;

      // Create transaction record
      const transaction = new Transaction({
        hash: txData.hash,
        from: txData.from,
        to: txData.to,
        value: txData.value,
        valueUSD: valueUSD,
        timestamp: txData.timestamp,
        blockNumber: txData.blockNumber,
        type: type,
        isSignificant: isSignificant,
        alerted: false
      });

      await transaction.save();

      // If significant, emit alert event!
      if (isSignificant && !transaction.alerted) {
        console.log(`🚨 WHALE ALERT: ${txData.value.toFixed(2)} ETH moved!`);
        
        // This emits an event that Socket.io will listen to
        this.emit('whaleAlert', {
          transaction: transaction,
          wallet: wallet,
          ethPrice: this.ethPrice
        });

        // Mark as alerted so we don't spam
        transaction.alerted = true;
        await transaction.save();
      }

      // Always emit for live feed (even small transactions)
      this.emit('newTransaction', {
        transaction: transaction,
        wallet: wallet
      });

    } catch (error) {
      console.error('Error processing transaction:', error.message);
    }
  }

  /**
   * Helper function to pause execution
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Manually add a wallet to monitor
   */
  async addWallet(address, label = 'Unknown Whale') {
    try {
      // Check if wallet already exists
      let wallet = await Wallet.findOne({ address: address.toLowerCase() });
      
      if (wallet) {
        console.log('✅ Wallet already exists');
        return wallet;
      }

      // Get initial balance
      const balance = await etherscanService.getBalance(address);

      // Create new wallet
      wallet = new Wallet({
        address: typeof address === 'string' ? address.toLowerCase() : address,
        balance: Number(balance) || 0,
        label: label,
        isActive: true
      });

      await wallet.save();
      console.log(`🐋 Added whale wallet: ${label}`);
      
      return wallet;
    } catch (error) {
      console.error('Error adding wallet:', error.message);
      throw error;
    }
  }

  /**
   * Get monitoring statistics
   */
  async getStats() {
    try {
      const totalWallets = await Wallet.countDocuments({ isActive: true });
      const totalTransactions = await Transaction.countDocuments();
      const significantTransactions = await Transaction.countDocuments({ isSignificant: true });
      
      // Get total value locked in monitored wallets
      const wallets = await Wallet.find({ isActive: true });
      const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0);
      const totalValueUSD = totalBalance * this.ethPrice;

      return {
        totalWallets,
        totalTransactions,
        significantTransactions,
        totalBalance: totalBalance.toFixed(2),
        totalValueUSD: totalValueUSD.toFixed(2),
        ethPrice: this.ethPrice,
        isMonitoring: this.isMonitoring
      };
    } catch (error) {
      console.error('Error getting stats:', error.message);
      return null;
    }
  }
}

// Export a single instance (Singleton pattern)
// This ensures we only have ONE monitor running
module.exports = new WhaleMonitor();