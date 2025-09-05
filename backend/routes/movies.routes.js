import express from 'express';
import movieController from '../controllers/movies/movie.controller.js';
import { applyOptionalAuthentication } from '../middleware/auth/applyOptionalAuthentication.js';

const moviesRouter = express.Router();

moviesRouter.use(applyOptionalAuthentication);

// Public routes with optional authentication
moviesRouter.get('/', movieController.discoverMovies);
moviesRouter.get('/search', movieController.searchMovies);
moviesRouter.get('/trending', movieController.getTrendingMovies);
moviesRouter.get('/popular', movieController.getPopularMovies);
moviesRouter.get('/top-rated', movieController.getTopRatedMovies);
moviesRouter.get('/upcoming', movieController.getUpcomingMovies);

// Movie-specific routes
moviesRouter.get('/:movieId', movieController.getMovieDetails);
moviesRouter.get('/:movieId/similar', movieController.getSimilarMovies);
moviesRouter.get('/:movieId/recommendations', movieController.getRecommendations);

export default moviesRouter;