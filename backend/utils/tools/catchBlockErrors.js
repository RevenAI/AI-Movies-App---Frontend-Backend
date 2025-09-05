import AppError from "./appError.js";
import {eventsLogger} from "../helpers/eventsLogger.helper.js";
import { isDevMode } from "../../config/settingsConfig.js";
import { logInDevMode } from "../helpers/env.helper.js";

/**
 * @desc    Enhanced global error handler for both transactional and non-transactional operations.
 * Handles MongoDB errors, Joi validations, transactions, and general exceptions with consistent formatting.
 *
 * @param   {Error} error - Error object from the failing operation
 * @param   {object} req - Express request object (REQUIRED for logging/context)
 * @param   {object} res - Express response object (REQUIRED for sending response)
 * @param   {Function} next - Express next middleware function (not called if response is sent)
 * @param   {ClientSession|null} [session=null] - Mongoose session object (optional for non-transactional ops)
 * @returns {Promise<void>}
 *
 * @example // Transactional PATCH/PUT/DELETE operation
 * try {
 * const session = await Model.startSession();
 * session.startTransaction();
 *
 * // Critical update operation
 * const result = await Model.findByIdAndUpdate(id, data, { session });
 *
 * await session.commitTransaction();
 * } catch (error) {
 * // Pass req, res, and next explicitly
 * await catchBlockErrors(error, req, res, next, session);
 * } finally {
 * session?.endSession();
 * }
 *
 * @example // Non-transactional GET operation
 * try {
 * const data = await Model.find();
 * res.json(data);
 * } catch (error) {
 * // Pass req, res, and next explicitly (session can be null or omitted)
 * await catchBlockErrors(error, req, res, next);
 * }
 *
 * @example // Joi validation in controller
 * try {
 * const validated = await schema.validateAsync(data, { abortEarly: false });
 * } catch (error) {
 * // Pass req, res, and next explicitly (session can be null or omitted)
 * await catchBlockErrors(error, req, res, next);
 * }
 *
 * @example // PATCH with conditional transaction
 * try {
 * const useTransaction = req.body.criticalUpdate;
 * const session = useTransaction ? await Model.startSession() : null;
 *
 * if (session) session.startTransaction();
 *
 * const result = await Model.updateOne(
 * { _id: id },
 * { $set: req.body },
 * { session, runValidators: true }
 * );
 *
 * if (session) {
 * await session.commitTransaction();
 * session.endSession();
 * }
 * } catch (error) {
 * // Pass req, res, and next explicitly
 * await catchBlockErrors(error, req, res, next, session);
 * }
 *
 * @errorhandling
 * - Joi validation errors: Returns 422 with detailed field-level messages
 * - MongoDB duplicate key (11000): Returns 400 with field name
 * - Transaction errors: Returns 500 with generic message
 * - CASL authorization errors: Returns 403
 * - Validation errors: Returns 400 with validator message
 * - All others: Returns 500 with original message or generic error
 *
 * @responseformat
 * // Joi Validation Error:
 * {
 * status: "error",
 * statusCode: 422,
 * message: "Validation failed",
 * validationErrors: [
 * { field: "email", message: "Invalid email format" },
 * { field: "password", message: "Password must be 8+ characters" }
 * ]
 * }
 *
 * // Other Errors:
 * {
 * status: "error",
 * statusCode: [code],
 * message: "[error message]",
 * [additionalData]
 * }
 */
