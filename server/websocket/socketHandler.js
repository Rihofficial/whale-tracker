// This handles WebSocket connections and real-time updates
const whaleMonitor = require('../services/whaleMonitor');

/**
 * Initialize Socket.io with the server
 * @param {object} io - Socket.io instance
 */
const initializeSocket = (io) => {
  console.log('🔌 Socket.io initialized');

  // This runs whenever a client connects
  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);

    // Send current stats immediately on connect
    sendInitialData(socket);

    // Listen for whale alerts from monitor
    // When monitor.emit('whaleAlert'), this catches it
    const whaleAlertHandler = (data) => {
      // Broadcast to ALL connected clients
      io.emit('whale-alert', {
        message: '🚨 Large transaction detected!',
        transaction: {
          hash: data.transaction.hash,
          from: formatAddress(data.transaction.from),
          to: formatAddress(data.transaction.to),
          value: data.transaction.value.toFixed(2),
          valueUSD: data.transaction.valueUSD.toFixed(2),
          timestamp: data.transaction.timestamp,
          type: data.transaction.type
        },
        wallet: {
          address: formatAddress(data.wallet.address),
          label: data.wallet.label
        },
        ethPrice: data.ethPrice
      });
    };

    // Listen for all transactions (for live feed)
    const newTransactionHandler = (data) => {
      io.emit('new-transaction', {
        transaction: {
          hash: data.transaction.hash,
          from: formatAddress(data.transaction.from),
          to: formatAddress(data.transaction.to),
          value: data.transaction.value.toFixed(2),
          valueUSD: data.transaction.valueUSD.toFixed(2),
          timestamp: data.transaction.timestamp,
          type: data.transaction.type,
          isSignificant: data.transaction.isSignificant
        },
        wallet: {
          label: data.wallet.label
        }
      });
    };

    // Register event listeners
    whaleMonitor.on('whaleAlert', whaleAlertHandler);
    whaleMonitor.on('newTransaction', newTransactionHandler);

    // Client requests to subscribe to specific wallet
    socket.on('subscribe-wallet', async (address) => {
      try {
        console.log(`📡 Client subscribed to wallet: ${address}`);
        socket.join(`wallet-${address}`);
        socket.emit('subscribed', { address });
      } catch (error) {
        socket.emit('error', { message: 'Failed to subscribe' });
      }
    });

    // Client requests current stats
    socket.on('request-stats', async () => {
      const stats = await whaleMonitor.getStats();
      socket.emit('stats-update', stats);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('❌ Client disconnected:', socket.id);
      
      // Clean up event listeners to prevent memory leaks
      whaleMonitor.off('whaleAlert', whaleAlertHandler);
      whaleMonitor.off('newTransaction', newTransactionHandler);
    });
  });

  // Send stats to all clients every 30 seconds
  setInterval(async () => {
    const stats = await whaleMonitor.getStats();
    io.emit('stats-update', stats);
  }, 30000);
};

/**
 * Send initial data when client connects
 */
async function sendInitialData(socket) {
  try {
    const stats = await whaleMonitor.getStats();
    socket.emit('stats-update', stats);
    socket.emit('connected', { message: 'Connected to Whale Tracker' });
  } catch (error) {
    console.error('Error sending initial data:', error.message);
  }
}

/**
 * Format wallet address for display (shorten it)
 * Example: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
 * Becomes: 0x742d...0bEb
 */
function formatAddress(address) {
  if (!address || address.length < 10) return address;
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

module.exports = initializeSocket;