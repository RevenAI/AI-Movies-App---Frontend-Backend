import getModels from "../../models/helpers/getModels.model.js";
import catchBlockErrors from "../../utils/tools/catchBlockErrors.js";
import { USER_ROLES } from "../../lib/constants.js";
import AppError from "../../utils/tools/appError.js";

class BaseController {
    constructor(modelName) {
        this.modelName = modelName;
    }

    /**
     * Set request context and initialize logging context
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware
     * @example
     * this._setContext(req, res, next);
     */
    _setContext(req, res, next) {
        this.req = req;
        this.res = res;
        this.next = next;
        
      //  this._logContext = {
      //  userId: req.user?._id,
      //  ip: req.ip,
      //  method: req.method,
      //  path: req.path
      //  };

       // this.allowDebugging = lg.log_in_controller;
    }

    /**
     * Fetches model instances for the given names.
     * @param {string[]} modelNames - Array of model names.
     * @returns {Object} Models keyed by name.
     * @throws {AppError.BadRequest} If invalid names provided.
     */
    _getModels(modelNames) {
        return getModels(modelNames); 
    }

    /**
     * Sends a standardized JSON response
     * @param {Object} params - Response parameters
     * @param {Object} params.res - Express response object
     * @param {number} [params.statusCode=200] - HTTP status code
     * @param {string} [params.message='Success'] - Response message
     * @param {*} [params.data=null] - Response payload data
     * @param {Object} [params.meta=null] - Additional metadata (e.g. pagination info)
     * @param {Object} [params.error=null] - Error details (for error responses)
     * @param {string} [params.stack=null] - Error stack trace (development only)
     * @returns {Object|void} Express response object or nothing if headers already sent
     * 
     * @example
     * 1. Successful response with data
     * _sendResponse({ res, statusCode: 200, data: user });
     * 
     * 2. Not found error
     * _sendResponse({ res, statusCode: 404, message: 'User not found' });
     * 
     * 3. Server error with stack trace (dev mode only)
     * _sendResponse({ res, statusCode: 500, message: 'Server error', error: err.message, stack: err.stack });
     */
     _sendResponse({
      res,
      statusCode = 200,
      message = 'Success',
      data = null,
      meta = null,
      error = null,
      stack = null
    }) {
     // if (res.headersSent) return;
    
      const responsePayload = {
        statusCode,
        status: statusCode < 400 ? 'success' : 'error',
        message,
        ...(data !== null && { data }),
        ...(meta && { meta })
      };
    
      if (statusCode >= 400) {
        responsePayload.error = error || message;
        if (config.isDevMode && stack) {
          responsePayload.stack = stack;
        }
      }
    
      res.setHeader('Content-Type', 'application/json');
    
      if (statusCode === 200 && res.req.method === 'GET') {
        res.setHeader('Cache-Control', 'public, max-age=60');
      }
    
      return res.status(statusCode).json(responsePayload);
    }
    
    /**
     * @description Simple helper to centralize error handling
     * @param {Error} error - Caught error object 
     * @param {ClientSession|null} [session=null] - MongoDB session (if in transaction)
     * @returns {Promise<void>}
     */
    async _catchBlockErrors(error, session = null) {
      return await catchBlockErrors(error, this.res, session);
    }

    /**
     * Checks if the authenticated user has admin privileges
     * @returns {boolean} True if user is authenticated and has ADMIN role, false otherwise
     * @throws {AppError} 401 - If request is missing authentication
     * @example
     * // Basic usage
     * if (this._isAdmin()) {
     *   // Perform admin-only action
     * }
     * 
     * // With error handling
     * try {
     *   if (this._isAdmin()) {
     *     // Admin action
     *   }
     * } catch (error) {
     *   // Handle unauthorized access
     * }
     */
    _isAdmin() {
        if (!this.req?.user) {
            throw new AppError(401, 'Access denied: Authentication required');
        }
        
        return this.req.user.role === USER_ROLES.ADMIN;
    }

  
    /**
   * Checks if the current request is authenticated
   * @returns {boolean} True if authenticated (has valid user session), false otherwise
   * @throws {AppError.BadRequest} If the request object is missing
   * @description
   * This helper method verifies if the current request has an authenticated user session.
   * It checks for the presence of both the user object and user ID.
   * 
   * @example
   * // In a controller method:
   * if (!this._isAuthenticated()) {
   *   throw new AppError.Unauthorized('Authentication required');
   * }
   * 
   * @example
   * // Middleware usage:
   * const isAuth = controller._isAuthenticated();
   * if (!isAuth) return next(new Error('Not authenticated'));
   */
  _isAuthenticated() {
    if (!this.req) {
        throw new AppError(400, 'Missing required request header.');
    }

    return !!(this.req.user && this.req.user._id);
  }

}

export default BaseController;