import { UAParser } from 'ua-parser-js';
import { eventsLogger } from '../../utils/helpers/eventsLogger.helper.js';
import axios from 'axios';
import { isDevMode, logPath } from '../../config/settingsConfig.js';

/**
 * Express middleware that logs HTTP request details:
 * - Method, Origin, URL, User-Agent, IP, Geolocation (via ip-api.com)
 * - Saves logs to file and prints to console in dev mode
 *
 * @param req Express Request
 * @param res Express Response
 * @param next Express NextFunction
 * @returns void
 *
 * @example
 * import { reqLogger } from './middlewares/reqLogger.js';
 * app.use(reqLogger);
 */
export const reqLogger = async (req, res, next) => {
  const origin = req.headers.origin || 'Unknown origin';
  const userAgentString = req.headers['user-agent'] || 'Unknown UA';
  const parser = new UAParser(userAgentString);
  const userAgentData = parser.getResult();

  const userIP = req.headers['x-forwarded-for']?.toString().split(',')[0] || req.socket.remoteAddress || 'Unknown IP';

  let location = 'Location information unavailable';
  try {
    const geo = await axios.get(`http://ip-api.com/json/${userIP}`);
    const { city, regionName, country } = geo.data;
    if (city && regionName && country) {
      location = `${city}, ${regionName}, ${country}`;
    }
  } catch (err) {
    if (isDevMode) {
      console.error('❌ Error fetching IP location:', err.message);
    }
  }

  const logMessage = `
==================== REQUEST LOG ====================
🧭 Method: ${req.method}
🌍 Origin: ${origin}
🔗 URL: ${req.originalUrl}
🧠 User-Agent: ${JSON.stringify(userAgentData, null, 2)}
📍 Location: ${location}
🌐 IP Address: ${userIP}
=====================================================
`;

  eventsLogger(logMessage, logPath.request);

  if (isDevMode) {
    console.log(`[REQUEST] ${req.method} ${req.path}`);
  }

  next();
};