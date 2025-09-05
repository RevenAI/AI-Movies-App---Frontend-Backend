import { MODEL_NAMES } from "../../models/helpers/getModels.model.js";
import { checkRequiredFields, handlerNullFields } from "../../utils/helpers/common.helper.js";
import { isPasswordMatch } from "../../utils/helpers/format.helpers.js";
import AppError from "../../utils/tools/appError.js";
import BaseController from "../base/base.controller.js";
import AsyncHandler from "express-async-handler";
import config from "../../config/settingsConfig.js";
import { USER_STATUS } from "../../lib/constants.js";
import findAuthUser from "../../utils/helpers/user.helper.js";
import { generateSecretTokens, TOKEN_TYPES } from "../../utils/helpers/jwt.helpers.js";
import { validatePassword } from "../../utils/helpers/validation.helpers.js";
import jwt from 'jsonwebtoken';
import { toObjectId } from "../../utils/tools/idConverter.js";

const USER = MODEL_NAMES.USER;

class AuthController extends BaseController {
  constructor() {
    super(USER);
    this.jwtConfig = config.jwtToken;
  }

 //================================================================================================ 
  /**
   * Stores refresh token in MongoDB
   * @param {string} userId - User ID
   * @param {string} refreshToken - Refresh token
   * @param {number} expiresIn - Expiration time in seconds
   */
  async _storeRefreshToken(userId, refreshToken, expiresIn) {
    const { User } = this._getModels([USER]);
    
    const expiresAt = new Date(Date.now() + expiresIn * 1000);
    
    await User.findByIdAndUpdate(
      userId,
      { 
        refreshToken,
        refreshTokenExpiresAt: expiresAt
      },
      { new: true }
    );
  }

  // Helper Methods
  _getRefreshTokenExpiry(rememberMe) {
    const { isDevMode, jwtToken } = config;
    const { refreshExpiresIn } = jwtToken;
    
    if (isDevMode) return refreshExpiresIn.dev;
    return rememberMe ? refreshExpiresIn.longer : refreshExpiresIn.prod;
  }

  _getAccessTokenExpiry() {
    return config.isDevMode 
      ? config.jwtToken.accessExpiresIn.dev 
      : config.jwtToken.accessExpiresIn.prod;
  }

  _setAuthCookie(res, tokenType, token, maxAge) {
    res.cookie(tokenType, token, {
     // httpOnly: true,
     // secure: config.isProdMode,
     // sameSite: config.isProdMode ? "None" : "Lax",
     // maxAge: maxAge * 1000,

     httpOnly: true,
     secure: true, //Required for SameSite=None
     sameSite: 'None', //Allows cross-origin requests (from Vercel to Render)
     maxAge: 24 * 60 * 60 * 1000, //1 day for example
    });
  }

