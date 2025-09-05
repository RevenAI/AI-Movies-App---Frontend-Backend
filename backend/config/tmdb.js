import axios from 'axios';
import config from './settingsConfig.js';
import AppError from '../utils/tools/appError.js'
import { DEFAULT_LANGUAGE } from '../lib/constants.js';

const ENGLISH = DEFAULT_LANGUAGE //default language

const TMDB_API_KEY = config.tmdb.api_key;
const TMDB_BASE_URL = config.tmdb.tmdb_url;

if (!TMDB_API_KEY || !TMDB_BASE_URL) {
  throw new AppError(400, 'Missing essential TMDB variables in dot env file.');
}

export const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
    language: ENGLISH,
  },
  timeout: 5000,
});

// Response interceptor to handle errors
tmdbClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      const errorMessage = error.response.data?.status_message || 'TMDB API Error';
      const statusCode = error.response.status;
      throw new AppError(500, `TMDB Error ${statusCode}: ${errorMessage}`);
    } else if (error.request) {
      // The request was made but no response was received
      throw new AppError(404, 'No response received from TMDB API');
    } else {
      // Something happened in setting up the request that triggered an Error
      throw new AppError(404, `TMDB Request Error: ${error.message}`);
    }
  }
);

export default {
  /**
   * Fetch movie details from TMDB
   * @param {number} movieId - TMDB movie ID
   * @param {string} [language='en-US'] - Language code
   * @returns {Promise<Object>} Movie details
   */
  async getMovieDetails(movieId, language = ENGLISH) {
    return tmdbClient.get(`/movie/${movieId}`, {
      params: { language },
    });
  },

  /**
   * Search for movies on TMDB
   * @param {string} query - Search query
   * @param {Object} [options] - Search options
   * @param {number} [options.page=1] - Page number
   * @param {string} [options.language='en-US'] - Language code
   * @returns {Promise<Object>} Search results
   */
  async searchMovies(query, { page = 1, language = ENGLISH } = {}) {
    return tmdbClient.get('/search/movie', {
      params: {
        query,
        page,
        language,
      },
    });
  },

  /**
   * Get popular movies from TMDB
   * @param {Object} [options] - Options
   * @param {number} [options.page=1] - Page number
   * @param {string} [options.language='en-US'] - Language code
   * @returns {Promise<Object>} Popular movies
   */
  async getPopularMovies({ page = 1, language = ENGLISH } = {}) {
    return tmdbClient.get('/movie/popular', {
      params: {
        page,
        language,
      },
    });
  },

  /**
   * Get movie credits from TMDB
   * @param {number} movieId - TMDB movie ID
   * @param {string} [language='en-US'] - Language code
   * @returns {Promise<Object>} Movie credits
   */
  async getMovieCredits(movieId, language = ENGLISH) {
    return tmdbClient.get(`/movie/${movieId}/credits`, {
      params: { language },
    });
  },

  /**
   * Get similar movies from TMDB
   * @param {number} movieId - TMDB movie ID
   * @param {Object} [options] - Options
   * @param {number} [options.page=1] - Page number
   * @param {string} [options.language='en-US'] - Language code
   * @returns {Promise<Object>} Similar movies
   */
  async getSimilarMovies(movieId, { page = 1, language = ENGLISH } = {}) {
    return tmdbClient.get(`/movie/${movieId}/similar`, {
      params: {
        page,
        language,
      },
    });
  },
};