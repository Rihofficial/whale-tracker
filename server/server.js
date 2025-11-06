// Main entry point - UPDATED VERSION
const express = require('express');
const http = require('http'); // Need this for Socket.io
const { Server } = require('socket.io'); // Socket.io
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const initializeSocket = require('./websocket/socketHandler');
const whaleMonitor = require('./services/whaleMonitor');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Create HTTP server (Socket.io needs this)
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173', // Vite's default port
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Error handling (must be AFTER all routes)
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB
connectDB();

// Initialize Socket.io handlers
initializeSocket(io);

// Import routes
const walletRoutes = require('./routes/wallets');
const transactionRoutes = require('./routes/transactions');
const statsRoutes = require('./routes/stats');

// Use routes
app.use('/api/wallets', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/stats', statsRoutes);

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

// Start whale monitoring
// We'll start this after server is running
setTimeout(async () => {
  try {
    // Add some initial whale wallets to monitor
    // These are real known whale wallets (public blockchain data)
    await whaleMonitor.addWallet('0x00000000219ab540356cBB839Cbe05303d7705Fa', 'ETH 2.0 Deposit Contract');
    await whaleMonitor.addWallet('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', 'WETH Contract');
    
    // Start monitoring
    await whaleMonitor.startMonitoring();
    console.log('🐋 Whale monitoring started successfully!');
  } catch (error) {
    console.error('Error starting whale monitor:', error.message);
  }
}, 3000); // Wait 3 seconds for DB to be ready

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
});