  async _updateUserStatus(userId, status) {
    const { User } = this._getModels([USER]);
    await User.findByIdAndUpdate(
      userId,
      { 
        status,
        lastSeen: new Date()
      }
    );
  }
//===============================================================================================

/**
 * Authenticates a user and returns access tokens
 * @route POST /api/auth/login
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 * @returns {Object} JSON response with access token
 */
loginUser = AsyncHandler(async (req, res, next) => {
  this._setContext(req, res, next);

  handlerNullFields(req);

  //constants
  const requiredFields = {
      emailOrUsername: 'Email or Username',
      password: 'Password',
  }

  const { emailOrUsername, password, rememberMe = false } = req.body;
  
  const sanitizedEmailOrUsername = emailOrUsername.trim();
  const sanitizedPassword = password.trim();

    const passwordValidation = validatePassword(sanitizedPassword);
    if (!passwordValidation.isValid) {
        throw new AppError(400, `Password requirements: ${passwordValidation.message}`);
    }

  checkRequiredFields({
    emailOrUsername: sanitizedEmailOrUsername,
    password: sanitizedPassword
  }, USER, requiredFields)
  try {
    // Authentication
    const user = await findAuthUser(req, emailOrUsername);
    
    // Password verification
    if (!await isPasswordMatch(password, user.password)) {
      throw new AppError(401, 'Invalid credentials - please try again');
    }

    // Token generation
    const { accessToken, refreshToken } = await generateSecretTokens(
      user._id,
      user.role,
      user.username,
    );

    // Store refresh token in MongoDB
    // const refreshExpiresIn = this._getRefreshTokenExpiry(rememberMe);
    // await this._storeRefreshToken(user._id, refreshToken, refreshExpiresIn);

    // Set HTTP-only cookie
    const accessExpiresIn = this._getAccessTokenExpiry();
    this._setAuthCookie(res, TOKEN_TYPES.ACCESS, accessToken, accessExpiresIn);

    // Update user status
    if (user.status === USER_STATUS.OFFLINE) {
      await this._updateUserStatus(user._id, USER_STATUS.ONLINE);
    }

    // Response
    this._sendResponse({
      res,
      statusCode: 200,
      message: 'Authentication successful',
      data: { 
        // accessToken,
        // expiresIn: accessExpiresIn,
        user: {
          _id: user._id,
          username: user.username,
          role: user.role,
          avatar: user.profile?.avatar
        }
      }
    });

  } catch (error) {
    await this._catchBlockErrors(error);
  }
});

/**
 * Logs out the current user and clears authentication tokens
 * @route POST /api/auth/logout
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 * @returns {Object} JSON response confirming logout
 */
logoutUser = AsyncHandler(async (req, res, next) => {
  this._setContext(req, res, next);

  // Check authentication
  if (!this._isAuthenticated()) {
         throw new AppError(401, 'Access denied: Authentication required');
     }
     
  try {
      const { User } = this._getModels([USER]);
      
      if (!User) {
          throw new AppError(404, 'User model not found');
      }

      // Clear refresh token in database
      await User.findByIdAndUpdate(
          req.user._id,
          { 
              $unset: { 
                  refreshToken: 1,
                  refreshTokenExpiresAt: 1 
              },
              status: USER_STATUS.OFFLINE,
              lastSeen: new Date()
          }
      );

      // Clear HTTP-only cookies
      res.clearCookie(TOKEN_TYPES.ACCESS, {
          httpOnly: true,
          secure: config.isProdMode,
          sameSite: config.isProdMode ? "None" : "Lax",
          path: '/'
      });

      this._sendResponse({
          res,
          statusCode: 200,
          message: 'Logout successful',
          data: null
      });

  } catch (error) {
      await this._catchBlockErrors(error);
  }
});

/**
 * get current authenticated user payload
 * @route POST /api/auth/me
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 * @returns {Object} JSON response confirming logout
 */
getAuthenticatedUser = AsyncHandler(async (req, res, next) => {
  this._setContext(req, res, next);

  const token = req.cookies.ACCESS;

    //debugging
    console.log('[auth controller] raw token:', token)

  if (!token) {
    throw new AppError(401, 'Access denied: Not authenticated');
  }

  const verifiedToken = jwt.verify(token, config.jwtToken.accessSecret);

   //debugging
   console.log('[auth controller] verifies token:', verifiedToken)

   if (!verifiedToken?._id) {
     throw new AppError(401, 'Access denied: Session expired or invalid.');
   }

  const user = {
    _id: toObjectId(verifiedToken._id.toString()),
    role: verifiedToken.role,
    tokenType: verifiedToken.tokenType,
    audience: verifiedToken.aud
  };
  

  //debugging
  console.log('[auth controller] getAuthenticatedUser:', user)

  this._sendResponse({
    res,
    statusCode: 200,
    message: 'User is authenticated',
    data: user,
  });
});


/* 
getAuthenticatedUser = AsyncHandler(async (req, res, next) => {
  this._setContext(req, res, next);

  const token = req.cookies.ACCESS;

    //debugging
    console.log('[auth controller] raw token:', token)

  if (!token) {
    throw new AppError(401, 'Access denied: Not authenticated');
  }

 // const verifiedToken = verifySecretToken(token, TOKEN_TYPES.ACCESS);
  const verifiedToken = jwt.verify(token, config.jwtToken.accessSecret);

   //debugging
   console.log('[auth controller] verifies token:', verifiedToken)

   if (!verifiedToken?._id) {
     throw new AppError(401, 'Access denied: Session expired or invalid.');
   }

 // const accessToken = await generateSecretTokens(
 //   verifiedToken._id,
 //   verifiedToken.role,
 //   true,
 //   false
 // );

 //debugging
 //console.log('[auth controller] verifies token:', accessToken)

 // const accessExpiresIn = this._getAccessTokenExpiry();
 // this._setAuthCookie(res, TOKEN_TYPES.ACCESS, token, accessExpiresIn);

 // if (verifiedToken.status === USER_STATUS.OFFLINE) {
  //  await this._updateUserStatus(verifiedToken._id, USER_STATUS.ONLINE);
 // }

 // req.user = {
 // const user = {
 //   _id: toObjectId(verifiedToken._id.toString()),
 //   role: verifiedToken.role,
 //   isActive: verifiedToken.isActive,
 //   status: user.status,
 //   email: verifiedToken.email,
 //   username: verifiedToken.username,
 //   avatar: verifiedToken.profile?.avatar,
  //  ...(verifiedToken.isSuspended !== undefined && { isSuspended: verifiedToken.isSuspended }),
  //  ...(verifiedToken.isBlocked !== undefined && { isBlocked: verifiedToken.isBlocked }),
  //};

  const user = {
    _id: toObjectId(verifiedToken._id.toString()),
    role: verifiedToken.role,
    tokenType: verifiedToken.tokenType,
    audience: verifiedToken.aud
  };
  

  //debugging
  console.log('[auth controller] getAuthenticatedUser:', user)

  this._sendResponse({
    res,
    statusCode: 200,
    message: 'User is authenticated',
   // data: req.user,
    data: user,
  });
});
 */

}

export default new AuthController();