const catchBlockErrors = async (error, res, session = null) => {
  // Convert all error types to proper Error instances
  if (!(error instanceof Error)) {
    try {
      error = error && typeof error === 'object' && Object.keys(error).length === 0
        ? new Error('Empty error object received')
        : new Error(JSON.stringify(error, Object.getOwnPropertyNames(error)));
    } catch {
      error = new Error('Unknown error occurred');
    }
  }

  const getErrorMessage = (err) => {
    try {
      if (err.name === 'ForbiddenError') return err.message || 'Authorization failed';
      if (err instanceof AppError) return err.message;
      return err.message || JSON.stringify(err, Object.getOwnPropertyNames(err));
    } catch {
      return 'Failed to extract error message';
    }
  };

  const handleAbortError = async (abortError) => {
    const separator = '─'.repeat(50);
    const errorLog = `\n${separator}\n${abortError.stack}\n${separator}\n`;
    await eventsLogger(errorLog, 'transaction_abort_errors.log');
    logInDevMode(`⚠️ Transaction Abort Error: ${errorLog}`);
  };

  const cleanupSession = async () => {
    if (!session || typeof session.endSession !== 'function') return;

    try {
      if (typeof session.inTransaction === 'function' && session.inTransaction()) {
        await session.abortTransaction();
      }
      await session.endSession();
      logInDevMode("✅ Session cleanup completed");
    } catch (abortError) {
      await handleAbortError(abortError);
    }
  };

  const handleJoiError = (joiError) => {
    if (!joiError.details) return null;
    
    const errors = joiError.details.map(detail => {
      const message = detail.message.replace(/['"]+/g, '');
      const field = detail.context?.label || detail.path.join('.');
      return { 
        field, 
        message,
        type: detail.type,
        ...(detail.context?.value && { value: detail.context.value })
      };
    });

    return new AppError(422, 'Validation failed', {
      isOperational: true,
      details: errors
    });
  };

  const handleSpecificErrors = () => {
    if (error.isJoi) return handleJoiError(error);
    if (error.name === 'ForbiddenError' || error.message?.includes('ability') || error.message?.includes('CASL')) {
      return new AppError(403, getErrorMessage(error) || 'Authorization failed', null, true);
    }
    // Autho Handle MongoDB duplicate key errors ONLY when not explicitly bypassed
    //see BypassDuplicateError.js that extends the AppError for more...
    if (error.code === 11000 && !(error.errorCode?.bypassDuplicateCheck)) {
      const field = Object.keys(error.keyValue || {})[0] || 'field';
      const value = error.keyValue?.[field] || 'value';
      return new AppError(409, `${field} '${value}' already exists`, {
        isConflict: true,
        field,
        value,
        isOperational: true
      });
    }
    if (error.message?.includes('Given transaction number')) {
      logInDevMode(`🔴 Transaction Error: ${getErrorMessage(error)}`);
      eventsLogger(error.stack, 'transaction_errors.log');
      return new AppError(500, 'Transaction error. Please try again');
    }
    if (error instanceof AppError) return error;

    return new AppError(
      error.statusCode || 500, 
      getErrorMessage(error),
      {
        originalError: {
          name: error.name || 'UnknownError',
          message: getErrorMessage(error),
          stack: error.stack || 'No stack trace available'
        }
      }
    );
  };

  try {
    await cleanupSession();
    const processedError = handleSpecificErrors();
    
    // Enhanced logging
    logInDevMode({
      errorDetails: '🔴 Error Details:',
      message: getErrorMessage(error),
      stack: error.stack || 'No stack trace',
      type: error.name || 'UnknownError',
      ...(error.code && { code: error.code }),
      ...(error.statusCode && { statusCode: error.statusCode }),
      ...(error.isJoi && { isJoi: true })
    });
    
    if (isDevMode) {
      await eventsLogger(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          error: {
            message: getErrorMessage(error),
            stack: error.stack || 'No stack trace',
            type: error.name || 'UnknownError',
            ...(error.isJoi && { 
              validationErrors: error.details?.map(d => ({
                field: d.context?.label || d.path.join('.'),
                message: d.message.replace(/['"]+/g, '')
              }))
            })
          },
          session: session ? 'active' : 'none'
        }, null, 2),
        'error_logs.json'
      );
    }
    
    // Send formatted error response
   // return res.status(processedError.statusCode).json(processedError.toClientFormat()); 
   if (res && !res.headersSent) {
    return res.status(processedError.statusCode).json(processedError.toClientFormat());
    }
  
  // If res is not available, just log it and rethrow
 logInDevMode("⚠️ Response object not available or headers already sent.");
  //throw processedError; //Optional: or return nothing if it’s not needed
  
  } catch (finalError) {
    console.error('💥 CRITICAL:', isDevMode
      ? JSON.stringify({
          type: 'error_handler_failure',
          timestamp: new Date().toISOString(),
          error: {
            name: finalError.name,
            message: getErrorMessage(finalError),
            code: finalError.code || 'UNKNOWN'
          }
        }, null, 2)
      : finalError
    );
    
  if (res && !res.headersSent) {
    return res.status(500).json({
      status: 'error',
      statusCode: 500,
      message: 'A critical error occurred'
    });
  }
}
};

export default catchBlockErrors;