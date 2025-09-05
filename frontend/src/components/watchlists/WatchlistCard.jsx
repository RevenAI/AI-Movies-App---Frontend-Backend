import { Link } from 'react-router-dom';
import { EllipsisVerticalIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';

const WatchlistCard = ({ watchlist, onDelete }) => {
  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toast('Are you sure you want to delete this watchlist?', {
      action: {
        label: 'Delete',
        onClick: () => onDelete(watchlist._id)
      },
      cancel: {
        label: 'Cancel'
      }
    });
  };

  return (
    <Link
      to={`/watchlists/${watchlist._id}`}
      className="group relative block rounded-xl overflow-hidden bg-gray-800 hover:bg-gray-700 transition-colors"
    >
      {/* Cover Image or Movie Previews */}
      <div className="aspect-[3/2] relative">
        {watchlist.coverImage ? (
          <img
            src={watchlist.coverImage}
            alt={watchlist.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="grid grid-cols-2 h-full">
            {watchlist.previewMovies?.map((movie, index) => (
              <div key={index} className="relative">
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="bg-gray-700 w-full h-full flex items-center justify-center">
                    <span className="text-gray-400 text-xs">No image</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      </div>

      {/* Watchlist Info */}
      <div className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-lg truncate">{watchlist.name}</h3>
            <p className="text-sm text-gray-400 mt-1 line-clamp-2">
              {watchlist.description || 'No description'}
            </p>
          </div>
          <button
            onClick={handleDelete}
            className="p-1 text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <EllipsisVerticalIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 flex justify-between items-center text-sm">
          <span className="text-gray-400">
            {watchlist.movieCount || 0} movies
          </span>
          {watchlist.isPublic ? (
            <span className="text-green-400">Public</span>
          ) : (
            <span className="text-gray-400">Private</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default WatchlistCard;