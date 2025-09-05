import AsyncHandler from 'express-async-handler'; 
import { verifySecretToken, TOKEN_TYPES } from '../../utils/helpers/jwt.helpers.js';
import AppError from '../../utils/tools/appError.js';
import { eventsLogger } from '../../utils/helpers/eventsLogger.helper.js';
import { isDevMode, logPath } from '../../config/settingsConfig.js';
import { toObjectId } from '../../utils/tools/idConverter.js';
import getModels, { MODEL_NAMES } from '../../models/helpers/getModels.model.js';

const USER = MODEL_NAMES.USER;

const isAuthenticated = AsyncHandler(async (req, res, next) => {

   //debuging
//   console.debug({
//    path: '[isAuthenticated] Cookies Object:',
//    cokiesObj: req.cookies
//  })


  const token = req.cookies?.ACCESS || req.header('Authorization')?.replace('Bearer ', '');

    //debuging
//   console.debug({
//    path: '[isAuthenticated] Cookies Object:',
//    cookies: req.cookies,
//    tokenFromHeader: req.header('Authorization'),
//    extractedHeaderToken: req.header('Authorization')?.replace('Bearer ', ''),
//    extractedCookieToken: req.cookies?.ACCESS,
//  });

  if (!token) {
    eventsLogger(
      {
        event: 'AUTH_TOKEN_MISSING',
        message: 'Access token is missing',
        context: 'isAuthenticated',
        sourceIP: req.ip,
        userAgent: req.get('User-Agent'),
        attemptedAt: new Date().toISOString()
      },
      'auth-errors.log'
    );
    throw new AppError(401, 'Unauthorized access: Please log in to access this resource');
  }

  let verifiedToken;
  try {
    verifiedToken = verifySecretToken(token, TOKEN_TYPES.ACCESS);
    if (!verifiedToken?._id) {
      throw new AppError(401, 'Access denied: Your session has expired or is invalid');
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown token verification error';
    eventsLogger(
      {
        event: 'AUTH_TOKEN_VERIFICATION_FAILED',
        context: 'isAuthenticated',
        error: errorMessage,
        tokenPayload: verifiedToken || null,
        time: new Date().toISOString()
      },
      logPath.auth
    );
    throw new AppError(401, 
      errorMessage.includes('expired') 
        ? 'Your session has expired' 
        : 'Invalid authentication token'
    );
  }

  try {
    const { User } = getModels([USER])
    const user = await User.findOne({
      _id: new toObjectId(verifiedToken._id),
      role: verifiedToken.role
    })
    .select('_id role isActive email isSuspended isBlocked')
    .lean();

    if (!user) {
      throw new AppError(404, 'Account not found or no longer exists');
    }

    if (user.isSuspended || user.isBanned) {
      throw new AppError(401, 
        `Access denied: Your account has been ${user.isBanned ? 'banned' : 'suspended'}. Contact support.`
      );
    }
  
    //Attach user to request
    req.user = {
      _id: toObjectId(user._id.toString()),   
      role: user.role,
      status: user.status,
      isActive: user.isActive,
      email: user.email,
      username: user.username,
      avatar: user.profile?.avatar,
      ...(user.isSuspended !== undefined && { isSuspended: user.isSuspended }),
      ...(user.isBlocked !== undefined && { isBlocked: user.isBlocked }),
    };

    eventsLogger(
      {
        event: 'AUTH_SUCCESS',
        message: 'User authenticated successfully',
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        authenticatedAt: new Date().toISOString(),
        ip: req.ip
      },
      'auth-success.log'
    );

    next();
  } catch (error) {
    const statusCode = error instanceof AppError ? error.statusCode : 500;
    const errorMessage = error instanceof Error ? error.message : 'Unknown authentication error';
    
    eventsLogger(
      {
        event: 'AUTH_PROCESS_ERROR',
        error: errorMessage,
        tokenPayload: verifiedToken || null,
        refId: `AUTH-ERR-${Date.now()}`,
        route: req.originalUrl,
        method: req.method,
        ip: req.ip,
        timestamp: new Date().toISOString()
      },
      'auth-errors.log'
    );

    res.status(statusCode).json({
      success: false,
      statusCode,
      message: errorMessage,
      ...(isDevMode && error instanceof Error && {
        stack: error.stack
      })
    });
  }
});

export default isAuthenticated;