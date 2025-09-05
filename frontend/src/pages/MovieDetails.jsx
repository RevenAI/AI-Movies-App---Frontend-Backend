import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import movieService from '../api/movies';
import MovieInfo from '../components/movies/MovieInfo';
import CastList from '../components/movies/CastList';
import SimilarMovies from '../components/movies/SimilarMovies';
import Recommendations from '../components/movies/Recommendations';
import Skeleton from '../components/movies/Skeleton';
import useAuth from '../hooks/useAuth';

const MovieDetails = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        const data = await movieService.getMovieDetails(movieId);
        setMovie(data);
      } catch (err) {
        setError(err.message);
        toast.error('Failed to load movie details');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [movieId, navigate]);

  if (loading) {
    return (
      <div className="bg-gray-900 text-white min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-96" />
          <div className="mt-8">
            <Skeleton count={6} className="h-12" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Movie not found</h1>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <MovieInfo movie={movie} isAuthenticated={isAuthenticated} />
      
      <div className="container mx-auto px-4 py-8">
        {/* Cast Section */}
        {movie.credits?.cast?.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Cast</h2>
            <CastList cast={movie.credits.cast.slice(0, 10)} />
          </div>
        )}
        
        {/* Similar Movies */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Similar Movies</h2>
          <SimilarMovies movieId={movieId} />
        </div>
        
        {/* Recommendations */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
          <Recommendations movieId={movieId} />
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;