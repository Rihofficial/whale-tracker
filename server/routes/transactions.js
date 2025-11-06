// API endpoints for transactions
const express = require('express');
const router = express.Router();
const Transaction = require('../models/transaction');

/**
 * GET /api/transactions
 * Get recent transactions with filtering
 */
router.get('/', async (req, res) => {
  try {
    // Query parameters for filtering
    const { 
      page = 1, 
      limit = 20, 
      significant = false,
      type 
    } = req.query;

    // Build query
    const query = {};
    
    if (significant === 'true') {
      query.isSignificant = true;
    }
    
    if (type) {
      query.type = type; // 'incoming', 'outgoing', or 'internal'
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query
    const transactions = await Transaction.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Transaction.countDocuments(query);

    res.json({
      success: true,
      data: transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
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
 * GET /api/transactions/:hash
 * Get specific transaction details
 */
router.get('/:hash', async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ 
      hash: req.params.hash 
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      data: transaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/transactions/stats/summary
 * Get transaction statistics
 */
router.get('/stats/summary', async (req, res) => {
  try {
    const [total, significant, last24h] = await Promise.all([
      Transaction.countDocuments(),
      Transaction.countDocuments({ isSignificant: true }),
      Transaction.countDocuments({
        timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      })
    ]);

    // Calculate total volume
    const volumeResult = await Transaction.aggregate([
      {
        $group: {
          _id: null,
          totalVolume: { $sum: '$value' },
          totalVolumeUSD: { $sum: '$valueUSD' }
        }
      }
    ]);

    const volume = volumeResult[0] || { totalVolume: 0, totalVolumeUSD: 0 };

    res.json({
      success: true,
      data: {
        total,
        significant,
        last24h,
        totalVolume: volume.totalVolume.toFixed(2),
        totalVolumeUSD: volume.totalVolumeUSD.toFixed(2)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;