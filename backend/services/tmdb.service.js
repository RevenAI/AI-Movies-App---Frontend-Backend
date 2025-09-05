import tmdbApi, { tmdbClient } from '../config/tmdb.js';
import getModels, { MODEL_NAMES } from '../models/helpers/getModels.model.js';
import { DEFAULT_LANGUAGE } from '../lib/constants.js';

const CACHED_MOVIE = MODEL_NAMES.CACHED_MOVIE;
const ENGLISH = DEFAULT_LANGUAGE //default language

class TMDBService {
  /**
   * Get movie details, using cache if available
   * @param {number} movieId - TMDB movie ID
   * @param {string} [language='en-US'] - Language code
   * @param {boolean} [forceRefresh=false] - Bypass cache
   * @returns {Promise<Object>} Movie details
   */
  async getMovieDetails(movieId, language = ENGLISH, forceRefresh = false) {

    const { CachedMovie } = getModels([CACHED_MOVIE]);

    // Try to get from cache first
    if (!forceRefresh) {
      const cached = await CachedMovie.fetchMovie(movieId, language);
      if (cached) {
        return cached;
      }
    }

    // Fetch from TMDB API
    const movieData = await tmdbApi.getMovieDetails(movieId, language);
    
    // Cache the result
    await CachedMovie.refreshMovie(movieId, movieData, language);
    
    return movieData;
  }

  /**
   * Search for movies with caching
   * @param {string} query - Search query 
   * @param {Object} [options] - Search options
   * @param {number} [options.page=1] - Page number
   * @param {string} [options.language='en-US'] - Language code 
   * @returns {Promise<Object>} Search results 
   */ 
  async searchMovies(query, { page = 1, language = ENGLISH } = {}) {
    // Search results typically aren't cached since they're dynamic
    return tmdbApi.searchMovies(query, { page, language });
  }

  /**
   * Get popular movies with caching
   * @param {Object} [options] - Options
   * @param {number} [options.page=1] - Page number
   * @param {string} [options.language='en-US'] - Language code
   * @returns {Promise<Object>} Popular movies
   */
  async getPopularMovies({ page = 1, language = ENGLISH } = {}) {
    // Popular movies change frequently, so we typically don't cache them
    return tmdbApi.getPopularMovies({ page, language });
  }

  /**
   * Get movie credits
   * @param {number} movieId - TMDB movie ID
   * @param {string} [language='en-US'] - Language code
   * @returns {Promise<Object>} Movie credits
   */
  async getMovieCredits(movieId, language = ENGLISH) {
    return tmdbApi.getMovieCredits(movieId, language);
  }

  /**
   * Get similar movies
   * @param {number} movieId - TMDB movie ID
   * @param {Object} [options] - Options
   * @param {number} [options.page=1] - Page number
   * @param {string} [options.language='en-US'] - Language code
   * @returns {Promise<Object>} Similar movies
   */
  async getSimilarMovies(movieId, { page = 1, language = ENGLISH } = {}) {
    return tmdbApi.getSimilarMovies(movieId, { page, language });
  }

  /**
   * Validate if a movie exists on TMDB
   * @param {number} movieId - TMDB movie ID
   * @returns {Promise<boolean>} Whether the movie exists
   */
  async validateMovieId(movieId) {
    try {
      await this.getMovieDetails(movieId);
      return true;
    } catch (error) {
      if (error.message.includes('404')) {
        return false;
      }
      throw error;
    }
  }

  /**
   * Discover movies with filters
   * @param {Object} filters - TMDB discover filters
   * @returns {Promise<Object>} Discover results
   */
  async discoverMovies(filters = {}) {
    return tmdbClient.get('/discover/movie', { params: filters });
  }

  /**
   * Get movie recommendations
   * @param {number} movieId - TMDB movie ID
   * @param {Object} options - Options
   * @param {number} options.page - Page number
   * @param {string} options.language - Language code
   * @returns {Promise<Object>} Recommendations
   */
  async getRecommendations(movieId, { page = 1, language = ENGLISH } = {}) {
    return tmdbClient.get(`/movie/${movieId}/recommendations`, {
      params: { page, language },
    });
  }

  /**
   * Get trending movies
   * @param {Object} options - Options
   * @param {number} options.page - Page number
   * @param {string} options.language - Language code
   * @param {string} options.time_window - 'day' or 'week'
   * @returns {Promise<Object>} Trending movies
   */
  async getTrendingMovies({ page = 1, language = ENGLISH, time_window = 'day' } = {}) {
    return tmdbClient.get(`/trending/movie/${time_window}`, {
      params: { page, language },
    });
  }

  /**
   * Get top rated movies
   * @param {Object} options - Options
   * @param {number} options.page - Page number
   * @param {string} options.language - Language code
   * @returns {Promise<Object>} Top rated movies
   */
  async getTopRatedMovies({ page = 1, language = ENGLISH } = {}) {
    return tmdbClient.get('/movie/top_rated', {
      params: { page, language },
    });
  }

  /**
   * Get upcoming movies
   * @param {Object} options - Options
   * @param {number} options.page - Page number
   * @param {string} options.language - Language code
   * @param {string} options.region - Region code
   * @returns {Promise<Object>} Upcoming movies
   */
  async getUpcomingMovies({ page = 1, language = ENGLISH, region } = {}) {
    return tmdbClient.get('/movie/upcoming', {
      params: { page, language, region },
    });
  }

}

export default new TMDBService();