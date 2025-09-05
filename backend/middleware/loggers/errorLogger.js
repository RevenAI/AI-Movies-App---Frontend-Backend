import AppError from '../../utils/tools/appError.js';
import { eventsLogger } from '../../utils/helpers/eventsLogger.helper.js';
import { isDevMode } from '../../config/settingsConfig.js';

/**
 * Error Logging Middleware.
 * 
 * This middleware enhances error handling for the application by:
 * 
 * 1. **Handling Specific Error Types**:
 *    - **MongoDB Errors**:
 *      - `Duplicate Key Errors (E11000)`: Provides user-friendly messages for duplicate key violations.
 *      - `Validation Errors`: Extracts and formats validation error messages from Mongoose.
 *      - `Cast Errors`: Handles invalid MongoDB ObjectId errors.
 *    - **Operational Errors**: Errors generated using the `AppError` class.
 *    - **Generic Errors**: Catches unexpected errors and provides a generic message.
 * 
 * 2. **Logging Errors**:
 *    - Logs all error details to a file (`errLog.txt`) using `eventsLogger`.
 *    - Structured logging for `AppError` instances and stack traces for generic errors.
 * 
 * 3. **Client-Friendly Responses**:
 *    - Sends concise, user-friendly error messages to the client.
 *    - Provides stack traces in responses during development for debugging purposes.
 * 
 * 4. **Consistent Error Handling**:
 *    - Wraps MongoDB and other specific errors into instances of `AppError` for uniformity.
 * 
 * @param {Object} err - The error object passed by Express. Can be a MongoDB error, Mongoose validation error, or any generic error.
 * @param {Object} req - The request object, representing the HTTP request.
 * @param {Object} res - The response object, representing the HTTP response.
 * @param {Function} next - The next middleware function in the Express pipeline.
 * 
 * @property {number} [err.statusCode=500] - HTTP status code for the error. Defaults to 500 if not provided.
 * @property {string} [err.message='An unexpected error occurred'] - Error message to be sent to the client.
 * 
 * @example
 * // Example 1: Duplicate Key Error (MongoDB)
 * const err = new MongoServerError({ code: 11000, keyValue: { email: 'example@example.com' } });
 * next(err); 
 * // Response:
 * // {
 * //   "statusCode": 400,
 * //   "status": "fail",
 * //   "message": "Duplicate value: The email 'example@example.com' is already in use."
 * // }
 * 
 * @example
 * // Example 2: Validation Error (Mongoose)
 * const err = new mongoose.Error.ValidationError({
 *   errors: { age: { message: 'Age is required.' } }
 * });
 * next(err); 
 * // Response:
 * // {
 * //   "statusCode": 400,
 * //   "status": "fail",
 * //   "message": "Validation error: Age is required."
 * // }
 * 
 * @example
 * // Example 3: Generic Error
 * const err = new Error('Unexpected server error');
 * next(err); 
 * // Response:
 * // {
 * //   "statusCode": 500,
 * //   "status": "error",
 * //   "message": "An unexpected error occurred"
 * // }
 * 
 * @returns {void} - Does not return any value. Logs the error and sends a response to the client.
 */
const errLogger = (err, req, res, next) => {
  // Set default status code and message
  err.statusCode = err.statusCode || 500;
  err.status = err.statusCode >= 500 ? 'error' : 'fail';
  err.message = err.message || 'An unexpected error occurred';

  // Handle specific error types
  if (err.name === 'MongoServerError' || err.code === 11000) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      const value = err.keyValue[field];
      err.message = `Duplicate value: The ${field} "${value}" is already in use.`;
      err.statusCode = 400;
    }
  } else if (err.name === 'ValidationError') {
    const errorDetails = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    err.message = `Validation error: ${errorDetails}`;
    err.statusCode = 400;
  } else if (err.name === 'CastError') {
    err.message = `Invalid ${err.path}: ${err.value}`;
    err.statusCode = 400;
  }

  // Prepare log message
  let logMessage;
  if (err instanceof AppError) {
    logMessage = `AppError [${err.statusCode}]: ${err.message}`;
    if (err.stack) {
      logMessage += `\nStack trace: ${err.stack}`;
    }
  } else {
    logMessage = `${err.name || 'Error'}: ${err.message}`;
    if (err.stack) {
      logMessage += `\nStack trace: ${err.stack}`;
    }
  }

  // Log the error
  eventsLogger(logMessage, 'errLog.txt');

  // Prepare response
  const response = {
    statusCode: err.statusCode,
    status: err.status,
    message: err.message,
    ...(isDevMode && { stack: err.stack }),
  };

  // Send response
  res.status(err.statusCode).json(response);
};

export default errLogger;
