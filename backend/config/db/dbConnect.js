import mongoose from 'mongoose';
import { eventsLogger } from '../../utils/helpers/eventsLogger.helper.js';
import config, { isDevMode } from '../../config/settingsConfig.js';
import { logInDevMode } from '../../utils/helpers/env.helper.js';

const SYSTEM_DB_URI = config.database.uri;

//debugging
if (SYSTEM_DB_URI) {
  console.log('[dbConnect] DB URL EXIST:', `${ isDevMode ? SYSTEM_DB_URI : '' }`)
} else {
  console.log('[dbConnect] DB URL NOT FOUND')
}

if (!SYSTEM_DB_URI) {
  const msg = '❌ Missing required config: SYSTEM_DB_URI. Please check your environment variables or config file.';
  console.error(msg);
  eventsLogger(msg, 'ERROR');
  process.exit(1);
}

const getTimestamp = () => new Date().toISOString();
const separator = '='.repeat(20);

// Unified logger
const logDbEvent = (message, level = 'INFO', error) => {
  const timestamp = getTimestamp();
  const formattedMessage = `\n${separator}\n[${timestamp}] [${level}] [Database] ${message}\n${separator}\n`;

  const colors = {
    INFO: '\x1b[36m',    // Cyan
    ERROR: '\x1b[31m',   // Red
    WARN: '\x1b[33m',    // Yellow
    SUCCESS: '\x1b[32m'  // Green
  };

  // Log to console in dev
  logInDevMode(`${colors[level] || ''}${formattedMessage}\x1b[0m`);

  // Log to file
  const finalMessage = error
    ? `${formattedMessage}\nStack trace: ${error.stack}\n${separator}\n`
    : formattedMessage;

  eventsLogger(finalMessage, 'dbLogs.txt');
};

// Attach event listeners
const setupConnectionEvents = (connection) => {
  connection.on('connected', () => logDbEvent('MongoDB connection established.', 'SUCCESS'));
  connection.on('error', (err) => logDbEvent(`MongoDB error: ${err.message}`, 'ERROR', err));
  connection.on('disconnected', () => logDbEvent('MongoDB disconnected.', 'WARN'));
  connection.on('reconnected', () => logDbEvent('MongoDB reconnected.', 'SUCCESS'));
  connection.on('close', () => logDbEvent('MongoDB connection closed.', 'INFO'));
};

const dbConnect = async () => {
  try {
    // Set up event listeners before attempting to connect
    mongoose.connection.on('connecting', () => logDbEvent('Attempting to connect to MongoDB...', 'INFO'));
    
    const connection = await mongoose.connect(SYSTEM_DB_URI, {
      maxPoolSize: config.database.maxPoolSize,
      minPoolSize: config.database.minPoolSize,
      socketTimeoutMS: config.database.socketTimeoutMS,
      connectTimeoutMS: config.database.connectTimeoutMS,
      serverSelectionTimeoutMS: config.database.serverSelectionTimeoutMS,
      heartbeatFrequencyMS: config.database.heartbeatFrequencyMS,
      retryWrites: true,
      retryReads: true,
      appName: config.database.appName,
      autoIndex: isDevMode,
    });

    // Verify connection is actually established
    if (!connection.connection.db) {
      throw new Error('MongoDB connection established but database instance is not available');
    }

    try {
      await connection.connection.db.admin().ping();
      logDbEvent(`Successfully connected to MongoDB${isDevMode ? ` at ${SYSTEM_DB_URI}` : ''}`, 'SUCCESS');
    } catch (pingError) {
      throw new Error(`Connection verification failed: ${pingError instanceof Error ? pingError.message : 'Unknown error'}`);
    }
    
    setupConnectionEvents(connection.connection);
    return connection.connection;
  } catch (err) {
    logDbEvent(`Failed to connect to MongoDB: ${err.message}`, 'ERROR', err);
    throw err; // Re-throw to allow caller to handle the error
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    if (mongoose.connection.readyState === 1) { // Only close if connected
      await mongoose.connection.close();
      logDbEvent('MongoDB connection closed due to app termination.', 'INFO');
    }
    process.exit(0);
  } catch (err) {
    logDbEvent('Error during MongoDB shutdown.', 'ERROR', err);
    process.exit(1);
  }
});

// Helpers
const getDBConnection = () => mongoose.connection;

const disconnect = async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
};

export { 
    dbConnect, 
    getDBConnection, 
    disconnect 
};