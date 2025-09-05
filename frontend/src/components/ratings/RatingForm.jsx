import { useState, useEffect } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import { toast } from 'sonner';

const RatingForm = ({ movie, initialRating, onSubmit, onCancel }) => {
  const [rating, setRating] = useState(initialRating?.rating || 0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState(initialRating?.review || '');
  const [containsSpoilers, setContainsSpoilers] = useState(
    initialRating?.containsSpoilers || false
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialRating) {
      setRating(initialRating.rating);
      setReview(initialRating.review);
      setContainsSpoilers(initialRating.containsSpoilers);
    }
  }, [initialRating]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({
        movieId: movie.id,
        rating,
        review,
        containsSpoilers
      });
      toast.success(`Rating ${initialRating ? 'updated' : 'added'} successfully`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {[...Array(10)].map((_, i) => {
            const ratingValue = i + 1;
            return (
              <button
                key={i}
                type="button"
                className="p-1"
                onClick={() => setRating(ratingValue)}
                onMouseEnter={() => setHover(ratingValue)}
                onMouseLeave={() => setHover(0)}
              >
                <StarIcon
                  className={`h-8 w-8 ${
                    ratingValue <= (hover || rating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-400'
                  }`}
                />
              </button>
            );
          })}
        </div>
        <span className="text-xl font-bold">
          {hover || rating || '0'}/10
        </span>
      </div>

      <div>
        <label htmlFor="review" className="block text-sm font-medium text-gray-300 mb-2">
          Review {containsSpoilers && <span className="text-red-400">(Contains Spoilers)</span>}
        </label>
        <textarea
          id="review"
          rows="4"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Share your thoughts about this movie..."
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="containsSpoilers"
          checked={containsSpoilers}
          onChange={(e) => setContainsSpoilers(e.target.checked)}
          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-700 rounded"
        />
        <label htmlFor="containsSpoilers" className="ml-2 text-sm text-gray-300">
          My review contains spoilers
        </label>
      </div>

      <div className="flex justify-end space-x-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-700 rounded-lg hover:bg-gray-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || rating === 0}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium disabled:opacity-50"
        >
          {loading
            ? 'Submitting...'
            : initialRating
            ? 'Update Rating'
            : 'Submit Rating'}
        </button>
      </div>
    </form>
  );
};

export default RatingForm;