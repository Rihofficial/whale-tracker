// Main entry point - CORRECTED VERSION
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const initializeSocket = require('./websocket/socketHandler');
const whaleMonitor = require('./services/whaleMonitor');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Initialize Socket.io handlers
initializeSocket(io);

// ============================================
// ROUTES - MUST BE HERE, BEFORE ERROR HANDLERS
// ============================================

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: '🐋 Whale Tracker API is running!',
    version: '1.0.0',
    endpoints: {
      wallets: '/api/wallets',
      transactions: '/api/transactions',
      stats: '/api/stats'
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    monitoring: whaleMonitor.isMonitoring,
    timestamp: new Date()
  });
});

// Import and use API routes
const walletRoutes = require('./routes/wallets');
const transactionRoutes = require('./routes/transactions');
const statsRoutes = require('./routes/stats');

app.use('/api/wallets', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/stats', statsRoutes);

// ============================================
// ERROR HANDLERS - MUST BE AFTER ALL ROUTES
// ============================================

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      details: Object.values(err.errors).map(e => e.message)
    });
  }
  
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      error: 'This wallet is already being monitored'
    });
  }
  
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Server Error'
  });
});

// Start whale monitoring after server is running
setTimeout(async () => {
  try {
    // Add initial whale wallets
    await whaleMonitor.addWallet('0x00000000219ab540356cBB839Cbe05303d7705Fa', 'ETH 2.0 Deposit Contract');
    await whaleMonitor.addWallet('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', 'WETH Contract');
    
    // Start monitoring
    await whaleMonitor.startMonitoring();
    console.log('🐋 Whale monitoring started successfully!');
  } catch (error) {
    console.error('Error starting whale monitor:', error.message);
  }
}, 3000);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  whaleMonitor.stopMonitoring();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔌 Socket.io ready for connections`);
  console.log(`📡 API endpoints available at http://localhost:${PORT}/api`);
});