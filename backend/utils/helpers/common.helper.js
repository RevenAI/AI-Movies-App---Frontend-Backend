import AppError from "../tools/appError.js";
import { toObjectId } from "../tools/idConverter.js";
import BypassDuplicateError from "../tools/bypassDuplicateError.js";

/**
 * Validates that all required fields are present in the request data
 * 
 * @param {Object} data - Data object to validate
 * @param {string} [entityType='entity'] - Name of entity being validated
 * @param {Object} requiredFields - Field keys to human-readable labels mapping
 * 
 * @throws {AppError} 400 - If validation fails with detailed error info
 * 
 * @example
 * checkRequiredFields(req.body, 'user', {
 *   username: 'Username',
 *   email: 'Email',
 *   password: 'Password'
 * });
 */
export const checkRequiredFields = (data, entityType = 'entity', requiredFields) => {
  // Validate input parameters
  if (!data || typeof data !== 'object') {
      throw new AppError(400, 'Invalid data object provided');
  }

  if (!requiredFields || typeof requiredFields !== 'object' || !Object.keys(requiredFields).length) {
      throw new AppError(400, 'No valid required fields configuration provided');
  }

  // Find missing fields
  const missing = Object.entries(requiredFields)
      .filter(([key]) => !data[key] && data[key] !== 0) // handles undefined/null/empty string
      .map(([_, label]) => label);

  if (missing.length) {
    const isOne = missing.length === 1;
      throw new AppError(400, 
          `Missing required ${entityType} field${isOne ? '' : 's'}: ${missing.join(', ')}`,
          'VALIDATION_ERROR' //Optional error code
      );
  }
};




/**
 * Checks if a given username is valid based on defined rules.
 * 
 * Rules:
 * - Must start with a letter (a-z or A-Z)
 * - Can contain letters, numbers, @, _ and -
 * - No spaces or special characters
 * - Minimum length: 3
 * - Maximum length: 30
 *
 * @param {string} username - The username string to validate
 * @returns {boolean} True if the username is valid, otherwise false
 */
export const isValidUsername = (username) => {
    if (typeof username !== 'string') {
        return false;
    }

    const USERNAME_REGEX = /^[a-zA-Z][a-zA-Z0-9@_-]*$/;
  
    return (
        username.length >= 3 &&
        username.length <= 30 &&
        USERNAME_REGEX.test(username)
    );
};

/**
 * @desc    Checks for duplicate fields in a collection.
 *          Reports all duplicate fields at once with optional user-friendly field aliases.
 * @param   {Model} model - Mongoose model to query
 * @param   {Object} query - Fields to check and exclusion criteria
 * @param   {Object} options - Configuration options
 * @param   {ClientSession} [options.session] - MongoDB session
 * @param   {string} [options.customMessage] - Custom error message
 * @param   {boolean} [options.allowBypass=false] - Whether to throw BypassDuplicateError instead of AppError
 * @param   {Object} [options.fieldAliases] - Mapping of field names to user-friendly display names
 * @throws  {AppError} 400 - If no valid fields provided
 * @throws  {AppError|BypassDuplicateError} 409 - If duplicates are found (includes all duplicates at once)
 *
 * @example
 * // Basic usage
 * await checkDuplicateEntities(UserModel, { email: 'test@example.com' });
 * 
 * @example
 * // With exclusion and session
 * await checkDuplicateEntities(MovieModel, { 
 *   title: 'Inception',
 *   _id: { $ne: existingMovie._id } 
 * }, {
 *   session: txnSession,
 *   allowBypass: true
 * });
 *
 * @example
 * // With field aliases for user-friendly messages
 * await checkDuplicateEntities(UserModel, {
 *   username: 'john_doe',
 *   email: 'john@example.com'
 * }, {
 *   fieldAliases: {
 *     username: 'Username',
 *     email: 'Email Address'
 *   }
 * });
 */
export const checkDuplicateEntities = async (
  model,
  query = {},
  {
    session = null,
    customMessage = null,
    allowBypass = false,
    fieldAliases = {}
  } = {}
) => {
  // Separate query operators from field values
  const operators = {};
  const fieldsToCheck = {};

  Object.entries(query).forEach(([key, value]) => {
    if (key.startsWith('$')) {
      // Handle query operators
      operators[key] = value;
    } else if (value !== undefined && value !== null) {
      if (typeof value === 'object' && value.$ne) {
        // Handle exclusion operator for this field
        operators[key] = { $ne: toObjectId(value.$ne) };
      } else {
        // Handle regular field values
        fieldsToCheck[key] = typeof value === 'string' 
          ? (key === 'email' ? value.toLowerCase().trim() : value.trim())
          : value;
      }
    }
  });

  if (Object.keys(fieldsToCheck).length === 0) {
    throw new AppError(400, 'No valid fields provided for duplicate check', {
      code: 'NO_VALID_FIELDS'
    });
  }

  // Build individual queries for each field with all operators
  const fieldQueries = Object.entries(fieldsToCheck).map(([key, value]) => ({
    [key]: value,
    ...operators // Include all operators in each query
  }));

  // Execute parallel queries to find all duplicates
  const duplicateResults = await Promise.all(
    fieldQueries.map(fieldQuery => 
      model.findOne(fieldQuery)
        .select(Object.keys(fieldsToCheck).join(' '))
        .session(session)
        .lean()
    )
  );

  // Collect all duplicate fields and their values
  const allDuplicates = {};
  duplicateResults.forEach((result, index) => {
    if (result) {
      const field = Object.keys(fieldsToCheck)[index];
      allDuplicates[field] = {
        value: fieldsToCheck[field],
        existingId: result._id,
        fieldAlias: fieldAliases[field] || field
      };
    }
  });

  if (Object.keys(allDuplicates).length > 0) {
    const duplicateFields = Object.keys(allDuplicates);
    const conflictingValues = Object.fromEntries(
      Object.entries(allDuplicates).map(([field, data]) => [field, data.value])
    );

    const message = customMessage || generateDefaultMessage(allDuplicates, fieldAliases);
    const errorData = {
      code: 'MULTIPLE_DUPLICATE_ENTRIES',
      duplicateFields,
      conflictingValues,
      existingEntities: Object.fromEntries(
        Object.entries(allDuplicates).map(([field, data]) => [field, data.existingId])
      ),
      fieldAliases
    };

    if (allowBypass) {
      throw new BypassDuplicateError(
        message,
        errorData,
        duplicateFields,
        conflictingValues,
        fieldAliases
      );
    } else {
      throw new AppError(409, message, errorData);
    }
  }
};

const generateDefaultMessage = (duplicates, aliases = {}) => {
  const fieldEntries = Object.entries(duplicates);
  
  if (fieldEntries.length === 1) {
    const [field, data] = fieldEntries[0];
    const displayName = aliases[field] || field;
    return `${displayName} '${data.value}' already exists. Please use a different ${displayName}.`;
  }

  const fieldList = fieldEntries.map(([field, data]) => {
    const displayName = aliases[field] || field;
    return `${displayName} '${data.value}'`;
  }).join(', ');

  return `${fieldList} already exist. Please use unique value.`;
};

/**
 * Checks if the request body is empty or null and throws an error if it is.
 * @param {Object} req - The request object.
 * @param {Object} req.body - The request body to validate.
 * @throws {AppError} Throws a 400 error if the request body is empty or missing.
 */
export const handlerNullFields = (req) => {
  if (!req?.body || !Object.keys(req.body).length) {
    throw new AppError(400, 'No credentials provided');
  }
};