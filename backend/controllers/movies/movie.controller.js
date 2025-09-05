import AsyncHandler from "express-async-handler";
import BaseController from "../base/base.controller.js";
import getModels, { MODEL_NAMES } from '../../models/helpers/getModels.model.js';
import { DEFAULT_LANGUAGE } from '../../lib/constants.js';
import tmdbService from '../../services/tmdb.service.js';
import AppError from "../../utils/tools/appError.js";


//constants
const MOVIES = MODEL_NAMES.CACHED_MOVIE;
const USER = MODEL_NAMES.USER;
const ENGLISH = DEFAULT_LANGUAGE;

//models
const { User } = getModels([USER]);


class MovieController extends BaseController {
    constructor() {
        super(MOVIES)
    }
  /**
   * @desc Discover movies with filters
   * @route GET /api/movies
   * @access Public (Optional auth for personalized results)
   */
  discoverMovies = AsyncHandler(async (req, res) => {
    const {
      page = 1,
      language = ENGLISH,
      sort_by = 'popularity.desc',
      include_adult = 'false',
      include_video = 'false',
      year,
      primary_release_year,
      region,
      with_watch_providers,
      with_genres,
      without_genres,
      with_keywords,
      without_keywords,
      with_runtime_gte,
      with_runtime_lte,
      with_original_language,
      with_watch_monetization_types,
      'release_date.gte': release_date_gte,
      'release_date.lte': release_date_lte,
      'vote_average.gte': vote_average_gte,
      'vote_average.lte': vote_average_lte,
      'vote_count.gte': vote_count_gte,
      'with_crew': with_crew,
      'with_people': with_people,
      'with_companies': with_companies,
    } = req.query;

    // Build query params object
    const queryParams = {
      page: parseInt(page),
      language,
      sort_by,
      include_adult: include_adult === 'true',
      include_video: include_video === 'true',
    };

    // Add optional filters
    if (year) queryParams.year = parseInt(year);
    if (primary_release_year) queryParams.primary_release_year = parseInt(primary_release_year);
    if (region) queryParams.region = region;
    if (with_watch_providers) queryParams.with_watch_providers = with_watch_providers;
    if (with_genres) queryParams.with_genres = with_genres;
    if (without_genres) queryParams.without_genres = without_genres;
    if (with_keywords) queryParams.with_keywords = with_keywords;
    if (without_keywords) queryParams.without_keywords = without_keywords;
    if (with_runtime_gte) queryParams['with_runtime.gte'] = parseInt(with_runtime_gte);
    if (with_runtime_lte) queryParams['with_runtime.lte'] = parseInt(with_runtime_lte);
    if (with_original_language) queryParams.with_original_language = with_original_language;
    if (release_date_gte) queryParams['release_date.gte'] = release_date_gte;
    if (release_date_lte) queryParams['release_date.lte'] = release_date_lte;
    if (vote_average_gte) queryParams['vote_average.gte'] = parseFloat(vote_average_gte);
    if (vote_average_lte) queryParams['vote_average.lte'] = parseFloat(vote_average_lte);
    if (vote_count_gte) queryParams['vote_count.gte'] = parseInt(vote_count_gte);
    if (with_crew) queryParams.with_crew = with_crew;
    if (with_people) queryParams.with_people = with_people;
    if (with_companies) queryParams.with_companies = with_companies;
    if (with_watch_monetization_types) queryParams.with_watch_monetization_types = with_watch_monetization_types;

    // Get from TMDB
    const result = await tmdbService.discoverMovies(queryParams);

    // If user is authenticated, vaforite could be added here
    if (req.user) {
      const user = await User.findById(req.user._id).select('favorites');
      result.results = result.results.map(movie => ({
        ...movie,
        isFavorite: user.favorites.some(fav => fav.movieId === movie.id),
      }));
    }

    if (!result || result.length === 0) {
        throw new AppError(404, `No movies found`);
      }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Movies discovered successfully',
        data: result
    });
  })

  /**
   * @desc Search movies by query
   * @route GET /api/movies/search
   * @access Public
   */
  searchMovies = AsyncHandler(async (req, res) => {
    const { query, page = 1, language = ENGLISH } = req.query;

    if (!query || query.trim().length < 2) {
      throw new AppError(400, 'Search query must be at least 2 characters');
    }

    const results = await tmdbService.searchMovies(query, { 
      page: parseInt(page), 
      language 
    });

    // If user is authenticated, add favorite status
    if (req.user) {
      const user = await User.findById(req.user._id).select('favorites');
      results.results = results.results.map(movie => ({
        ...movie,
        isFavorite: user.favorites.some(fav => fav.movieId === movie.id),
      }));
    }

    if (!results.results || results.results.length === 0) {
        throw new AppError(404, `No movies found for query "${query}"`);
      }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Search results retrieved',
        data: results
    });
  })

  /**
   * @desc Get movie details
   * @route GET /api/movies/:movieId
   * @access Public
   */
  getMovieDetails = AsyncHandler(async (req, res) => {
    const { movieId } = req.params;
    const { language = ENGLISH, append_to_response = '' } = req.query;

    if (!movieId || isNaN(movieId)) {
      throw new AppError(400, 'Valid movie ID is required');
    }

    const movie = await tmdbService.getMovieDetails(parseInt(movieId), language, append_to_response);

    // If user is authenticated, add favorite status and watchlist status
    if (req.user) {
      const user = await User.findById(req.user._id)
        .select('favorites')
        .populate({
          path: 'watchlists',
          select: 'movies name',
          match: { 'movies.movieId': parseInt(movieId) }
        });

      movie.isFavorite = user.favorites.some(fav => fav.movieId === movie.id);
      movie.inWatchlists = user.watchlists.map(wl => ({
        watchlistId: wl._id,
        name: wl.name,
      }));
    }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Movie details retrieved',
        data: movie
    });
  })

  /**
   * @desc Get similar movies
   * @route GET /api/movies/:movieId/similar
   * @access Public
   */
  getSimilarMovies = AsyncHandler(async (req, res) => {
    const { movieId } = req.params;
    const { page = 1, language = ENGLISH } = req.query;

    if (!movieId || isNaN(movieId)) {
      throw new AppError(400, 'Valid movie ID is required');
    }

    const similarMovies = await tmdbService.getSimilarMovies(parseInt(movieId), { 
      page: parseInt(page), 
      language 
    });

    // If user is authenticated, add favorite status
    if (req.user) {
      const user = await User.findById(req.user._id).select('favorites');
      similarMovies.results = similarMovies.results.map(movie => ({
        ...movie,
        isFavorite: user.favorites.some(fav => fav.movieId === movie.id),
      }));
    }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Similar movies retrieved',
        data: similarMovies
    });
  })

  /**
   * @desc Get recommended movies
   * @route GET /api/movies/:movieId/recommendations
   * @access Public
   */
  getRecommendations = AsyncHandler(async (req, res) => {
    const { movieId } = req.params;
    const { page = 1, language = ENGLISH } = req.query;

    if (!movieId || isNaN(movieId)) {
      throw new AppError(400, 'Valid movie ID is required');
    }

    const recommendations = await tmdbService.getRecommendations(parseInt(movieId), { 
      page: parseInt(page), 
      language 
    });

    // If user is authenticated, add favorite status
    if (req.user) {
      const user = await User.findById(req.user._id).select('favorites');
      recommendations.results = recommendations.results.map(movie => ({
        ...movie,
        isFavorite: user.favorites.some(fav => fav.movieId === movie.id),
      }));
    }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Recommendations retrieved',
        data: recommendations
    });
  })

  /**
   * @desc Get trending movies
   * @route GET /api/movies/trending
   * @access Public
   */
  getTrendingMovies = AsyncHandler(async (req, res) => {
    const { page = 1, language = ENGLISH, time_window = 'day' } = req.query;

    if (!['day', 'week'].includes(time_window)) {
      throw new AppError(400, 'Time window must be either "day" or "week"');
    }

    const trendingMovies = await tmdbService.getTrendingMovies({
      page: parseInt(page),
      language,
      time_window,
    });

    // If user is authenticated, add favorite status
    if (req.user) {
      const user = await User.findById(req.user._id).select('favorites');
      trendingMovies.results = trendingMovies.results.map(movie => ({
        ...movie,
        isFavorite: user.favorites.some(fav => fav.movieId === movie.id),
      }));
    }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Trending movies retrieved',
        data: trendingMovies
    });
  })

  /**
   * @desc Get popular movies
   * @route GET /api/movies/popular
   * @access Public
   */
  getPopularMovies = AsyncHandler(async (req, res) => {
    const { page = 1, language = ENGLISH } = req.query;

    const popularMovies = await tmdbService.getPopularMovies({ 
      page: parseInt(page), 
      language 
    });

    // If user is authenticated, add favorite status
    if (req.user) {
      const user = await User.findById(req.user._id).select('favorites');
      popularMovies.results = popularMovies.results.map(movie => ({
        ...movie,
        isFavorite: user.favorites.some(fav => fav.movieId === movie.id),
      }));
    }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Popular movies retrieved',
        data: popularMovies
    });
  })

  /**
   * @desc Get top rated movies
   * @route GET /api/movies/top-rated
   * @access Public
   */
  getTopRatedMovies = AsyncHandler(async (req, res) => {
    const { page = 1, language = ENGLISH } = req.query;

    const topRatedMovies = await tmdbService.getTopRatedMovies({ 
      page: parseInt(page), 
      language 
    });

    // If user is authenticated, add favorite status
    if (req.user) {
      const user = await User.findById(req.user._id).select('favorites');
      topRatedMovies.results = topRatedMovies.results.map(movie => ({
        ...movie,
        isFavorite: user.favorites.some(fav => fav.movieId === movie.id),
      }));
    }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Top rated movies retrieved',
        data: topRatedMovies
    });
  })

  /**
   * @desc Get upcoming movies
   * @route GET /api/movies/upcoming
   * @access Public
   */
  getUpcomingMovies = AsyncHandler(async (req, res) => {
    const { page = 1, language = ENGLISH, region } = req.query;

    const upcomingMovies = await tmdbService.getUpcomingMovies({ 
      page: parseInt(page), 
      language,
      region
    });

    // If user is authenticated, add favorite status
    if (req.user) {
      const user = await User.findById(req.user._id).select('favorites');
      upcomingMovies.results = upcomingMovies.results.map(movie => ({
        ...movie,
        isFavorite: user.favorites.some(fav => fav.movieId === movie.id),
      }));
    }

    this._sendResponse({
        res,
        statusCode: 200,
        message: 'Upcoming movies retrieved',
        data: upcomingMovies
    });
  })
};

export default new MovieController();