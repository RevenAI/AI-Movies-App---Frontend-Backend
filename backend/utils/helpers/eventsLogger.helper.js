import { promises as fsPromise } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { format } from 'date-fns';
import { v4 as uuid } from 'uuid';
import { isDevMode } from '../../config/settingsConfig.js';

// Resolve __dirname in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Logs are always written to /src/logs
export const logDir = path.resolve(__dirname, '../../logs');

/**
 * Logs an event to a file with UUID and timestamp.
 * Format includes visual separator for clarity.
 *
 * @param {string|object} message - A string message or an object representing the log entry.
 * @param {string} logFileName - Name of the file to write to (e.g. "authLog.txt").
 * @returns {Promise<void>}
 */
export const eventsLogger = async (message, logFileName) => {
  const dateTime = format(new Date(), 'dd-MM-yyyy HH:mm:ss');
  const requestId = uuid();

  let formattedMessage = '';

  if (typeof message === 'string') {
    formattedMessage = `Message: ${message}`;
  } else if (typeof message === 'object' && message !== null) {
    const keyValueLines = Object.entries(message)
      .map(([key, val]) => {
        let valueToLog;
        try {
          valueToLog = typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val);
        } catch {
          valueToLog = '[Unserializable]';
        }
        return `${key}: ${valueToLog}`;
      })
      .join('\n');
    formattedMessage = keyValueLines;
  } else {
    formattedMessage = 'Message: [Invalid log content]';
  }

  const fullLog = [
    '========================================',
    `📅 Request Date: ${dateTime}`,
    `🆔 Request ID: ${requestId}`,
    formattedMessage,
    '========================================\n',
  ].join('\n');

  if (isDevMode) {
    console.log('[LOG OUTPUT]\n' + fullLog);
  }

  const logFilePath = path?.join(logDir, logFileName);

  try {
    await fsPromise.access(logDir);
  } catch {
    await fsPromise.mkdir(logDir, { recursive: true });
  }

  await fsPromise.appendFile(logFilePath, fullLog);
};