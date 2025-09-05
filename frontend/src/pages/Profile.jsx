import { useState, useEffect } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { StarIcon, HeartIcon, BookmarkIcon, PencilIcon, TrashIcon, UserIcon, CheckCircleIcon, LockClosedIcon } from '@heroicons/react/24/solid';
import { toast } from 'sonner';
import usersService from '../api/users';
import movieService from '../api/movies';
import watchlistService from '../api/watchlists';
import ratingsService from '../api/ratings';
import useAuth from '../hooks/useAuth';
import MovieGrid from '../components/movies/MovieGrid';
import WatchlistGrid from '../components/watchlists/WatchlistGrid';
import RatingCard from '../components/ratings/RatingCard';
import CreateWatchlistForm from '../components/watchlists/CreateWatchlistForm';
import config from '../../config/appConfig'; 
import { UserCircleIcon } from '@heroicons/react/24/outline'; 

const ProfilePage = () => {
  const { user: authUser, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('watchlists');
  const [profile, setProfile] = useState(null);
  const [watchlists, setWatchlists] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [showCreateWatchlist, setShowCreateWatchlist] = useState(false);
  const [loading, setLoading] = useState({
    profile: true,
    watchlists: true,
    ratings: true,
    recommendations: true
  });

  // Get user status from authUser
  const userStatus = authUser?.status || 'online';
  const isOnline = userStatus === 'online';

  // Fetch all profile data
  useEffect(() => {
    if (!authUser) {
      navigate('/login');
      return;
    }

    const fetchProfileData = async () => {
      try {
        setLoading(prev => ({ ...prev, profile: true }));
        const profileResponse = await usersService.getProfile();
        setProfile(profileResponse?.user || null);

        setLoading(prev => ({ ...prev, watchlists: true }));
        const watchlistsResponse = await watchlistService.getWatchlists();
        setWatchlists(watchlistsResponse?.watchlists || []);

        setLoading(prev => ({ ...prev, ratings: true }));
        const ratingsResponse = await ratingsService.getUserRatings();
        setRatings(ratingsResponse?.ratings || []);

        if (ratingsResponse?.ratings?.length > 0) {
          setLoading(prev => ({ ...prev, recommendations: true }));
          try {
            const recsResponse = await movieService.getRecommendations(ratingsResponse.ratings[0].movieId);
            setRecommendations(recsResponse?.results || []);
          } catch (error) {
            if (config.isDevMode) console.error('Failed to fetch recommendations:', error);
            setRecommendations([]);
          }
        } else {
          setRecommendations([]);
        }
      } catch (error) {
        const msg = 'Failed to load profile data';
        if (config.isDevMode) console.error(msg, error);
        toast.error(msg);
      } finally {
        setLoading({
          profile: false,
          watchlists: false,
          ratings: false,
          recommendations: false
        });
      }
    };

    fetchProfileData();
  }, [authUser, navigate]);

  const handleDeleteWatchlist = async (watchlistId) => {
    try {
      await watchlistService.deleteWatchlist(watchlistId);
      setWatchlists(watchlists.filter(wl => wl?._id !== watchlistId));
      toast.success('Watchlist deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete watchlist');
    }
  };

  const handleCreateWatchlistSuccess = (newWatchlist) => {
    if (newWatchlist) {
      setWatchlists(prev => [...prev, newWatchlist]);
    }
    setShowCreateWatchlist(false);
  };

  const handleDeleteRating = async (movieId) => {
    try {
      await ratingsService.deleteRating(movieId);
      setRatings(prev => prev.filter(r => r?.movieId !== movieId));
      toast.success('Rating deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete rating');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const isValidImageUrl = (url) => {
    if (!url) return false;
    return /\.(jpe?g|png)$/i.test(url);
  };

  if (loading.profile) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
        <div className="animate-pulse space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-x-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-800 rounded-full"></div>
            <div className="space-y-3 mt-4 sm:mt-0">
              <div className="h-6 w-48 bg-gray-800 rounded"></div>
              <div className="h-4 w-32 bg-gray-800 rounded"></div>
              <div className="h-4 w-40 bg-gray-800 rounded"></div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4 border-b border-gray-800 pb-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-8 w-24 bg-gray-800 rounded"></div>
            ))}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-800 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-xl md:text-2xl font-bold mb-4">Profile not found</h1>
          <p className="text-gray-400 mb-6">We couldn't load your profile information</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 md:px-6 md:py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm md:text-base"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Profile Header */}
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6 mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-6 relative">
            <div className="relative">
         
          {/* 
          <img
                src={profile?.profile?.avatar || '/default-avatar.jpg'}
                alt="Profile"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-indigo-500"
            />
          */}

          {isValidImageUrl(profile?.profile?.avatar) ? (
            <img
              src={profile.profile.avatar}
              alt="Profile"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-indigo-500"
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-indigo-500 flex items-center justify-center bg-gray-100 text-indigo-500">
              <UserCircleIcon className="w-16 h-16 sm:w-20 sm:h-20" />
            </div>
          )}
              <div className={`absolute bottom-0 right-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 border-gray-900 ${
                isOnline ? 'bg-green-500' : 'bg-gray-500'
              }`}>
                {isOnline && <CheckCircleIcon className="text-white w-3 h-3 sm:w-4 sm:h-4" />}
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold">{profile?.profile?.name || 'User'}</h1>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  isOnline ? 'bg-green-900 text-green-300' : 'bg-gray-800 text-gray-400'
                }`}>
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <p className="text-gray-400 text-sm sm:text-base">@{profile?.username || 'username'}</p>
              {profile?.profile?.bio && (
                <p className="mt-1 sm:mt-2 text-gray-300 max-w-lg text-sm sm:text-base">{profile.profile.bio}</p>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 sm:gap-3 mt-4 sm:mt-0">
            <Link
              to=""
              className="flex items-center px-3 py-1 sm:px-4 sm:py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-sm sm:text-base"
            >
              <UserIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
              View Profile
            </Link>
            <Link
              to="edit"
              className="flex items-center px-3 py-1 sm:px-4 sm:py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-sm sm:text-base"
            >
              <PencilIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
              Edit Profile
            </Link>
            <Link
              to="change-password"
              className="flex items-center px-3 py-1 sm:px-4 sm:py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-sm sm:text-base"
            >
              <LockClosedIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
              Password
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center px-3 py-1 sm:px-4 sm:py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm sm:text-base"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 md:mb-8">
          {[
            { label: 'Watchlists', value: watchlists?.length || 0, icon: BookmarkIcon },
            { label: 'Ratings', value: ratings?.length || 0, icon: StarIcon },
            { label: 'Member Since', value: profile?.createdAt ? new Date(profile.createdAt).getFullYear() : 'N/A' },
            { label: 'Status', value: isOnline ? 'Online' : 'Offline', icon: isOnline ? CheckCircleIcon : UserIcon }
          ].map((stat, index) => (
            <div key={index} className="bg-gray-800 p-3 sm:p-4 rounded-lg hover:bg-gray-700 transition-colors">
              <p className="text-gray-400 text-sm sm:text-base">{stat.label}</p>
              <div className="flex items-center">
                {stat.icon && (
                  <stat.icon className={`h-5 w-5 mr-2 ${
                    isOnline && stat.label === 'Status' ? 'text-green-500' : 'text-white'
                  }`} />
                )}
                <p className="text-xl sm:text-2xl font-bold">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Outlet for nested routes */}
        <div className="mb-6 md:mb-8">
          <Outlet />
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-800 mb-6 md:mb-8">
          <nav className="flex overflow-x-auto gap-4 md:gap-8">
            {[
              { id: 'watchlists', label: 'Watchlists', icon: BookmarkIcon },
              { id: 'ratings', label: 'Ratings', icon: StarIcon },
              { id: 'recommendations', label: 'Recommendations', icon: UserIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 md:py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <tab.icon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                  {tab.label}
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mb-8 md:mb-12">
          {activeTab === 'watchlists' && (
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h2 className="text-xl sm:text-2xl font-bold">Your Watchlists</h2>
                <button
                  onClick={() => setShowCreateWatchlist(true)}
                  className="flex items-center px-3 py-1 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors text-sm sm:text-base"
                >
                  <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                  New Watchlist
                </button>
              </div>

              {loading.watchlists ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-48 sm:h-64 bg-gray-800 rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ) : watchlists?.length > 0 ? (
                <WatchlistGrid 
                  watchlists={watchlists} 
                  onDelete={handleDeleteWatchlist} 
                />
              ) : (
                <div className="text-center py-8 sm:py-12 bg-gray-800 rounded-lg">
                  <h3 className="text-lg sm:text-xl font-medium mb-2">No watchlists yet</h3>
                  <p className="text-gray-400 mb-4 text-sm sm:text-base">
                    Create your first watchlist to organize movies you want to watch
                  </p>
                  <button
                    onClick={() => setShowCreateWatchlist(true)}
                    className="inline-flex items-center px-4 py-1 sm:px-6 sm:py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors text-sm sm:text-base"
                  >
                    <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                    Create Watchlist
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'ratings' && (
            <div>
              <h2 className="text-xl sm:text-2xl font-bold mb-6">Your Ratings</h2>
              
              {loading.ratings ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-32 sm:h-40 bg-gray-800 rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ) : ratings?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {ratings.map(rating => (
                    <RatingCard
                      key={rating?.movieId}
                      rating={rating}
                      onDelete={handleDeleteRating}
                      onEdit={() => navigate(`/movies/${rating?.movieId}/rate`)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 sm:py-12 bg-gray-800 rounded-lg">
                  <h3 className="text-lg sm:text-xl font-medium mb-2">No ratings yet</h3>
                  <p className="text-gray-400 mb-4 text-sm sm:text-base">
                    Rate movies to see them appear here
                  </p>
                  <Link
                    to="/movies"
                    className="inline-block px-4 py-1 sm:px-6 sm:py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors text-sm sm:text-base"
                  >
                    Browse Movies
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div>
              <h2 className="text-xl sm:text-2xl font-bold mb-6">Recommendations For You</h2>
              
              {loading.recommendations ? (
                <MovieGrid movies={[]} loading={true} />
              ) : recommendations?.length > 0 ? (
                <MovieGrid movies={recommendations} />
              ) : (
                <div className="text-center py-8 sm:py-12 bg-gray-800 rounded-lg">
                  <h3 className="text-lg sm:text-xl font-medium mb-2">No recommendations yet</h3>
                  <p className="text-gray-400 mb-4 text-sm sm:text-base">
                    {ratings?.length === 0 
                      ? "Rate some movies to get personalized recommendations"
                      : "We couldn't find recommendations based on your ratings"}
                  </p>
                  <Link
                    to="/movies"
                    className="inline-block px-4 py-1 sm:px-6 sm:py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors text-sm sm:text-base"
                  >
                    Browse Movies
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Watchlist Modal */}
      {showCreateWatchlist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="relative w-full max-w-md bg-gray-800 rounded-lg shadow-xl p-4 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg sm:text-xl font-bold">Create New Watchlist</h3>
              <button
                onClick={() => setShowCreateWatchlist(false)}
                className="p-1 text-gray-400 hover:text-white transition-colors"
              >
                <XMarkIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            <CreateWatchlistForm onSuccess={handleCreateWatchlistSuccess} />
          </div>
        </div>
      )}
    </div>
  );
};

// Helper components
const PlusIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      fillRule="evenodd"
      d="M12 3.75a.75.75 0 01.75.75v6.75h6.75a.75.75 0 010 1.5h-6.75v6.75a.75.75 0 01-1.5 0v-6.75H4.5a.75.75 0 010-1.5h6.75V4.5a.75.75 0 01.75-.75z"
      clipRule="evenodd"
    />
  </svg>
);

const XMarkIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      fillRule="evenodd"
      d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z"
      clipRule="evenodd"
    />
  </svg>
);

export default ProfilePage;


