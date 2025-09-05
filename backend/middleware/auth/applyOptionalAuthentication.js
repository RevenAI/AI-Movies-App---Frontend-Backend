import asyncHandler from 'express-async-handler'; 
import { verifySecretToken, TOKEN_TYPES, TOKEN_CONFIG } from '../../utils/helpers/jwt.helpers.js';
import { eventsLogger } from '../../utils/helpers/eventsLogger.helper.js';
import { isDevMode, logPath } from '../../config/settingsConfig.js';
import { toObjectId } from '../../utils/tools/idConverter.js';
import getModels, { MODEL_NAMES } from '../../models/helpers/getModels.model.js';
import jwt from 'jsonwebtoken';

const USER = MODEL_NAMES.USER;

/**
 * Optional authentication middleware
 * If token is provided, validates it and sets req.user
 * If not, continues without error 
 */
export const applyOptionalAuthentication = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.header('Authorization')?.replace('Bearer ', '');
  
    // Debugging (consistent with your existing middleware)
    if (isDevMode && token) {
      const decodedPayloadAccess = jwt.decode(token, TOKEN_CONFIG.ACCESS.secret);
      console.debug({
        path: '[applyOptionalAuthentication] Debugging:',
        access: decodedPayloadAccess,
        rawAccess: token,
      });
    }
  
    if (!token) {
      return next(); //No token, continue as unauthenticated
    }
  
    let verifiedToken;
    try {
      verifiedToken = verifySecretToken(token, TOKEN_TYPES.ACCESS);
      if (!verifiedToken?.userId) {
        return next(); // Invalid token payload, continue as unauthenticated
      }
    } catch (error) {
      // Log verification failures but don't block the request
      const errorMessage = error instanceof Error ? error.message : 'Unknown token verification error';
      eventsLogger(
        {
          event: 'OPTIONAL_AUTH_TOKEN_VERIFICATION_FAILED',
          context: 'applyOptionalAuthentication',
          error: errorMessage,
          tokenPayload: verifiedToken || null,
          time: new Date().toISOString()
        },
        logPath.auth
      );
      return next();
    }
  
    try {
      const { User } = getModels([USER]);
      const user = await User.findOne({
        _id: new toObjectId(verifiedToken.userId),
        role: verifiedToken.role
      })
      .select('_id role isActive email isSuspended isBlocked')
      .lean();
  
      if (!user) {
        return next(); // User not found, continue as unauthenticated
      }
  
      // Only attach user if account is in good standing
      if (!user.isSuspended && !user.isBanned) {
        req.user = {
          _id: toObjectId(user._id.toString()),
          role: user.role,
          isActive: user.isActive,
          email: user.email,
          ...(user.isSuspended !== undefined && { isSuspended: user.isSuspended }),
          ...(user.isBlocked !== undefined && { isBlocked: user.isBlocked })
        };
  
        eventsLogger(
          {
            event: 'OPTIONAL_AUTH_SUCCESS',
            message: 'User authenticated successfully (optional)',
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
            authenticatedAt: new Date().toISOString(),
            ip: req.ip
          },
          'auth-success.log'
        );
      }
  
      next();
    } catch (error) {
      // Log database/processing errors but don't block the request
      const errorMessage = error instanceof Error ? error.message : 'Unknown authentication error';
      eventsLogger(
        {
          event: 'OPTIONAL_AUTH_PROCESS_ERROR',
          error: errorMessage,
          tokenPayload: verifiedToken || null,
          refId: `OPT-AUTH-ERR-${Date.now()}`,
          route: req.originalUrl,
          method: req.method,
          ip: req.ip,
          timestamp: new Date().toISOString()
        },
        'auth-errors.log'
      );
      next();
    }
  });