import express from 'express';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import compression from 'compression';
import securityMiddleware from '../middleware/security/securityMiddleware.js';
import corsConfig from '../config/cors/corsConfig.js';
import { dbConnect } from '../config/db/dbConnect.js';
import { reqLogger } from '../middleware/loggers/requestLogger.js';
import errLogger from '../middleware/loggers/errorLogger.js';
import userRouter from '../routes/user.routes.js';
import authRouter from '../routes/auth.routes.js';
import moviesRouter from '../routes/movies.routes.js';
import watchlistRouter from '../routes/watchlist.routes.js';
import ratingRouter from '../routes/rating.routes.js';
import adminRouter from '../routes/admin.routes.js';

const app = express();

// =====================
// SECURITY FIRST
// =====================
app.use(securityMiddleware); 
app.use(corsConfig);
app.use(compression());

// =====================
// HEALTH CHECK
// =====================
// app.get('/health', (req, res) => res.status(200).send('OK'));

// =====================
// REQUEST LOGGING
// =====================
app.use(morgan('dev'));
app.use(reqLogger);

// =====================
// BODY PARSING
// =====================
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 
app.use(cookieParser());

// =====================
// DATABASE CONNECTION
// =====================
dbConnect()
  .then(() => {
    console.log('✅ Connection to MongoDB database is successful!');
  })
  .catch((err) => {
    console.error('❌ Failed to connect to the MongoDB database:', err);
    process.exit(1);
  });

// =====================
// ROUTES
// =====================
app.get('/', (req, res) => {
  res.send('🟢 U-Movies Backend is running');
});

const appRoutes = [
  { path: '/api/auth', router: authRouter },
  { path: '/api/admins', router: adminRouter },
  { path: '/api/users', router: userRouter }, 
  { path: '/api/users', router: watchlistRouter },
  { path: '/api/users', router: ratingRouter }, 
  { path: '/api/movies', router: moviesRouter },
];
appRoutes.forEach(({ path, router }) => app.use(path, router));

// =====================
// ERROR HANDLING
// =====================
app.use(errLogger);

export default app;