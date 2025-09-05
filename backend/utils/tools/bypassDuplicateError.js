import AppError from "./appError.js";

/**
 * @class BypassDuplicateError
 * @extends AppError
 * @desc Specialized error for cases where duplicate checks are already handled in controllers.
 *       Uses HTTP 409 Conflict status code by default. Automatically parses MongoDB E11000 errors.
 * 
 * @param {string|Error} [message='Duplicate entry detected'] - Custom error message or original error
 * @param {Object} [errorCode] - Additional error details
 * @param {string} [field] - Field causing the conflict
 * @param {*} [value] - Conflicting value
 * 
 * @example
 * // Basic usage
 * throw new BypassDuplicateError('Email already registered', null, 'email', email);
 * 
 * // With MongoDB error
 * try {
 *   await user.save();
 * } catch (err) {
 *   if (err.code === 11000) {
 *     throw new BypassDuplicateError(err);
 *   }
 *   throw err;
 * }
 */
export default class BypassDuplicateError extends AppError {
    constructor(
        message = 'Duplicate entry detected',
        errorCode = null,
        field = null,
        value = null
    ) {
        // Handle case when a MongoDB error is passed directly
        if (message instanceof Error && message.code === 11000) {
            const mongoError = message;
            const parsed = this._parseMongoDuplicateError(mongoError);
            
            super(409, parsed.message, {
                isConflict: true,
                bypassDuplicateCheck: true,
                ...parsed.details,
                originalError: this._sanitizeMongoError(mongoError)
            }, true, true, 'BypassDuplicateError');
        } else {
            // Original behavior for manual errors
            super(409, message, {
                ...errorCode,
                isConflict: true,
                ...(field && { field }),
                ...(value && { value }),
                bypassDuplicateCheck: true
            }, true, true, 'BypassDuplicateError');
        }
        
        Object.setPrototypeOf(this, BypassDuplicateError.prototype);
    }

    /**
     * Parses MongoDB duplicate key error into human-readable format
     * @private
     */
    _parseMongoDuplicateError(error) {
        try {
            // Default values if parsing fails
            let message = 'Duplicate key error';
            let details = { code: 'E11000' };

            if (error.message) {
                // Extract field and value from error message
                const match = error.message.match(/dup key: { (.+): "(.+)" }/);
                if (match) {
                    const field = match[1];
                    const value = match[2];
                    message = `${field} '${value}' already exists`;
                    details = {
                        field,
                        value,
                        code: 'DUPLICATE_KEY',
                        duplicateFields: [field],
                        conflictingValues: { [field]: value }
                    };
                }

                // Extract collection name if available
                const collectionMatch = error.message.match(/collection: (\w+\.\w+)/);
                if (collectionMatch) {
                    details.collection = collectionMatch[1];
                }
            }

            return { message, details };
        } catch (parseError) {
            return {
                message: 'Duplicate entry detected',
                details: { code: 'E11000', originalError: error.message }
            };
        }
    }

    /**
     * Sanitizes MongoDB error for logging
     * @private
     */
    _sanitizeMongoError(error) {
        return {
            name: error.name,
            message: error.message,
            code: error.code,
            stack: error.stack,
            // Include additional MongoDB specific properties if needed
            ...(error.keyPattern && { keyPattern: error.keyPattern }),
            ...(error.keyValue && { keyValue: error.keyValue })
        };
    }
}