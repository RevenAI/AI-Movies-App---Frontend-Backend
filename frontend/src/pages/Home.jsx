import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import movieService from '../api/movies';
import { toast } from 'sonner';
import MovieGrid from '../components/movies/MovieGrid';
import SectionHeader from '../components/movies/SectionHeader';
import Skeleton from '../components/movies/Skeleton';
import config from '../../config/appConfig';
import useAuth from '../hooks/useAuth';

const Home = () => {
  const { isAuthenticated } = useAuth(); 
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [loading, setLoading] = useState({
    trending: true,
    popular: true,
    topRated: true,
    upcoming: true
  });

  const isDev = config.isDevMode;

  // Hero slides content
  const heroSlides = [
    {
      title: "3MTT Cohort 3",
      subtitle: "Building Nigeria's Tech Future",
      description: "This project is part of the 3 Million Technical Talent (3MTT) program by the Nigerian government to develop technical skills",
      image: "https://3mtt.nitda.gov.ng/wp-content/uploads/2023/10/Group-5.png",
      cta: "Learn More",
      link: "https://3mtt.nitda.gov.ng"
    },
    {
      title: "Digital Skills Empowerment",
      subtitle: "3MTT Initiative",
      description: "Join over 3 million Nigerians being trained in software development, cloud computing, and other digital skills",
      image: "https://3mtt.nitda.gov.ng/wp-content/uploads/2023/10/Group-5.png",
      cta: "Visit 3MTT",
      link: "https://3mtt.nitda.gov.ng"
    },
    {
      title: "Nigeria's Digital Economy",
      subtitle: "Innovation & Growth",
      description: "Supporting the Federal Ministry of Communications, Innovation & Digital Economy's vision for a tech-driven Nigeria",
      bgImage: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
    },
    {
      title: trendingMovies[0]?.title || "Featured Movie",
      subtitle: "Now Trending",
      description: trendingMovies[0]?.overview || "Check out the latest popular movies",
      bgImage: trendingMovies[0]?.backdrop_path ? `https://image.tmdb.org/t/p/original${trendingMovies[0].backdrop_path}` : null
    },
    {
      title: "Game On!",
      subtitle: "Latest Releases",
      description: "Discover exciting new games coming this season",
      bgImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
    }
  ];

  // Auto-rotate slides every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroSlides.length]);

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
    <div className="bg-gray-900 text-white min-h-screen">
      {/* Custom Hero Section with rotating slides */}
      {loading.trending ? (
        <Skeleton className="h-[80vh] w-full" />
      ) : (
        <div className="relative h-[80vh] w-full overflow-hidden">
          {/* Slides */}
          {heroSlides.map((slide, index) => (
            <div 
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${index === activeSlide ? 'opacity-100' : 'opacity-0'}`}
            >
              {/* Background */}
              <div className="absolute inset-0 bg-gray-800">
                {slide.bgImage ? (
                  <img
                    src={slide.bgImage}
                    alt=""
                    className="w-full h-full object-cover opacity-70"
                  />
                ) : slide.image ? (
                  <div className="flex items-center justify-center h-full">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="h-full object-contain"
                    />
                  </div>
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent" />
              </div>
              
              {/* Content */}
              <div className="relative z-10 h-full flex flex-col justify-end container mx-auto px-4 pb-16">
                <div className="max-w-3xl">
                  <h1 className="text-4xl md:text-5xl font-bold mb-2">{slide.title}</h1>
                  <h2 className="text-2xl md:text-3xl text-indigo-300 mb-4">{slide.subtitle}</h2>
                  <p className="text-lg mb-8 line-clamp-3">{slide.description}</p>
                  {slide.cta && (
                    <a
                      href={slide.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors"
                    >
                      {slide.cta}
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {/* Slide indicators */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
            {heroSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveSlide(index)}
                className={`w-3 h-3 rounded-full transition-colors ${index === activeSlide ? 'bg-indigo-500' : 'bg-gray-500'}`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* 3MTT Program Section */}
      <div className="container mx-auto px-4 py-12">
        <SectionHeader 
          title="3MTT Cohort 3 Capstone Project" 
          subtitle="Building Nigeria's Digital Future"
        />
        <div className="bg-gray-800 rounded-xl p-6 md:p-8 mb-12">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-4">About 3MTT Program</h3>
              <p className="mb-4">
                The 3 Million Technical Talent (3MTT) program is a critical part of the Renewed Hope agenda to 
                position Nigeria as a net talent exporter. This platform was developed as a capstone project 
                for Cohort 3 of the Software Development track.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-700 p-4 rounded-lg">
                  <h4 className="font-bold text-indigo-300 mb-2">Skills Acquired</h4>
                  <ul className="text-sm space-y-1">
                    <li>• React & Frontend Development</li>
                    <li>• API Integration</li>
                    <li>• UI/UX Principles</li>
                    <li>• Project Management</li>
                  </ul>
                </div>
                <div className="bg-gray-700 p-4 rounded-lg">
                  <h4 className="font-bold text-indigo-300 mb-2">Program Benefits</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Free technical training</li>
                    <li>• Job placement support</li>
                    <li>• Entrepreneurial skills</li>
                    <li>• National digital growth</li>
                  </ul>
                </div>
              </div>
              <a
                href="https://3mtt.nitda.gov.ng"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium"
              >
                Visit Official 3MTT Website
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
            <div className="flex-1 flex justify-center">
              <img 
                src="https://3mtt.nitda.gov.ng/wp-content/uploads/2023/10/Group-5.png" 
                alt="3MTT Logo" 
                className="max-w-full h-auto max-h-64 object-contain"
              />
            </div>
          </div>
        </div>

        {/* Rest of your existing movie sections */}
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

        {/* Updated CTA */}
        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-4">
            {isAuthenticated ? 'Discover More Content' : 'Join Our Community'}
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            {isAuthenticated 
              ? 'Explore our growing collection of movies and entertainment.' 
              : 'Create an account to get personalized recommendations and more!'}
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to={isAuthenticated ? "/movies" : "/register"}
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-lg font-semibold transition-colors"
            >
              {isAuthenticated ? 'Browse Movies' : 'Sign Up Free'}
            </Link>
            {!isAuthenticated && (
              <Link
                to="/login"
                className="px-8 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-lg font-semibold transition-colors"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;