import express from "express";
import watchlistController from "../controllers/movies/watchlist.controller.js";
import isAuthenticated from '../middleware/auth/isAuthenticated.js';

const watchlistRouter = express.Router();
watchlistRouter.use(isAuthenticated);

watchlistRouter.route('/me/watchlists')
  .get(watchlistController.getWatchlists)
  .post(watchlistController.createWatchlist);

watchlistRouter.route('/me/watchlists/:watchlistId')
  .get(watchlistController.getWatchlistDetails)
  .put(watchlistController.updateWatchlist)
  .delete(watchlistController.deleteWatchlist);

watchlistRouter.route('/me/watchlists/:watchlistId/movies')
  .post(watchlistController.addMovieToWatchlist);

watchlistRouter.route('/me/watchlists/:watchlistId/movies/:movieId')
  .delete(watchlistController.removeMovieFromWatchlist);

export default watchlistRouter;