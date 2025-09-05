import { Link } from 'react-router-dom';
import { StarIcon } from '@heroicons/react/24/solid';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';

const RatingCard = ({ rating, onEdit, onDelete }) => {
  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toast('Are you sure you want to delete this rating?', {
      action: {
        label: 'Delete',
        onClick: () => onDelete(rating.movieId)
      },
      cancel: {
        label: 'Cancel'
      }
    });
  };

  return (
    <Link
      to={`/movies/${rating.movieId}`}
      className="group relative block bg-gray-800 hover:bg-gray-700 rounded-lg overflow-hidden transition-colors"
    >
      <div className="flex">
        {/* Movie Poster */}
        <div className="w-24 h-36 flex-shrink-0">
          {rating.movieDetails?.poster_path ? (
            <img
              src={`https://image.tmdb.org/t/p/w200${rating.movieDetails.poster_path}`}
              alt={rating.movieDetails.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-700 flex items-center justify-center">
              <span className="text-gray-400 text-xs">No image</span>
            </div>
          )}
        </div>

        {/* Rating Info */}
        <div className="p-4 flex-1">
          <div className="flex justify-between">
            <h3 className="font-semibold text-lg truncate">
              {rating.movieDetails?.title || 'Unknown Movie'}
            </h3>
            <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onEdit(rating);
                }}
                className="text-gray-400 hover:text-white"
                aria-label="Edit rating"
              >
                <PencilIcon className="h-5 w-5" />
              </button>
              <button
                onClick={handleDelete}
                className="text-gray-400 hover:text-red-500"
                aria-label="Delete rating"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center mt-1">
            <StarIcon className="h-5 w-5 text-yellow-400 mr-1" />
            <span className="font-medium">{rating.rating}/10</span>
          </div>

          {rating.review && (
            <p className="mt-2 text-gray-300 line-clamp-2 text-sm">
              {rating.review}
            </p>
          )}

          {rating.movieDetails?.release_date && (
            <p className="mt-2 text-gray-400 text-sm">
              {new Date(rating.movieDetails.release_date).getFullYear()}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default RatingCard;