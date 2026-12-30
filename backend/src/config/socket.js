const { Server } = require('socket.io');
const { SOCKET_CORS_ORIGIN } = require('./env');
const logger = require('../utils/logger');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: SOCKET_CORS_ORIGIN,
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('join:school', (schoolId) => {
      socket.join(`school:${schoolId}`);
      logger.info(`Socket ${socket.id} joined school:${schoolId}`);
    });

    socket.on('join:guard', (guardId) => {
      socket.join(`guard:${guardId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };
