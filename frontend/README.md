# Frontend Documentation for Movie Recommendation App

## Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack) 
3. [Core Features](#core-features)
4. [Component Architecture](#component-architecture)
5. [State Management](#state-management)
6. [Routing](#routing)
7. [Authentication Flow](#authentication-flow)
8. [API Integration](#api-integration)
9. [Styling System](#styling-system)
10. [Error Handling](#error-handling)
11. [Testing Strategy](#testing-strategy)
12. [Performance Optimization](#performance-optimization)
13. [Deployment](#deployment)
14. [Environment Variables](#environment-variables)

## Project Overview

The frontend is a responsive, single-page application built with React that provides:

- Movie discovery and search interface
- User authentication flows
- Personalized recommendations
- Watchlist management
- Rating and review system
- Admin dashboard (for privileged users)

## Tech Stack

### Core
- **React 18+** (with hooks)
- **Vite** (build tool)
- **TypeScript** (optional but recommended)

### State Management
- **Redux Toolkit** + **RTK Query** for API state
- **React Context** for UI state

### Routing
- **React Router v6**

### Styling
- **CSS Modules** + **Sass**
- **CSS Variables** for theming
- **Responsive Design** (mobile-first)

### API & Forms
- **Axios** for HTTP requests
- **React Hook Form** + **Yup** for forms
- **JWT Authentication**

### Testing
- **Jest** + **React Testing Library**
- **Cypress** (E2E testing)
- **MSW** (API mocking)

### Quality
- **ESLint** + **Prettier**
- **Husky** (pre-commit hooks)

## Core Features

### 1. Authentication
- JWT-based login/logout
- Protected routes
- Password reset flow
- Role-based access control

### 2. Movie Discovery
- Search with filters (genre, year, rating)
- Infinite scroll/pagination
- Movie details view
- Similar/recommended movies

### 3. User Features
- Favorite movies system
- Custom watchlists
- Movie ratings & reviews
- Profile management

### 4. Admin Features
- User management
- Content moderation
- Analytics dashboard

## Component Architecture

### Layout Components
- `AppShell` - Main application layout
- `Navbar` - Main navigation
- `Footer` - App footer
- `Sidebar` - For admin/user dashboard

### Auth Components
- `LoginForm`
- `RegistrationForm`
- `PasswordResetForm`

### Movie Components
- `MovieCard` - Compact movie display
- `MovieDetails` - Expanded view
- `MovieList` - Grid/list display
- `SearchBar` - With filters
- `RatingWidget` - Star-based rating

### User Components
- `WatchlistManager`
- `ProfileEditor`
- `FavoritesList`

### Admin Components
- `UserTable`
- `ContentModeration`
- `AnalyticsDashboard`

## State Management

### Global State (Redux)
- Auth state (user, tokens)
- Movie cache (discovery, search results)
- UI state (theme, notifications)

### Local State (React)
- Form states
- Component-specific UI states
- Modal states

### API State (RTK Query)
- Auto-generated hooks for:
  - Movie endpoints
  - User endpoints
  - Auth endpoints
  - Admin endpoints

## Routing

```jsx
// Example router configuration
<Routes>
  {/* Public routes */}
  <Route path="/" element={<HomePage />} />
  <Route path="/discover" element={<DiscoverPage />} />
  <Route path="/movie/:id" element={<MovieDetailPage />} />
  
  {/* Auth routes */}
  <Route path="/login" element={<AuthPage mode="login" />} />
  <Route path="/register" element={<AuthPage mode="register" />} />
  
  {/* Protected user routes */}
  <Route element={<ProtectedRoute />}>
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/watchlists" element={<WatchlistsPage />} />
  </Route>
  
  {/* Admin routes */}
  <Route element={<AdminRoute />}>
    <Route path="/admin" element={<AdminDashboard />} />
  </Route>
  
  {/* Fallback */}
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

## Authentication Flow

1. **Login**:
   - User submits credentials
   - Frontend calls `/api/auth/login`
   - Receives JWT tokens (access + refresh)
   - Stores tokens in secure HTTP-only cookies
   - Updates Redux auth state

2. **Protected Routes**:
   - Checks for valid token
   - Redirects to login if unauthorized
   - Automatically attempts token refresh if access token expires

3. **Logout**:
   - Calls `/api/auth/logout`
   - Clears auth state
   - Redirects to login

## API Integration

### Axios Instance

```js
// api/client.js
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
apiClient.interceptors.request.use((config) => {
  const token = getAuthToken(); // From Redux or cookie
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle token refresh
    }
    return Promise.reject(error);
  }
);
```

### RTK Query Setup

```js
// api/movieApi.js
export const movieApi = createApi({
  reducerPath: 'movieApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: `${import.meta.env.VITE_API_BASE_URL}/api/movies`,
    credentials: 'include',
  }),
  endpoints: (builder) => ({
    getPopularMovies: builder.query({
      query: (page = 1) => `popular?page=${page}`,
    }),
    // Other movie endpoints...
  }),
});
```

## Styling System

### CSS Architecture
- **Global styles**: Typography, colors, reset
- **CSS Modules**: Component-scoped styles
- **Utility classes**: Common patterns
- **Theming**: CSS variables for dark/light mode

### Example Component Styling

```css
/* MovieCard.module.css */
.card {
  --card-padding: 1rem;
  --card-radius: 8px;
  
  background: var(--color-surface);
  border-radius: var(--card-radius);
  overflow: hidden;
  transition: transform 0.2s ease;
}

.card:hover {
  transform: translateY(-4px);
}

.title {
  font-size: 1.1rem;
  margin: 0.5rem 0;
  color: var(--color-text-primary);
}

/* Mobile-first responsive design */
@media (min-width: 768px) {
  .card {
    --card-padding: 1.5rem;
  }
}
```

## Error Handling

### Global Error Boundary
```jsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  
  render() {
    if (this.state.hasError) {
      return <FallbackUI />;
    }
    return this.props.children;
  }
}
```

### API Error Handling
- Consistent error responses from backend
- Toast notifications for user feedback
- Automatic retry for certain status codes

## Testing Strategy

### Unit Tests (Jest + RTL)
- Component rendering
- Interaction testing
- Custom hooks

### Integration Tests
- Component compositions
- State management
- API mocking with MSW

### E2E Tests (Cypress)
- Critical user flows
- Cross-browser testing
- Visual regression

### Test Coverage
- Aim for 80%+ coverage
- Critical paths: 100% coverage

## Performance Optimization

### Code Splitting
- Route-based splitting
- Heavy component lazy loading

### Bundle Analysis
- Regular bundle audits
- Vite's built-in analysis

### Caching Strategies
- RTK Query caching
- Local storage for user preferences
- Image lazy loading

### Performance Metrics
- Lighthouse audits
- React Profiler usage
- Bundle size monitoring

## Deployment

### Vercel/Netlify Setup
1. Connect Git repository
2. Set environment variables:
   ```
   VITE_API_BASE_URL=https://your-api-url.com
   VITE_ENV=production
   ```
3. Configure build command: `npm run build`
4. Set output directory: `dist`

### CI/CD Pipeline
1. On push to `main`:
   - Run tests
   - Build production bundle
   - Deploy to staging
2. Manual approval for production

## Environment Variables

Required `.env` variables:

```
VITE_API_BASE_URL=your_backend_url
VITE_ENV=development|production
VITE_GOOGLE_ANALYTICS_ID=UA-XXXXX (optional)
VITE_SENTRY_DSN=your_sentry_dsn (optional)
```

## Development Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "e2e": "cypress open",
    "lint": "eslint . --ext js,jsx,ts,tsx",
    "format": "prettier --write ."
  }
}
```