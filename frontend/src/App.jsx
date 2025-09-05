import React from 'react';
import { Routes, Route } from 'react-router-dom';
import useAuth from './hooks/useAuth';
import ProtectedRoute from './components/shared/ProtectedRoute';
import AdminRoute from './components/shared/AdminRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfilePage from './pages/Profile';
import UserProfile from './components/users/UserProfile';
import EditProfile from './components/users/EditProfile';
import ChangePassword from './components/users/ChangePassword';
import AdminUsers from './pages/admin/Users';
import AdminDashboard from './pages/admin/Dashboard';
import Layout from './components/shared/Layout';
import WatchlistsPage from './pages/WatchlistsPage';
import RatingsPage from './pages/RatingsPage';
import WatchlistDetailsPage from './pages/WatchlistDetailsPage';
import UpcomingMovies from './components/movies/UpcomingMovies';
import TopRatedMovies from './components/movies/TopRatedMovies';
import PopularMovies from './components/movies/PopularMovies';
import MovieDetails from './pages/MovieDetails';
import Movies from './pages/Movies';
import NotFoundPage from './pages/NotFoundPage';

const App = () => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-white text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Public Routes */}
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        
          {/* Movie Routes */}
      <Route path="movies">
        <Route index element={<Movies />} />
        <Route path=":movieId" element={<MovieDetails />} /> 
        <Route path="popular" element={<PopularMovies />} /> 
        <Route path="top-rated" element={<TopRatedMovies />} /> 
        <Route path="upcoming" element={<UpcomingMovies />} /> 
      </Route>

        {/* Protected User Routes */} 
      <Route path="profile" element={<ProtectedRoute />}>
          <Route element={<ProfilePage />}>
            <Route index element={<UserProfile />} />
            <Route path="edit" element={<EditProfile />} />
            <Route path="change-password" element={<ChangePassword />} />
          </Route>
        </Route>

        <Route path="watchlists" element={<ProtectedRoute />}>
          <Route index element={<WatchlistsPage />} />
          <Route path=":watchlistId" element={<WatchlistDetailsPage />} />
        </Route>

        <Route path="ratings" element={<ProtectedRoute />}>
          <Route index element={<RatingsPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="admin" element={<AdminRoute />}>
          <Route path="users" element={<AdminUsers />} />
          <Route path="dashboard" element={<AdminDashboard />} />
        </Route>
      </Route>

      {/* Not found */}
      <Route path='*' element={<NotFoundPage />}></Route>
    </Routes>
  );
};

export default App;