// API endpoints for statistics
const express = require('express');
const router = express.Router();
const whaleMonitor = require('../services/whaleMonitor');

/**
 * GET /api/stats
 * Get current monitoring statistics
 */
router.get('/', async (req, res) => {
  try {
    const stats = await whaleMonitor.getStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;