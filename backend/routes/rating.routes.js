import express from "express";
import ratingController from "../controllers/movies/rating.controller.js";
import isAuthenticated from '../middleware/auth/isAuthenticated.js';

const ratingRouter = express.Router();
ratingRouter.use(isAuthenticated);

ratingRouter.route('/me/ratings')
  .get(ratingController.getUserRatings)
  .post(ratingController.createRating);

ratingRouter.route('/me/ratings/:movieId')
  .put(ratingController.updateRating)
  .delete(ratingController.deleteRating);

export default ratingRouter;