// This stores whale transactions we detect
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  // Transaction hash (unique ID for every blockchain transaction)
  hash: {
    type: String,
    required: true,
    unique: true
  },
  
  // Who sent the money
  from: {
    type: String,
    required: true,
    lowercase: true
  },
  
  // Who received the money
  to: {
    type: String,
    required: true,
    lowercase: true
  },
  
  // How much ETH was sent
  value: {
    type: Number,
    required: true
  },
  
  // USD value at time of transaction
  valueUSD: {
    type: Number,
    default: 0
  },
  
  // When this transaction happened on blockchain
  timestamp: {
    type: Date,
    required: true
  },
  
  // Block number (blockchain organizes transactions into blocks)
  blockNumber: {
    type: Number,
    required: true
  },
  
  // Is this significant? (over certain threshold)
  isSignificant: {
    type: Boolean,
    default: false
  },
  
  // Type: 'incoming' or 'outgoing' or 'internal'
  type: {
    type: String,
    enum: ['incoming', 'outgoing', 'internal'],
    default: 'outgoing'
  },
  
  // Have we alerted users about this?
  alerted: {
    type: Boolean,
    default: false
  },
  
  // When we detected this
  detectedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for faster queries
transactionSchema.index({ from: 1, timestamp: -1 });
transactionSchema.index({ to: 1, timestamp: -1 });
transactionSchema.index({ isSignificant: 1, alerted: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);