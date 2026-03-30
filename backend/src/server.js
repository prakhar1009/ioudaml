require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { initDatabase } = require('./config/database');
const cantonService = require('./services/cantonService');
const websocketService = require('./services/websocketService');

const authRoutes = require('./routes/auth');
const iouRoutes = require('./routes/ious');
const userRoutes = require('./routes/users');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  const cantonConnected = await cantonService.testConnection();
  
  res.json({ 
    status: 'ok',
    service: 'Canton IOU Backend',
    canton: {
      url: process.env.CANTON_JSON_API_URL,
      connected: cantonConnected
    },
    database: 'connected',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Test Canton connection
app.get('/api/test-canton', async (req, res) => {
  try {
    const connected = await cantonService.testConnection();
    if (!connected) {
      throw new Error('Cannot connect to Canton');
    }
    
    const packages = await cantonService.getPackageId();
    
    res.json({ 
      success: true, 
      message: 'Canton connection successful',
      packageId: packages
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      message: 'Failed to connect to Canton Network'
    });
  }
});

// API Routes
app.get('/api', (req, res) => {
  res.json({
    message: 'Canton IOU DApp API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      testCanton: '/api/test-canton',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        logout: 'POST /api/auth/logout'
      },
      ious: {
        list: 'GET /api/ious',
        create: 'POST /api/ious',
        get: 'GET /api/ious/:contractId',
        transfer: 'POST /api/ious/:contractId/transfer',
        repay: 'POST /api/ious/:contractId/repay'
      },
      users: {
        list: 'GET /api/users',
        search: 'GET /api/users/search',
        get: 'GET /api/users/:id',
        parties: 'GET /api/users/parties/all'
      },
      websocket: 'ws://localhost:' + PORT + '/ws'
    }
  });
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/ious', iouRoutes);
app.use('/api/users', userRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Initialize and start server
const startServer = async () => {
  try {
    // Initialize database
    console.log('📦 Initializing database...');
    await initDatabase();
    
    // Initialize WebSocket
    console.log('🔌 Initializing WebSocket...');
    websocketService.initialize(server);
    
    // Test Canton connection
    console.log('🔗 Testing Canton connection...');
    const cantonConnected = await cantonService.testConnection();
    if (cantonConnected) {
      console.log('✅ Canton Network connected');
    } else {
      console.warn('⚠️  Canton Network not available (will retry on requests)');
    }
    
    // Start server
    server.listen(PORT, () => {
      console.log('');
      console.log('🚀 Canton IOU Backend Server');
      console.log('================================');
      console.log(`📡 Server: http://localhost:${PORT}`);
      console.log(`🔗 Canton: ${process.env.CANTON_JSON_API_URL}`);
      console.log(`🔌 WebSocket: ws://localhost:${PORT}/ws`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('================================');
      console.log('✅ Phase 4 & 5 Complete - All endpoints ready!');
      console.log('');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;
