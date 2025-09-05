import 'dotenv/config';
import http from 'http';
import app from './app/app.js';
import { gracefulShutdown } from './middleware/server/gracefulShutdown.js';
import config, { logPath } from './config/settingsConfig.js';
import { eventsLogger } from './utils/helpers/eventsLogger.helper.js';

const environment = config.server.env;
const PORT = config.server.port || 4001;

process.title = `u-movies${environment || 'development'}`.toUpperCase();  

// Global error handler for uncaught exceptions
process.on('uncaughtException', async (err) => {
  await eventsLogger({
    event: 'UNCAUGHT_EXCEPTION',
    error: err.message,
    stack: err.stack,
    severity: 'CRITICAL'
  }, );

  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Global promise rejection handler
process.on('unhandledRejection', async (reason, promise) => {
  await eventsLogger({
    event: 'UNHANDLED_REJECTION',
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : null,
    severity: 'CRITICAL'
  }, logPath.serverError);

  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Create HTTP server
const server = http.createServer(app);

// Start server
const startServer = async () => {
  server.listen(PORT, '0.0.0.0', () => {
    const startupMessage = `Server ${process.pid} running on port ${PORT}`;
    
    eventsLogger({
      event: 'SERVER_START',
      message: startupMessage,
      pid: process.pid,
      environment: environment || 'development',
      host: process.env.HOST || 'localhost'
    }, logPath.serverStartup).catch(console.error);
    
    console.log(startupMessage);
  });
};

// Configure server timeouts
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

// Graceful shutdown handlers
process.on('SIGINT', () => gracefulShutdown('SIGINT', server));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM', server));

// Start the application
startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});