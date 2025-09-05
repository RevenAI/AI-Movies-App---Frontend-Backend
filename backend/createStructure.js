const fs = require("fs");
const path = require("path");

const structure = {
  "movie-recommendation-backend": {
    "config": [
      "db.js",
      "passport.js",
      "tmdb.js",
      "rateLimiter.js"
    ],
    "controllers": [
      "auth.controller.js",
      "user.controller.js",
      "movie.controller.js",
      "watchlist.controller.js",
      "rating.controller.js",
      "admin.controller.js"
    ],
    "middleware": [
      "auth.js",
      "error.js",
      "validate.js",
      "cache.js"
    ],
    "models": [
      "User.model.js",
      "Watchlist.model.js",
      "Rating.model.js",
      "CachedMovie.model.js"
    ],
    "routes": [
      "auth.routes.js",
      "user.routes.js",
      "movie.routes.js",
      "watchlist.routes.js",
      "rating.routes.js",
      "admin.routes.js"
    ],
    "services": [
      "auth.service.js",
      "user.service.js",
      "movie.service.js",
      "tmdb.service.js",
      "cache.service.js",
      "email.service.js"
    ],
    "utils": [
      "apiFeatures.js",
      "appError.js",
      "asyncHandler.js",
      "logger.js",
      "validationSchemas.js"
    ],
    "public/docs": [
      "swagger.json",
      "redoc.html"
    ],
    "tests/unit": [
      "controllers/",
      "services/",
      "utils/"
    ],
    "tests/integration": [
      "auth.test.js",
      "user.test.js",
      "movie.test.js",
      "admin.test.js"
    ],
    "scripts": [
      "seedDatabase.js",
      "cachePopularMovies.js"
    ],
    ".": [
      "server.js",
      ".env",
      ".env.example",
      ".gitignore",
      "package.json",
      "README.md"
    ],
  },
};

function createStructure(basePath, contents) {
  Object.entries(contents).forEach(([folder, files]) => {
    const dirPath = path.join(basePath, folder);
    if (folder !== ".") {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`Created directory: ${dirPath}`);
    }

    files.forEach((file) => {
      // Handle directory creation within tests/unit
      if (file.endsWith('/')) {
        const nestedDirPath = path.join(dirPath, file);
        fs.mkdirSync(nestedDirPath, { recursive: true });
        console.log(`Created subdirectory: ${nestedDirPath}`);
        return;
      }

      const filePath = path.join(folder === "." ? basePath : dirPath, file);
      if (!fs.existsSync(filePath)) {
        // Add basic content to key files
        let content = "";
        if (file === "server.js") {
          content = `const express = require('express');
const config = require('./config/db');
const app = express();

// Database connection
config.connectDB();

// Middleware
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/movies', require('./routes/movie.routes'));

// Error handling middleware
app.use(require('./middleware/error'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});`;
        } else if (file === ".env.example") {
          content = `NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/movieapp
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
TMDB_API_KEY=your_tmdb_api_key
TMDB_BASE_URL=https://api.themoviedb.org/3
FRONTEND_URL=http://localhost:3000
ADMIN_EMAIL=admin@example.com
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USER=user@example.com
MAIL_PASS=password
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100`;
        } else if (file === "README.md") {
          content = `# Movie Recommendation App - Backend

## Installation
1. Clone the repository
2. Run \`npm install\`
3. Create a \`.env\` file based on \`.env.example\`
4. Start the server: \`npm run dev\`

## Features
- User authentication (JWT)
- Movie discovery and search
- Watchlist management
- Admin dashboard
- Integration with TMDB API`;
        }

        fs.writeFileSync(filePath, content, "utf8");
        console.log(`Created file: ${filePath}`);
      }
    });
  });
}

const root = Object.keys(structure)[0];
if (!fs.existsSync(root)) {
  fs.mkdirSync(root, { recursive: true });
}
createStructure(root, structure[root]);

console.log("Project structure created successfully!");