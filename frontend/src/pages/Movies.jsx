import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import movieService from '../api/movies';
import { toast } from 'sonner';
import HeroSection from '../components/movies/HeroSection';
import MovieGrid from '../components/movies/MovieGrid';
import SectionHeader from '../components/movies/SectionHeader';
import Skeleton from '../components/movies/Skeleton';
import config from '../../config/appConfig';
import useAuth from '../hooks/useAuth';

const Movies = () => {
  const { isAuthenticated } = useAuth(); 
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);
  const [loading, setLoading] = useState({
    trending: true,
    popular: true,
    topRated: true,
    upcoming: true
  });

  const isDev = config.isDevMode;

  useEffect(() => {
    const fetchMovies = async () => {
      try {

        // Fetch trending movies
        const trending = await movieService.getTrendingMovies();
        setTrendingMovies(trending.results?.slice(0, 10) || []);
        setLoading(prev => ({ ...prev, trending: false }));

        // Fetch popular movies
        const popular = await movieService.getPopularMovies();
        setPopularMovies(popular.results?.slice(0, 12) || []);
        setLoading(prev => ({ ...prev, popular: false }));

        // Fetch top rated movies
        const topRated = await movieService.getTopRatedMovies();
        setTopRatedMovies(topRated.results?.slice(0, 12) || []);
        setLoading(prev => ({ ...prev, topRated: false }));

        // Fetch upcoming movies
        const upcoming = await movieService.getUpcomingMovies();
        setUpcomingMovies(upcoming.results?.slice(0, 12) || []);
        setLoading(prev => ({ ...prev, upcoming: false }));
      } catch (error) {
        toast.error('Failed to load movies. Please try again later.');
        if (isDev) console.error('Error fetching movies:', error);
        // Set loading to false for all sections if error occurs
        setLoading({
          trending: false,
          popular: false,
          topRated: false,
          upcoming: false
        });
      }
    };

    fetchMovies();
  }, [isDev, isAuthenticated]);

  return (
    <div className="bg-gray-900 text-white min-h-screen pt-8 sm:pt-0">
      {/* Hero Section */}
      {loading.trending ? (
        <Skeleton className="h-[80vh] w-full" />
      ) : (
        <HeroSection movies={trendingMovies} />
      )}

      <div className="container mx-auto px-4 py-12">
        {/* Popular Movies */}
        <SectionHeader 
          title="Popular Movies" 
          link="/movies/popular" 
          linkText="View All"
        />
        {loading.popular ? (
          <Skeleton count={6} className="h-64" />
        ) : (
          <MovieGrid movies={popularMovies} />
        )}

        {/* Top Rated Movies */}
        <SectionHeader 
          title="Top Rated" 
          link="/movies/top-rated" 
          linkText="View All"
        />
        {loading.topRated ? (
          <Skeleton count={6} className="h-64" />
        ) : (
          <MovieGrid movies={topRatedMovies} />
        )}

        {/* Upcoming Movies */}
        <SectionHeader 
          title="Coming Soon" 
          link="/movies/upcoming" 
          linkText="View All"
        />
        {loading.upcoming ? (
          <Skeleton count={6} className="h-64" />
        ) : (
          <MovieGrid movies={upcomingMovies} />
        )}

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-4">
            {isAuthenticated ? 'Discover Your Next Favorite Movie' : 'Join U-Movies Today'}
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            {isAuthenticated 
              ? 'Get personalized recommendations based on your taste.' 
              : 'Create an account to save favorites, get recommendations, and more!'}
          </p>
          <Link
            to={isAuthenticated ? "/movies" : "/register"}
            className="inline-block px-8 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-lg font-semibold transition-colors"
          >
            {isAuthenticated ? 'Browse Movies' : 'Sign Up Free'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Movies;