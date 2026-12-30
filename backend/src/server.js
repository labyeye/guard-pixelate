const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');
const { initSocket } = require('./config/socket');
const { PORT } = require('./config/env');
const logger = require('./utils/logger');

const server = http.createServer(app);
initSocket(server);

const start = async () => {
  await connectDB();
  server.listen(PORT, () => {
    logger.info(`NestGuard backend running on port ${PORT}`);
    logger.info(`API Docs: http://localhost:${PORT}/api/docs`);
  });
};

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled rejection:', err);
  server.close(() => process.exit(1));
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully.');
  server.close(() => process.exit(0));
});

start();
