import { isDevMode } from '../../config/settingsConfig.js';
import { eventsLogger } from '../helpers/eventsLogger.helper.js';

class AppError extends Error {
  /**
   * Creates an application-specific error instance.
   * 
   * @param {number} statusCode - HTTP status code (e.g., 400, 404).
   * @param {string} message - Error message for the client.
   * @param {Object} [errorCode] - Optional custom error code/details for debugging.
   * @param {boolean} [isOperational=true] - Indicates whether the error is operational (vs. a bug).
   * @param {boolean} [logError=true] - Whether the error should be logged.
   * @param {string} [name] - Custom name for the error (e.g., system errors like ENOENT).
   */
  constructor(
    statusCode,
    message,
    errorCode = null,
    isOperational = true,
    logError = true,
    name = null
  ) {
    super(message);

    this.statusCode = statusCode || 500;
    this.status = this.getStatusByCode(statusCode);
    this.errorCode = errorCode;
    this.isOperational = isOperational;
    this.logError = logError;
    this.timestamp = new Date();
    this.name = name || 'AppError';

    if (isDevMode) {
      Error.captureStackTrace(this, this.constructor);
    }

    if (this.logError) {
      this.logToFile();
    }
  }

  /**
   * Logs the error to the specified log file.
   */
  async logToFile() {
    const separator = '................................................';
    const logMessage = `\n${separator}\n${this.name || 'Error'}: ${this.message}\nStack trace: ${this.stack}\n${separator}`;
    await eventsLogger(logMessage, 'resLog.txt');
  }

   /**
   * Returns the appropriate status text based on status code
   * @param {number} statusCode - HTTP status code
   * @returns {string} - 'fail', 'error', or custom status
   */
   getStatusByCode(statusCode) {
    const statusMap = {
      // 4xx Client Errors
      400: 'bad_request',
      401: 'unauthorized',
      403: 'forbidden',
      404: 'not_found',
      405: 'method_not_allowed',
      409: 'conflict',
      422: 'validation_error',
      429: 'too_many_requests',
      
      // 5xx Server Errors
      500: 'internal_server_error',
      501: 'not_implemented',
      502: 'bad_gateway',
      503: 'service_unavailable',
      504: 'gateway_timeout'
    };

    // Return custom status if defined, otherwise fallback to generic
    return statusMap[statusCode] || 
           (`${statusCode}`.startsWith('4') ? 'fail' : 'error');
  }

  /**
   * Formats the error for client-facing responses.
   * @returns {Object} - Error details for the client.
   */
  toClientFormat() {
    const baseResponse = {
      statusCode: this.statusCode,
      status: this.status,
      message: this.message,
      ...(this.errorCode && { errorCode: this.errorCode }),
    };

    // Include validation errors if they exist
    if (this.errorCode?.validationErrors || this.errorCode?.details) {
      return {
        ...baseResponse,
        errors: this.errorCode.validationErrors || this.errorCode.details
      };
    }

    return baseResponse;
  }

  // Static factory methods for common errors
  static BadRequest(message, errorCode = null) {
    return new AppError(400, message, errorCode);
  }

  static Unauthorized(message, errorCode = null) {
    return new AppError(401, message, errorCode);
  }

  static Forbidden(message, errorCode = null) {
    return new AppError(403, message, errorCode);
  }

  static NotFound(message, errorCode = null) {
    return new AppError(404, message, errorCode);
  }

  static UnprocessableEntity(message, errorCode = null) {
    return new AppError(422, message, errorCode);
  }

  static InternalServerError(message = 'Something went wrong.', errorCode = null) {
    return new AppError(500, message, errorCode, false);
  }

  static FromSystemError(systemError) {
    const { code, message, stack, name } = systemError;
    const statusCode = code === 'ENOENT' ? 404 : 500;
    const isOperational = code === 'ENOENT' || code === 'EACCES';
    return new AppError(
      statusCode,
      message || 'A system error occurred.',
      code,
      isOperational,
      true,
      name
    );
  }
}

export default AppError;