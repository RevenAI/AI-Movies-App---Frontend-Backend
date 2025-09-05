import { useState } from 'react';
import { XMarkIcon, CheckIcon } from '@heroicons/react/24/solid';
import { toast } from 'sonner';
import watchlistService from '../../api/watchlists';

const WatchlistModal = ({ 
  movie, 
  watchlists, 
  isInWatchlist, 
  onClose, 
  onUpdate 
}) => {
  const [loading, setLoading] = useState(false);

  const handleAddToWatchlist = async (watchlistId) => {
    try {
      setLoading(true);
      await watchlistService.addMovieToWatchlist(watchlistId, movie.id);
      toast.success('Movie added to watchlist');
      onUpdate();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to watchlist');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWatchlist = async (watchlistId) => {
    try {
      setLoading(true);
      await watchlistService.removeMovieFromWatchlist(watchlistId, movie.id);
      toast.success('Movie removed from watchlist');
      onUpdate();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove from watchlist');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="relative w-full max-w-md bg-gray-800 rounded-lg shadow-xl">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h3 className="text-lg font-semibold">
            {isInWatchlist ? 'Manage in Watchlists' : 'Add to Watchlist'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white"
            disabled={loading}
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {watchlists.length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              You don't have any watchlists yet
            </div>
          ) : (
            <ul className="space-y-2">
              {watchlists.map((watchlist) => {
                const movieInThisWatchlist = watchlist.movies.some(
                  m => m.movieId === movie.id
                );
                
                return (
                  <li key={watchlist._id} className="flex items-center justify-between p-3 hover:bg-gray-700 rounded-lg">
                    <span className="truncate">{watchlist.name}</span>
                    <button
                      onClick={() => 
                        movieInThisWatchlist 
                          ? handleRemoveFromWatchlist(watchlist._id) 
                          : handleAddToWatchlist(watchlist._id)
                      }
                      disabled={loading}
                      className={`p-2 rounded-full ${
                        movieInThisWatchlist 
                          ? 'text-green-400 hover:bg-gray-600' 
                          : 'text-gray-400 hover:bg-gray-600'
                      }`}
                    >
                      {movieInThisWatchlist ? (
                        <CheckIcon className="h-5 w-5" />
                      ) : (
                        <PlusIcon className="h-5 w-5" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 flex justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Simple PlusIcon component since it's not in @heroicons/react/24/solid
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

export default WatchlistModal;