// This defines the structure of a wallet in our database
const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
  // Wallet address (like 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb)
  address: {
    type: String,
    required: true,
    unique: true, // No duplicate wallets
    lowercase: true // Always store in lowercase for consistency
  },
  
  // How much ETH they hold (we'll update this regularly)
  balance: {
    type: Number,
    default: 0
  },
  
  // Optional: Name/label for this wallet (like "Vitalik's Wallet")
  label: {
    type: String,
    default: 'Unknown Whale'
  },
  
  // Is this wallet currently being monitored?
  isActive: {
    type: Boolean,
    default: true
  },
  
  // When we last checked this wallet
  lastChecked: {
    type: Date,
    default: Date.now
  },
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create index on address for faster queries
walletSchema.index({ address: 1 });

module.exports = mongoose.model('Wallet', walletSchema);