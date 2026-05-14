const http = require('http');
const app = require('./src/app');
const socketio = require('socket.io');
const chatHandler = require('./src/sockets/chatHandler');
const jwt = require('jsonwebtoken');
const User = require('./src/models/User');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Socket.io setup
const io = socketio(server, {
  cors: {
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
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Pass io to app for use in routes
app.set('io', io);

io.use(async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.split(' ')[1] ||
      socket.handshake.query?.token;

    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.id);
    if (user) socket.user = user;
    return next();
  } catch (err) {
    return next();
  }
});

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Load handlers
  chatHandler(io, socket);

  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their private room`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  // server.close(() => process.exit(1));
});
