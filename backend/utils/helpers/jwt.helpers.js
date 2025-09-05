import jwt from 'jsonwebtoken';
import { logEnvBasedMsg } from './env.helper.js';
import config, { isDevMode } from '../../config/settingsConfig.js';

/**
 * Token type constants for access and refresh tokens
 */
export const TOKEN_TYPES = {
  ACCESS: 'ACCESS',
  REFRESH: 'REFRESH'
};

/**
 * Configuration object for different token types
 */
export const TOKEN_CONFIG = {
  ACCESS: {
    secret: config.jwtToken.accessSecret,
    expiresIn: isDevMode
      ? config.jwtToken.accessExpiresIn.dev
      : config.jwtToken.accessExpiresIn.prod,
    audience: 'app-user',
  },
  REFRESH: {
    secret: config.jwtToken.refreshSecret,
    expiresIn: isDevMode
      ? config.jwtToken.refreshExpiresIn.dev
      : config.jwtToken.refreshExpiresIn.prod,
    audience: 'app-user',
  },
};

/**
 * Generates JWT access and/or refresh tokens for a user
 * @param {string} userId - The user's unique identifier
 * @param {string} role - The user's role
 * @param {boolean} [withAccess=true] - Whether to generate access token
 * @param {boolean} [withRefresh=true] - Whether to generate refresh token
 * @returns {Promise<Object>} Object containing generated tokens
 * @throws {Error} When required fields are missing or token secrets aren't configured
 */
export const generateSecretTokens = async (
  userId,
  role,
  username,
  withAccess = true,
  withRefresh = true
) => {
  // Validate required fields
  const missingFields = [];
  if (!userId) missingFields.push('userId');
  if (!role) missingFields.push('role');

  if (missingFields.length > 0) {
    throw new Error(
      logEnvBasedMsg(
        `Missing required fields: ${missingFields.join(', ')}`,
        'Authentication service error'
      )
    );
  }

  // Verify at least one token type is requested
  if (!withAccess && !withRefresh) {
    throw new Error(
      logEnvBasedMsg(
        'No token types specified for generation',
        'Authentication configuration error'
      )
    );
  }

  // Verify token secrets are configured
  const { ACCESS, REFRESH } = TOKEN_CONFIG;
  if (withAccess && !ACCESS.secret) {
    throw new Error(
      logEnvBasedMsg(
        'Access token secret not configured',
        'Authentication service unavailable'
      )
    );
  }

  if (withRefresh && !REFRESH.secret) {
    throw new Error(
      logEnvBasedMsg(
        'Refresh token secret not configured',
        'Authentication service unavailable'
      )
    );
  }

  // Generate tokens
  const payload = {
    _id: userId,
    role,
    username,
  };

  const tokens = {};

  if (withAccess) {
    tokens.accessToken = jwt.sign(
      { ...payload, tokenType: TOKEN_TYPES.ACCESS },
      ACCESS.secret,
      {
        expiresIn: ACCESS.expiresIn,
        audience: ACCESS.audience,
      }
    );
  }

  if (withRefresh) {
    tokens.refreshToken = jwt.sign(
      { ...payload, tokenType: TOKEN_TYPES.REFRESH },
      REFRESH.secret,
      {
        expiresIn: REFRESH.expiresIn,
        audience: REFRESH.audience,
      }
    );
  }

  return tokens;
};

/**
 * Verifies a JWT token and returns the decoded payload
 * @param {string} token - JWT token to verify
 * @param {string} [tokenType=TOKEN_TYPES.ACCESS] - Type of token to verify
 * @returns {Object} Decoded token payload
 * @throws {Error} When token is invalid, expired, or verification fails
 */
export const verifySecretToken = (
  token,
  tokenType = TOKEN_TYPES.ACCESS
) => {
  if (!token) {
    throw new Error(
      logEnvBasedMsg(
        'Missing token',
        'Authentication validation failed'
      )
    );
  }

  const tokenConfig = TOKEN_CONFIG[tokenType];
  if (!tokenConfig) {
    throw new Error(
      logEnvBasedMsg(
        `Invalid token type: ${tokenType}`,
        'Authentication configuration error'
      )
    );
  }

  try {
    return jwt.verify(token, tokenConfig.secret, {
      audience: tokenConfig.audience,
    });
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    
    const errorMessages = {
      TokenExpiredError: logEnvBasedMsg(
        'Token expired',
        'Your session has expired. Please log in again.'
      ),
      JsonWebTokenError: logEnvBasedMsg(
        'Invalid token',
        'Authentication failed. Please log in again.'
      ),
      NotBeforeError: logEnvBasedMsg(
        'Token not active',
        'This token is not yet valid.'
      ),
    };

    const defaultMessage = logEnvBasedMsg(
      'Token verification failed',
      'Authentication service error'
    );

    throw new Error(errorMessages[errorName] || defaultMessage);
  }
};