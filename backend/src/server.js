require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const http = require('http');
const path = require('path');
const fs = require('fs');

// Import database connection
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth.routes');
const groupRoutes = require('./routes/group.routes');
const messageRoutes = require('./routes/message.routes');
const notificationRoutes = require('./routes/notification.routes');
const accessRequestRoutes = require('./routes/accessRequest.routes');

// Import middleware
const { errorHandler } = require('./middleware/errorHandler');
const { requestLogger } = require('./middleware/logger');

const app = express();

// Only create Socket.IO in development/non-serverless environments
let server, io;
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  const { Server } = require('socket.io');
  server = http.createServer(app);
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
  });
  app.set('io', io);
} else {
  server = app;
  io = null;
}

let dbConnected = false;

// Middleware to ensure database is connected
app.use(async (req, res, next) => {
  if (!dbConnected && process.env.VERCEL) {
    try {
      await connectDB();
      dbConnected = true;
    } catch (error) {
      console.error('Failed to connect to database:', error.message);
      return res.status(500).json({ 
        error: 'Database connection failed',
        message: error.message 
      });
    }
  }
  next();
});

// Ensure uploads directory exists
const UPLOAD_DIR = path.join(__dirname, '../uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    // In development, allow all origins so Expo/mobile can connect
    if (process.env.NODE_ENV !== 'production') return callback(null, true);
    // In production, only allow the configured frontend URL
    const allowed = [
      process.env.FRONTEND_URL || 'http://localhost:3000'
    ];
    if (allowed.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('combined'));
app.use(requestLogger);

// Serve uploaded files statically
app.use('/uploads', express.static(UPLOAD_DIR));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'Server is running' });
});
app.get('/', (req, res) => {
  res.status(200).json({ status: 'Server is running' });
});
// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/groups', groupRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/access-requests', accessRequestRoutes);

// Socket.IO events (only in development/non-serverless)
if (io) {
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join room for user
    socket.on('join-user-room', (userId) => {
      socket.join(`user-${userId}`);
      console.log(`User ${userId} joined their room`);
    });

    // Join group room for real-time messages
    socket.on('join-group', (groupId) => {
      socket.join(`group-${groupId}`);
      console.log(`Socket joined group ${groupId}`);
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
}

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server with database connection
const PORT = process.env.PORT || 5000;

const validateEnvironment = () => {
  const missing = [];

  if (!process.env.MONGODB_URI) {
    missing.push('MONGODB_URI');
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'replace_with_a_long_random_secret') {
    missing.push('JWT_SECRET');
  }

  if (missing.length > 0) {
    throw new Error(`Missing or invalid required environment variables: ${missing.join(', ')}`);
  }
};

// Only start server listener in non-Vercel environments
if (!process.env.VERCEL) {
  const startServer = async () => {
    try {
      validateEnvironment();
      // Connect to MongoDB
      await connectDB();
      
      server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      });
    } catch (error) {
      console.error('Failed to start server:', error.message);
      process.exit(1);
    }
  };

  startServer();
}

// Export app for Vercel
module.exports = app;
