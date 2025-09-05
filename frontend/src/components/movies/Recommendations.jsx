import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import movieService from '../../api/movies';
import MovieGrid from './MovieGrid';
import Skeleton from './Skeleton';
import config from '../../../config/appConfig';

const Recommendations = ({ movieId }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const data = await movieService.getRecommendations(movieId);
        setMovies(data.results.slice(0, 6));
      } catch (error) {
        const msg = 'Failed to load recommendations';
        if (config.isDevMode) console.log(msg, error);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [movieId]);

  if (loading) {
    return <Skeleton count={6} className="h-64" />;
  }

  return <MovieGrid movies={movies} />;
};

export default Recommendations;