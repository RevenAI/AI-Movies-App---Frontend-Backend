# Backend Documentation for Movie Recommendation App

## Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [API Endpoints](#api-endpoints)
   - [Authentication](#authentication)
   - [Users](#users)
   - [Movies](#movies)
   - [Admin](#admin)
4. [Database Schema](#database-schema)
5. [Authentication Flow](#authentication-flow)
6. [External API Integration](#external-api-integration)
7. [Error Handling](#error-handling)
8. [Rate Limiting](#rate-limiting)
9. [Security](#security)
10. [Deployment](#deployment)
11. [Environment Variables](#environment-variables)
12. [Testing](#testing)
13. [API Documentation](#api-documentation)

## Project Overview
This document describes the backend implementation for a Movie Recommendation App. The backend serves as a RESTful API built with Express.js, connecting to a MongoDB database and integrating with The Movie Database (TMDB) API. It handles user authentication, movie data management, and administrative functions.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose ODM)
- **Authentication**: JWT (JSON Web Tokens)
- **External API**: The Movie Database (TMDB) API
- **Testing**: Jest + Supertest
- **Deployment**: Render/Heroku

## API Endpoints

### Authentication

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/auth/register` | POST | Register a new user | No |
| `/api/auth/login` | POST | Login existing user | No |
| `/api/auth/refresh` | POST | Refresh access token | Yes (Refresh token) |
| `/api/auth/logout` | POST | Logout user | Yes |
| `/api/auth/forgot-password` | POST | Request password reset | No |
| `/api/auth/reset-password` | POST | Reset password with token | No |

### Users

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/users/me` | GET | Get current user profile | Yes |
| `/api/users/me` | PUT | Update user profile | Yes |
| `/api/users/me/password` | PUT | Change password | Yes |
| `/api/users/me/favorites` | GET | Get user's favorite movies | Yes |
| `/api/users/me/favorites` | POST | Add movie to favorites | Yes |
| `/api/users/me/favorites/:movieId` | DELETE | Remove movie from favorites | Yes |
| `/api/users/me/watchlists` | GET | Get user's watchlists | Yes |
| `/api/users/me/watchlists` | POST | Create new watchlist | Yes |
| `/api/users/me/watchlists/:watchlistId` | GET | Get watchlist details | Yes |
| `/api/users/me/watchlists/:watchlistId` | PUT | Update watchlist | Yes |
| `/api/users/me/watchlists/:watchlistId` | DELETE | Delete watchlist | Yes |
| `/api/users/me/watchlists/:watchlistId/movies` | POST | Add movie to watchlist | Yes |
| `/api/users/me/watchlists/:watchlistId/movies/:movieId` | DELETE | Remove movie from watchlist | Yes |
| `/api/users/me/ratings` | GET | Get user's movie ratings | Yes |
| `/api/users/me/ratings` | POST | Rate a movie | Yes |
| `/api/users/me/ratings/:movieId` | PUT | Update movie rating | Yes |
| `/api/users/me/ratings/:movieId` | DELETE | Remove movie rating | Yes |

### Movies

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/movies` | GET | Discover movies (with filters) | Optional |
| `/api/movies/search` | GET | Search movies by query | Optional |
| `/api/movies/:movieId` | GET | Get movie details | Optional |
| `/api/movies/:movieId/similar` | GET | Get similar movies | Optional |
| `/api/movies/:movieId/recommendations` | GET | Get recommended movies | Optional |
| `/api/movies/trending` | GET | Get trending movies | Optional |
| `/api/movies/popular` | GET | Get popular movies | Optional |
| `/api/movies/top-rated` | GET | Get top rated movies | Optional |
| `/api/movies/upcoming` | GET | Get upcoming movies | Optional |

### Admin

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/admin/users` | GET | Get all users | Yes (Admin) |
| `/api/admin/users/:userId` | GET | Get user by ID | Yes (Admin) |
| `/api/admin/users/:userId` | PUT | Update user | Yes (Admin) |
| `/api/admin/users/:userId` | DELETE | Delete user | Yes (Admin) |
| `/api/admin/movies/cache` | POST | Cache popular movies | Yes (Admin) |
| `/api/admin/movies/refresh/:movieId` | POST | Refresh movie data from TMDB | Yes (Admin) |
| `/api/admin/stats` | GET | Get application statistics | Yes (Admin) |

## Database Schema

### User
```javascript
{
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  profile: {
    name: String,
    avatar: String,
    bio: String
  },
  favorites: [{ 
    movieId: { type: Number, required: true },
    addedAt: { type: Date, default: Date.now }
  }],
  refreshToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### Watchlist
```javascript
{
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: String,
  movies: [{
    movieId: { type: Number, required: true },
    addedAt: { type: Date, default: Date.now }
  }],
  isPublic: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### Rating
```javascript
{
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  movieId: { type: Number, required: true },
  rating: { type: Number, min: 1, max: 10, required: true },
  review: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### CachedMovie (for storing TMDB data locally)
```javascript
{
  movieId: { type: Number, required: true, unique: true },
  data: { type: Object, required: true },
  lastUpdated: { type: Date, default: Date.now }
}
```

## Authentication Flow
1. **Registration**:
   - User provides username, email, and password
   - Password is hashed with bcrypt before storage
   - Verification email sent (optional stretch goal)

2. **Login**:
   - User provides email/username and password
   - Server verifies credentials
   - Returns access token (short-lived) and refresh token (long-lived)

3. **Access Token**:
   - JWT with user ID and role
   - Expires in 15-30 minutes
   - Sent in Authorization header for protected routes

4. **Refresh Token**:
   - Stored in database (can be revoked)
   - Used to get new access token without re-login
   - Expires in 7 days

5. **Password Reset**:
   - User requests reset with email
   - Server generates token and sends email
   - Token valid for 1 hour

## External API Integration (TMDB)
The backend integrates with The Movie Database API:
- Cache frequently accessed data locally
- Rate limit requests to avoid hitting TMDB limits
- Map TMDB responses to consistent format for frontend

Key TMDB endpoints used:
- `/movie/popular`
- `/movie/top_rated`
- `/movie/upcoming`
- `/movie/{movie_id}`
- `/movie/{movie_id}/similar`
- `/movie/{movie_id}/recommendations`
- `/search/movie`

## Error Handling
Standard error responses with HTTP status codes:
- 400 Bad Request - Invalid input
- 401 Unauthorized - Authentication failed
- 403 Forbidden - Insufficient permissions
- 404 Not Found - Resource not found
- 429 Too Many Requests - Rate limit exceeded
- 500 Internal Server Error - Server error

Error response format:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {} // optional additional details
  }
}
```

## Rate Limiting
- Public API: 100 requests per 15 minutes per IP
- Authenticated API: 1000 requests per 15 minutes per user
- Admin API: 5000 requests per 15 minutes per admin

## Security
- Helmet middleware for security headers
- CORS restricted to frontend domains
- CSRF protection for sensitive operations
- Rate limiting
- Input validation and sanitization
- Password hashing with bcrypt
- JWT signing with strong secret
- HTTPS enforced in production
- Regular dependency updates

## Deployment
### Requirements
- Node.js 16+
- MongoDB Atlas or local instance
- TMDB API key

### Steps
1. Set environment variables (see below)
2. Install dependencies: `pnpm install`
3. Start server: `pnpm start` (production) or `pnpm run dev` (development)

### Environment Variables

Create a `.env` file in your project root with the following configuration:

```ini
# =============================================
# SERVER CONFIGURATION
# =============================================
NODE_ENV=development
PORT=
DEV_KEY=your_dev_key_here
PROD_KEY=your_prod_key_here
SERVER_SHUTDOWN_TIMEOUT=5000

# =============================================
# DATABASE CONFIGURATION
# =============================================
MONGODB_URI=mongodb://...
DATABASE_MAX_POOL_SIZE=100
DATABASE_MIN_POOL_SIZE=10
DATABASE_SOCKET_TIMEOUT_MS=30000
DATABASE_CONNECT_TIMEOUT_MS=10000
DATABASE_SERVER_SELECTION_TIMEOUT_MS=10000
DATABASE_HEARTBEAT_FREQUENCY_MS=10000
DATABASE_APP_NAME=x-movies

# =============================================
# SYSTEM CONFIGURATION
# =============================================
SYSTEM_HEALTH_CHECK_PATH=/health
USER_LOGIN_LOG=logs/user-logins.log
USER_REG_LOG=logs/user-registrations.log
SUPPORT_EMAIL=support@yourdomain.com

# =============================================
# JWT CONFIGURATION
# =============================================
JWT_ACCESS_SECRET=your_access_token_secret_here
JWT_REFRESH_SECRET=your_refresh_token_secret_here
JWT_ACCESS_EXPIRES_IN_DEV=3600       # 1 hour in seconds
JWT_PROD_ACCESS_TOKEN_EXPIRES_IN=86400 # 24 hours in seconds
JWT_REFRESH_EXPIRES_IN_PROD=2592000   # 30 days in seconds

### Production Considerations
- Use PM2 or similar process manager
- Enable clustering for multi-core utilization
- Set up logging and monitoring
- Implement backup strategy for database
- Configure SSL/TLS
- Set up CI/CD pipeline

## Testing
Test suites include:
- Unit tests for utility functions
- Integration tests for API endpoints
- Authentication flow tests
- Database operation tests

Run tests:
```bash
pnpm test       # Run all tests
pnpm run test:unit      # Run unit tests
pnpm run test:integration  # Run integration tests
```

## API Documentation
The API documentation is available in OpenAPI/Swagger format. After starting the server, access the interactive docs at:
- `/api-docs` (Swagger UI)
- `/api-docs.json` (OpenAPI spec)

The documentation includes:
- Detailed endpoint descriptions
- Request/response examples
- Authentication requirements
- Query parameters
- Status codes

---

This comprehensive documentation covers all aspects of the backend implementation for the Movie Recommendation App. The API is designed to support all frontend requirements while maintaining security, performance, and scalability. The admin endpoints provide necessary functionality for managing users and content.