const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('./middleware/mongoSanitize');
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const connectDB = require('./config/db');

// Load env vars
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Connect to database
connectDB();

const app = express();

// Enable CORS
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (process.env.NODE_ENV !== 'production') {
        if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
          return callback(null, true);
        }
      }

      const allowedOrigins = [process.env.CLIENT_URL].filter(Boolean);
      return callback(null, allowedOrigins.includes(origin));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parser
app.use(express.json());

// Static uploads (local, no paid storage)
app.use('/uploads', express.static(path.join(process.cwd(), process.env.UPLOADS_DIR || 'uploads')));

// Cookie parser
app.use(cookieParser());

// Sanitize data
app.use(mongoSanitize);

// Set security headers
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false
}));

// Prevent HTTP param pollution
app.use(hpp());

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 mins
  max: 100
});
app.use('/api', limiter);

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ZYNTHERA API',
      version: '1.0.0',
      description: 'API documentation for ZYNTHERA Wellness Platform',
    },
    servers: [
      {
        url: '/api/v1',
        description: 'V1 API',
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.get('/', (req, res) => {
  res.json({ success: true, message: 'ZYNTHERA API is running' });
});

// Import Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const moodRoutes = require('./routes/moods');
const analysisRoutes = require('./routes/analysis');
const notificationRoutes = require('./routes/notifications');
const adminRoutes = require('./routes/admin');
const crisisRoutes = require('./routes/crisis');
const chatRoutes = require('./routes/chat');
const recommendationRoutes = require('./routes/recommendations');
const reportRoutes = require('./routes/reports');
const healthCheckRoutes = require('./routes/health');

// Mount Routes
app.use('/api/v1/health-check', healthCheckRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/moods', moodRoutes);
app.use('/api/v1/analysis', analysisRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/crisis', crisisRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/recommendations', recommendationRoutes);
app.use('/api/v1/reports', reportRoutes);

// Error handler middleware
app.use((err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log for developer
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = { message, statusCode: 400 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

module.exports = app;
