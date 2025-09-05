import { safeParseInt } from '../types/typeCheckers.type.js'; //Assuming safeParseInt is in this path

const config = {
  //server settings
  server: {
    env: process.env.NODE_ENV || 'development',
    port: safeParseInt(process.env.PORT, 4001),
    modeKey: {
      dev: process.env.DEV_KEY ?? '',
      prod: process.env.PROD_KEY ?? '',
    },
    shutdownTimeout: safeParseInt(process.env.SERVER_SHUTDOWN_TIMEOUT, 5000),
  },

  //database settings
  database: {
    uri: process.env.MONGODB_URI || '',
    maxPoolSize: safeParseInt(process.env.DATABASE_MAX_POOL_SIZE, 100),
    minPoolSize: safeParseInt(process.env.DATABASE_MIN_POOL_SIZE, 10),
    socketTimeoutMS: safeParseInt(process.env.DATABASE_SOCKET_TIMEOUT_MS, 30000),
    connectTimeoutMS: safeParseInt(process.env.DATABASE_CONNECT_TIMEOUT_MS, 10000),
    serverSelectionTimeoutMS: safeParseInt(process.env.DATABASE_SERVER_SELECTION_TIMEOUT_MS, 10000),
    heartbeatFrequencyMS: safeParseInt(process.env.DATABASE_HEARTBEAT_FREQUENCY_MS, 10000),
    appName: process.env.DATABASE_APP_NAME || 'YourAppName',
  },

  //system settings
  system: {
    health: {
      checkPath: process.env.SYSTEM_HEALTH_CHECK_PATH || '/health'
    },
    //log files
    logDir: {
      loggedIn: process.env.USER_LOGIN_LOG || '',
      registered: process.env.USER_REG_LOG || ''
    },
    supportEmail: process.env.SUPPORT_EMAIL || '',
    adminKey: process.env.CREATE_ADMIN_KEY || ''
  },

  //json web token (JWT) settings
  jwtToken: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? "",
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? "",
    accessExpiresIn: {
      dev: safeParseInt(process.env.JWT_ACCESS_EXPIRES_IN_DEV, 0),
      prod: safeParseInt(process.env.JWT_PROD_ACCESS_TOKEN_EXPIRES_IN, 0),
    },
    refreshExpiresIn: {
      dev: safeParseInt(process.env.JWT_REFRESH_EXPIRES_IN_PROD, 0),
      prod: safeParseInt(process.env.JWT_REFRESH_EXPIRES_IN_PROD, 0),
    },
  },

  //movies config variables
  tmdb: {
    api_key: process.env.TMDB_API_KEY,
    tmdb_url: process.env.TMDB_URL
  }
};

//export most used methods
export const isDevMode = config.server.env === 'development';
export const isProdMode = config.server.env === 'production';
export const isTestMode = config.server.env === 'test';
export  const appEnvironment = config.server.env || 'development';

export const logPath = {
  auth: 'auth-errors.log',
  error: 'error.log',
  request: 'request.log',
  info: 'auth-info.log',
  caches: 'auth-caches.log',
  events: 'auth-events.log',
  serverErrors: 'server-errors.log',
  serverStartup: 'server-startup.log',
  serverShutdown: 'server-shutdown.log',
  dbErrors: 'db-errors.log',
  dbEvents: 'db-events.log',
  dbStartup: 'db-startup.log',
  serverError: 'server-errors.log',
  serverStartup: 'server-startup.log',
  serverShutdown: 'server-shutdown.log',

}

export const appConfig = {
  defaultImage: 'https://example.com/default-image.jpg',
  defaultAvatar: 'default-avatar.jpg', 
};

export const defaultAvatar = appConfig.defaultAvatar;

//export the config object as default
export default config;