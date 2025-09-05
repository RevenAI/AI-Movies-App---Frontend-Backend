import { isDevMode, isProdMode, isTestMode } from "../../config/settingsConfig.js";

/**
 * Logs a message to the console only in development mode.
 * It can accept a string or an object and formats the log message.
 *
 * @param {string|object} message - The message to log (either a string or an object).
 */
export const logInDevMode = (message) => {
  if (!isDevMode) return;

  if (isDevMode) {
    const timestamp = new Date().toISOString();
    const logLevel = 'INFO';
    
    if (typeof message === 'string') {
      console.log(
        `\x1b[36m[${timestamp}] [${logLevel}] [DEV LOG]:\x1b[0m ${message}`
      );
    } else if (typeof message === 'object') {
      console.log(
        `\x1b[36m[${timestamp}] [${logLevel}] [DEV LOG]:\x1b[0m`,
        JSON.stringify(message, null, 2)
      );
    }
  }
};

/**
 * Returns a message based on the current environment (production, development, or test).
 *
 * @param {string} othersMsg - The message to return in development or test environments.
 * @param {string} productionMsg - The message to return in the production environment.
 * @returns {string} The appropriate message based on the current environment.
 * @throws {Error} If either of the provided messages is not a string.
 */
export function logEnvBasedMsg(othersMsg, productionMsg) {
  if (typeof othersMsg !== 'string' || typeof productionMsg !== 'string') {
    throw new AppError(400, 'Error: Both messages must be strings.');
  }

  if (isProdMode) {
    return productionMsg;
  } else if (isDevMode || isTestMode) {
    console.log(othersMsg);
    return othersMsg;
  }

  // Fallback in case environment is unknown
  return productionMsg;
}
