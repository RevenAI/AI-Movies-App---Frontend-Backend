import { useState, useEffect } from 'react';
import { HeartIcon, BookmarkIcon, StarIcon } from '@heroicons/react/24/solid';
import { toast } from 'sonner';
import movieService from '../../api/movies';
import watchlistService from '../../api/watchlists';
import WatchlistModal from '../watchlists/WatchlistModal';
import config from '../../../config/appConfig';

const MovieInfo = ({ movie, isAuthenticated }) => {
  const [isFavorite, setIsFavorite] = useState(movie.isFavorite || false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlists, setWatchlists] = useState([]);
  const [showWatchlistModal, setShowWatchlistModal] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchWatchlistStatus = async () => {
        try {
          const response = await watchlistService.getWatchlists();
          setWatchlists(response.watchlists);
          setIsInWatchlist(
            response.watchlists.some(wl => 
              wl.movies.some(m => m.movieId === movie.id)
          ));
        } catch (error) {
          const msg = 'Failed to fetch watchlists';
          if (config.isDevMode) console.error(msg, error);
          toast.error(msg);
        }
      };
      fetchWatchlistStatus();
    }
  }, [isAuthenticated, movie.id]);

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      toast.info('Please login to add favorites');
      return;
    }

    try {
      if (isFavorite) {
        await movieService.removeFavorite(movie.id);
        setIsFavorite(false);
        toast.success('Removed from favorites');
      } else {
        await movieService.addFavorite(movie.id);
        setIsFavorite(true);
        toast.success('Added to favorites');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update favorites');
    }
  };

  const handleWatchlist = async () => {
    if (!isAuthenticated) {
      toast.info('Please login to use watchlists');
      return;
    }
    setShowWatchlistModal(true);
  };

  return (
    <div className="relative">
      {/* Backdrop */}
      <div className="h-96 w-full bg-gray-800 overflow-hidden">
        {movie.backdrop_path && (
          <img
            src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
            alt={movie.title}
            className="w-full h-full object-cover opacity-30"
          />
        )}
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative -mt-32 z-10">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="w-64 h-96 flex-shrink-0 rounded-lg overflow-hidden shadow-xl">
            <img
              src={
                movie.poster_path
                  ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                  : '/placeholder-movie.jpg'
              }
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details */}
          <div className="flex-1">
            <h1 className="text-4xl font-bold mb-2">{movie.title}</h1>
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center">
                <StarIcon className="h-6 w-6 text-yellow-400 mr-1" />
                <span>{movie.vote_average?.toFixed(1) || 'N/A'}</span>
              </div>
              <span>{movie.runtime ? `${movie.runtime} mins` : 'N/A'}</span>
              <span>{movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}</span>
              <span className="bg-indigo-600 px-2 py-1 rounded text-sm">
                {movie.original_language?.toUpperCase() || 'N/A'}
              </span>
            </div>

            {/* Genres */}
            {movie.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="px-3 py-1 bg-gray-800 rounded-full text-sm"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            )}

            {/* Tagline */}
            {movie.tagline && (
              <p className="italic text-gray-400 mb-6">"{movie.tagline}"</p>
            )}

            {/* Overview */}
            <h2 className="text-xl font-semibold mb-2">Overview</h2>
            <p className="mb-8">{movie.overview || 'No overview available.'}</p>

            {/* Actions */}
            <div className="flex space-x-4">
              <button
                onClick={handleFavorite}
                className={`flex items-center px-4 py-2 rounded-lg ${
                  isFavorite ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                <HeartIcon className="h-5 w-5 mr-2" />
                {isFavorite ? 'Favorited' : 'Favorite'}
              </button>
              <button
                onClick={handleWatchlist}
                className={`flex items-center px-4 py-2 rounded-lg ${
                  isInWatchlist ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                <BookmarkIcon className="h-5 w-5 mr-2" />
                {isInWatchlist ? 'In Watchlist' : 'Watchlist'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Watchlist Modal */}
      {showWatchlistModal && (
        <WatchlistModal
          movie={movie}
          watchlists={watchlists}
          isInWatchlist={isInWatchlist}
          onClose={() => setShowWatchlistModal(false)}
          onUpdate={() => {
            const fetchWatchlists = async () => {
              const response = await watchlistService.getWatchlists();
              setWatchlists(response.watchlists);
              setIsInWatchlist(
                response.watchlists.some(wl => 
                  wl.movies.some(m => m.movieId === movie.id)
                )
              );
            };
            fetchWatchlists();
          }}
        />
      )}
    </div>
  );
};

export default MovieInfo;