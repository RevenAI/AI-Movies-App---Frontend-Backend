import { Link } from 'react-router-dom';
import { StarIcon } from '@heroicons/react/24/solid';

const HeroSection = ({ movies }) => {
  if (!movies || movies.length === 0) return null;

  const featuredMovie = movies[0];
  const secondaryMovies = movies.slice(1, 5);

  return (
    <div className="relative h-[80vh] w-full overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={`https://image.tmdb.org/t/p/original${featuredMovie.backdrop_path}`}
          alt={featuredMovie.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end container mx-auto px-4 pb-16">
        <div className="max-w-3xl">
          <h1 className="text-5xl font-bold mb-4">{featuredMovie.title}</h1>
          <div className="flex items-center mb-6">
            <div className="flex items-center mr-4">
              <StarIcon className="h-6 w-6 text-yellow-400 mr-1" />
              <span>{featuredMovie.vote_average.toFixed(1)}</span>
            </div>
            <span className="mr-4">{new Date(featuredMovie.release_date).getFullYear()}</span>
            <span>{featuredMovie.genre_ids.join(', ')}</span>
          </div>
          <p className="text-lg mb-8 line-clamp-3">{featuredMovie.overview}</p>
          <div className="flex space-x-4">
            <Link
              to={`/movies/${featuredMovie.id}`}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors"
            >
              View Details
            </Link>
            <button className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-colors">
              Watch Trailer
            </button>
          </div>
        </div>

        {/* Secondary Movies */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {secondaryMovies.map((movie) => (
            <Link
              key={movie.id}
              to={`/movies/${movie.id}`}
              className="group relative h-40 rounded-lg overflow-hidden"
            >
              <img
                src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                alt={movie.title}
                className="w-full h-full object-cover group-hover:opacity-75 transition-opacity"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-3">
                <h3 className="text-white font-medium truncate">{movie.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroSection;