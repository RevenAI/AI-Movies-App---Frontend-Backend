import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StarIcon, HeartIcon, BookmarkIcon } from '@heroicons/react/24/solid';
import { toast } from 'sonner';
import movieService from '../../api/movies';
import watchlistService from '../../api/watchlists';
import WatchlistModal from '../watchlists/WatchlistModal';
import config from '../../../config/appConfig';
import useAuth from '../../hooks/useAuth';

const MovieCard = ({ movie }) => {
  const { isAuthenticated } = useAuth();
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlists, setWatchlists] = useState([]);
  const [showWatchlistModal, setShowWatchlistModal] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchWatchlists = async () => {
        try {
          const response = await watchlistService.getWatchlists();
          setWatchlists(response.watchlists);
          setIsInWatchlist(
            response.watchlists.some(wl => 
              wl.movies.some(m => m.movieId === movie.id)
            )
          );
        } catch (error) {
          const msg = 'Failed to fetch watchlists';
         if (config.isDevMode) console.error(msg, error);
         toast.error(msg);
        }
      };
      fetchWatchlists();
    }
  }, [isAuthenticated, movie.id]);

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.info('Please login to add favorites');
      return;
    }

    try {
      if (movie.isFavorite) {
        await movieService.removeFavorite(movie.id);
        toast.success('Removed from favorites');
      } else {
        await movieService.addFavorite(movie.id);
        toast.success('Added to favorites');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update favorites');
    }
  };

  const handleWatchlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.info('Please login to use watchlists');
      return;
    }
    setShowWatchlistModal(true);
  };

  return (
    <>
      <Link
        to={`/movies/${movie.id}`}
        className="group relative block rounded-lg overflow-hidden transition-transform hover:scale-105"
      >
        {/* Movie Poster */}
        <div className="aspect-[2/3] relative">
          <img
            src={
              movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : '/placeholder-movie.jpg'
            }
            alt={movie.title}
            className="w-full h-full object-cover"
          />
          
          {/* Rating */}
          <div className="absolute top-2 left-2 bg-gray-900/80 rounded-full px-2 py-1 flex items-center text-sm">
            <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
            <span>{movie.vote_average?.toFixed(1) || 'N/A'}</span>
          </div>
          
          {/* Favorite Button */}
          <button
            onClick={handleFavorite}
            className="absolute top-2 right-2 p-2 bg-gray-900/80 rounded-full hover:bg-red-500 transition-colors"
            aria-label={movie.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <HeartIcon
              className={`h-5 w-5 ${movie.isFavorite ? 'text-red-500 fill-current' : 'text-white'}`}
            />
          </button>

          {/* Watchlist Button */}
          <button
            onClick={handleWatchlist}
            className="absolute top-12 right-2 p-2 bg-gray-900/80 rounded-full hover:bg-indigo-500 transition-colors"
            aria-label={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            <BookmarkIcon
              className={`h-5 w-5 ${isInWatchlist ? 'text-indigo-500 fill-current' : 'text-white'}`}
            />
          </button>
        </div>
        
        {/* Movie Info */}
        <div className="p-3 bg-gray-800">
          <h3 className="font-semibold truncate">{movie.title}</h3>
          <p className="text-sm text-gray-400">
            {movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}
          </p>
        </div>
      </Link>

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
    </>
  );
};

export default MovieCard;