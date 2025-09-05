import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import movieService from '../../api/movies';
import MovieGrid from './MovieGrid';
import SectionHeader from './SectionHeader';
import Skeleton from './Skeleton';
import config from '../../../config/appConfig';
import useAuth from '../../hooks/useAuth';

const TopRatedMovies = () => {
  const { isAuthenticated } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const isDev = config.isDevMode;

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const response = await movieService.getTopRatedMovies(page);
        setMovies(prev => [...prev, ...response.results]);
        setTotalPages(response.total_pages);
      } catch (error) {
        toast.error('Failed to load top rated movies. Please try again later.');
        if (isDev) console.error('Error fetching top rated movies:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [page, isDev, isAuthenticated]);

  const loadMore = () => {
    if (page < totalPages) {
      setPage(prev => prev + 1);
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <SectionHeader 
          title="Top Rated Movies" 
          showBackButton={true}
        />

        {loading && movies.length === 0 ? (
          <Skeleton count={12} className="h-64" />
        ) : (
          <>
            <MovieGrid movies={movies} />
            {page < totalPages && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TopRatedMovies;