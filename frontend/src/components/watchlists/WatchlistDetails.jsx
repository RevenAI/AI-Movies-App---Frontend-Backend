import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
//import watchlistService from '../../api/watchlists';
import MovieGrid from '../movies/MovieGrid';
import config from '../../../config/appConfig';
import EditWatchlistModal from './EditWatchlistModal';

const WatchlistDetails = ({ watchlist, onUpdate, onDelete }) => {
  const navigate = useNavigate();
  const [showEditModal, setShowEditModal] = useState(false);

  const handleDelete = () => {
    toast('Are you sure you want to delete this watchlist?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          try {
            await onDelete(watchlist._id);
            toast.success('Watchlist deleted');
            navigate('/watchlists');
          } catch (error) {
            const msg = 'Failed to delete watchlist';
            if (config.isDevMode) console.log(msg, error)
            toast.error(msg);
          }
        }
      },
      cancel: {
        label: 'Cancel'
      }
    });
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      {/* Header */}
      <div className="relative h-64 bg-gray-800 overflow-hidden">
        {watchlist.coverImage ? (
          <img
            src={watchlist.coverImage}
            alt={watchlist.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-indigo-900 to-purple-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent" />
        
        <div className="relative container mx-auto px-4 h-full flex flex-col justify-end pb-8">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">{watchlist.name}</h1>
              <p className="text-gray-300 max-w-2xl">{watchlist.description}</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="p-2 bg-gray-800 hover:bg-gray-700 rounded-full"
                aria-label="Edit watchlist"
              >
                <PencilIcon className="h-5 w-5" />
              </button>
              <button
                onClick={handleDelete}
                className="p-2 bg-gray-800 hover:bg-red-600 rounded-full"
                aria-label="Delete watchlist"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            Movies ({watchlist.movies?.length || 0})
          </h2>
          <Link
            to="/movies"
            className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Movies
          </Link>
        </div>

        {watchlist.movies?.length > 0 ? (
          <MovieGrid movies={watchlist.movies.map(m => ({
            ...m.details,
            id: m.movieId,
            isInWatchlist: true
          }))} />
        ) : (
          <div className="text-center py-12 bg-gray-800 rounded-lg">
            <h3 className="text-xl font-medium mb-2">No movies in this watchlist yet</h3>
            <p className="text-gray-400 mb-4">
              Add movies to get started
            </p>
            <Link
              to="/movies"
              className="inline-block px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              Browse Movies
            </Link>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <EditWatchlistModal
          watchlist={watchlist}
          onClose={() => setShowEditModal(false)}
          onUpdate={onUpdate}
        />
      )}
    </div>
  );
};

export default WatchlistDetails;