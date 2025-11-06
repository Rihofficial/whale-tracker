// API endpoints for wallet operations
const express = require('express');
const router = express.Router();
const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const whaleMonitor = require('../services/whaleMonitor');

/**
 * GET /api/wallets
 * Get all monitored wallets
 */
router.get('/', async (req, res) => {
  try {
    const wallets = await Wallet.find({ isActive: true })
      .sort({ balance: -1 }) // Highest balance first
      .limit(50); // Limit to 50 wallets

    res.json({
      success: true,
      count: wallets.length,
      data: wallets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/wallets/:address
 * Get specific wallet details
 */
router.get('/:address', async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ 
      address: req.params.address.toLowerCase() 
    });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: 'Wallet not found'
      });
    }

    // Get recent transactions for this wallet
    const transactions = await Transaction.find({
      $or: [
        { from: wallet.address },
        { to: wallet.address }
      ]
    })
    .sort({ timestamp: -1 })
    .limit(20);

    res.json({
      success: true,
      data: {
        wallet,
        transactions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/wallets
 * Add a new wallet to monitor
 */
router.post('/', async (req, res) => {
  try {
    const { address, label } = req.body;

    // Validate input
    if (!address) {
      return res.status(400).json({
        success: false,
        error: 'Address is required'
      });
    }

    // Basic Ethereum address validation
    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Ethereum address'
      });
    }

    // Add wallet using whale monitor
    const wallet = await whaleMonitor.addWallet(address, label);

    res.status(201).json({
      success: true,
      message: 'Wallet added successfully',
      data: wallet
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/wallets/:address
 * Stop monitoring a wallet
 */
router.delete('/:address', async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ 
      address: req.params.address.toLowerCase() 
    });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: 'Wallet not found'
      });
    }

    // Don't actually delete, just mark as inactive
    wallet.isActive = false;
    await wallet.save();

    res.json({
      success: true,
      message: 'Wallet monitoring stopped'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;