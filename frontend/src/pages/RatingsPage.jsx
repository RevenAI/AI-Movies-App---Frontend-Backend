import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import ratingService from '../api/ratings';
import RatingCard from '../components/ratings/RatingCard';
import Skeleton from '../components/movies/Skeleton';
import config from '../../config/appConfig';
import useAuth from '../hooks/useAuth';

const RatingsPage = () => {
  const { isAuthenticated } = useAuth();
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const isDev = config.isDevMode;

  useEffect(() => {

    if (isAuthenticated) {
      const fetchRatings = async () => {
        try {
          setLoading(true);
          const response = await ratingService.getUserRatings({ page });
          setRatings(prev => [...prev, ...response.docs]);
          setHasMore(response.hasNextPage);
        } catch (error) {
          const msg = 'Failed to load ratings';
          if (isDev) console.log(msg, error);
          toast.error(msg);
        } finally {
          setLoading(false);
        }
      };
      fetchRatings();
    }
  }, [isAuthenticated, page, isDev]);

  const handleDeleteRating = async (movieId) => {
    try {
      await ratingService.deleteRating(movieId);
      setRatings(prev => prev.filter(r => r.movieId !== movieId));
      toast.success('Rating deleted successfully');
    } catch (error) {
      const msg = 'Failed to delete ratings';
      if (isDev) console.log(msg, error);
      toast.error(msg);
    }
  };

  const handleEditRating = async (updatedRating) => {
    try {
      const response = await ratingService.updateRating(
        updatedRating.movieId,
        updatedRating,
      );
      setRatings(prev =>
        prev.map(r =>
          r.movieId === updatedRating.movieId ? response : r
        )
      );
      toast.success('Rating updated successfully');
    } catch (error) {
      const msg = 'Failed to update rating';
      if (isDev) console.log(msg, error);
      toast.error(msg);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md p-6 bg-gray-800 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">Your Ratings</h2>
          <p className="mb-6 text-gray-300">
            Please sign in to view and manage your movie ratings.
          </p>
          <div className="flex justify-center space-x-4">
            <a
              href="/login"
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              Sign In
            </a>
            <a
              href="/register"
              className="px-6 py-2 border border-gray-700 hover:bg-gray-700 rounded-lg"
            >
              Register
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Your Movie Ratings</h1>

        {loading && ratings.length === 0 ? (
          <Skeleton count={6} className="h-32" />
        ) : ratings.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ratings.map((rating) => (
                <RatingCard
                  key={rating.movieId}
                  rating={rating}
                  onDelete={handleDeleteRating}
                  onEdit={handleEditRating}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={loading}
                  className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 bg-gray-800 rounded-lg">
            <h3 className="text-xl font-medium mb-2">No ratings yet</h3>
            <p className="text-gray-400 mb-6">
              Rate movies to see them appear here
            </p>
            <a
              href="/movies"
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              Browse Movies
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default RatingsPage;