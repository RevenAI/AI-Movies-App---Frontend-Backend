import { isProdMode } from '../settingsConfig.js';
import { allowedOrigins } from './allowedOrigins.js';

const corsConfig = (req, res, next) => {
  const origin = req.headers.origin;

  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");

  // Add allowed headers
  res.setHeader(
    "Access-Control-Allow-Headers", 
    "Content-Type, Authorization, x-user-role"
  );
  
  // Expose custom headers to the client
  res.setHeader(
    "Access-Control-Expose-Headers", 
    "X-Authenticated-User, X-Auth-Model, X-Token-Expiry, X-School-Id, X-User-Role"
  );
  
  res.setHeader("Access-Control-Max-Age", "3600"); // Cache preflight for 1 hour

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else if (origin) {
    if (!isProdMode) {
      console.log("Invalid origin:", origin);
    }
  }

  if (req.method === "OPTIONS") {
    res.status(200).end(); // Preflight request response, return to end the request
    return; // this ensures we return from the function here to prevent `next()` from being called
  }

  next();
};

export default corsConfig;