import AppError from "../tools/appError.js";
import sanitize from "sanitize-html";
import bcrypt from 'bcryptjs';

/**
 * Formats a given string based on a specified formatting flag.
 * 
 * - If `flag` is 1, the string is converted to uppercase.
 * - If `flag` is 2, the string is capitalized (first letter uppercase, rest lowercase).
 * - If `flag` is 3, the string is converted to lowercase.
 * - If `flag` is 4, the string is converted to title case (first letter of each word uppercase).
 *
 * @param {string} string - The input string to be formatted.
 * @param {number} flag - An integer indicating the format type:
 *                        1 = uppercase, 2 = capitalize, 3 = lowercase, 4 = title case.
 * @returns {string} - The formatted string, or an error message if inputs are invalid.
 *
 * @throws {Error} - If either argument is missing or invalid.
 */
function formatString(string, flag) {
    if (typeof string !== 'string' || typeof flag !== 'number') {
        throw new AppError(400, 'Both arguments are required: a string and a flag (number).');
    }

    if (![1, 2, 3, 4].includes(flag)) {
        throw new AppError(400, 'Invalid flag value. Use 1 (uppercase), 2 (capitalize), 3 (lowercase), or 4 (title case).');
    }

    switch (flag) {
        case 1:
            return string.toUpperCase();
        case 2:
            return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
        case 3:
            return string.toLowerCase();
        case 4:
            return string
                .toLowerCase()
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        default:
            throw new AppError(400, 'Unexpected flag value.');
    }
}

/**
 * Sanitizes a string by removing any HTML tags or dangerous attributes
 * to prevent XSS and other injection attacks.
 * 
 * @param {string} str - The string to sanitize.
 * @returns {string} - The sanitized string.
 */
  const sanitizeString = (str) => {
    if (typeof str !== 'string') {
      throw new AppError(400, `Invalid input: ${str} expected string value`);
    }
    return sanitize(str.trim(), {
      allowedTags: [],
      allowedAttributes: {}
    });
  };


/**
   * Hashes a password using bcrypt with a default salt rounds of 10.
   * 
   * @param {string} password - The plaintext password to hash.
   * @returns {Promise<string>} A promise that resolves to the hashed password.
   * @throws {AppError} If hashing fails.
   */
async function hashPassword(password) {
    if (!password || typeof password !== 'string') {
      throw new AppError(403, 'Invalid password provided.');
    }
  
    try {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password, salt);
      return hash;
    } catch (error) {
      throw new AppError(400, `Failed to hash password: ${error.message}`);
    }
  }
  
/**
 * Compares a plaintext password with a hashed password to check if they match.
 * 
 * @param {string} password - The plaintext password to compare.
 * @param {string} hash - The hashed password to compare with.
 * @returns {Promise<boolean>} A promise that resolves to true if passwords match, false otherwise.
 * @throws {Error} If any input is invalid or if comparison fails.
 */
async function isPasswordMatch(password, hash) {

  try {
    const match = await bcrypt.compare(password, hash);
    return match;
  } catch (error) {
    if (config.isDevMode) {
      throw new AppError(422, `Password comparison failed: ${error.message}`);
    } else {
      throw new AppError(422, `Incorrect password. Please try again.`);
    }
    
  }
}

export {
    formatString,
    sanitizeString,
    hashPassword,
    isPasswordMatch
}
  