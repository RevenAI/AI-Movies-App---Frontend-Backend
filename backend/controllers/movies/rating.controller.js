import AsyncHandler from "express-async-handler";
import BaseController from '../base/base.controller.js';
import getModels, { MODEL_NAMES } from '../../models/helpers/getModels.model.js';
import AppError from '../../utils/tools/appError.js';
import tmdbService from "../../services/tmdb.service.js";
import { handlerNullFields } from "../../utils/helpers/common.helper.js";

// Models
const { Rating } = getModels([MODEL_NAMES.RATING]);

class RatingController extends BaseController {
    constructor() {
        super(MODEL_NAMES.RATING);
    }

    /**
     * @desc Get user's movie ratings
     * @route GET /api/users/me/ratings
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    getUserRatings = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        const { page = 1, limit = 20 } = req.query;

        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort: { createdAt: -1 },
        };

        const ratings = await Rating.paginate({ userId }, options);

        // Enrich ratings with movie details
        const enrichedResults = await Promise.all(
            ratings.docs.map(async (rating) => {
                try {
                    const movieDetails = await tmdbService.getMovieDetails(rating.movieId);
                    return {
                        ...rating.toObject(),
                        movieDetails: {
                            title: movieDetails.title,
                            poster_path: movieDetails.poster_path,
                            release_date: movieDetails.release_date,
                        },
                    };
                } catch {
                    return {
                        ...rating.toObject(),
                        movieDetails: null,
                    };
                }
            })
        );

        this._sendResponse({
            res,
            statusCode: 200,
            data: {
                ...ratings,
                docs: enrichedResults,
            },
            message: 'Ratings retrieved successfully'
        });
    });

    /**
     * @desc Rate a movie
     * @route POST /api/users/me/ratings
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    createRating = AsyncHandler(async (req, res) => {
        const userId = req.user._id;

        handlerNullFields(req);
        const { movieId, rating, review, containsSpoilers = false } = req.body;

        if (!movieId || isNaN(movieId)) {
            throw new AppError(400, 'Valid movie ID is required');
        }

        if (!rating || isNaN(rating) || rating < 1 || rating > 10) {
            throw new AppError(400, 'Rating must be between 1 and 10');
        }

        // Validate movie exists on TMDB
        const movieExists = await tmdbService.validateMovieId(movieId);
        if (!movieExists) {
            throw new AppError(404, 'Movie not found on TMDB');
        }

        // Check if user already rated this movie
        const existingRating = await Rating.findOne({ userId, movieId });
        if (existingRating) {
            throw new AppError(400, 'You have already rated this movie');
        }

        const newRating = await Rating.create({
            userId,
            movieId: parseInt(movieId),
            rating: parseInt(rating),
            review,
            containsSpoilers,
        });

        // Get movie details for response
        const movieDetails = await tmdbService.getMovieDetails(movieId);

        this._sendResponse({
            res,
            statusCode: 201,
            data: {
                ...newRating.toObject(),
                movieDetails: {
                    title: movieDetails.title,
                    poster_path: movieDetails.poster_path,
                    release_date: movieDetails.release_date,
                },
            },
            message: 'Rating created successfully'
        });
    });

    /**
     * @desc Update movie rating
     * @route PUT /api/users/me/ratings/:movieId
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    updateRating = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        const { movieId } = req.params;

        handlerNullFields(req);
        const { rating, review, containsSpoilers } = req.body;

        if (!movieId || isNaN(movieId)) {
            throw new AppError(400, 'Valid movie ID is required');
        }

        if (rating && (isNaN(rating) || rating < 1 || rating > 10)) {
            throw new AppError(400, 'Rating must be between 1 and 10');
        }

        const updateFields = {};
        if (rating !== undefined) updateFields.rating = parseInt(rating);
        if (review !== undefined) updateFields.review = review;
        if (containsSpoilers !== undefined) updateFields.containsSpoilers = containsSpoilers;

        const updatedRating = await Rating.findOneAndUpdate(
            { userId, movieId: parseInt(movieId) },
            updateFields,
            { new: true }
        );

        if (!updatedRating) {
            throw new AppError(404, 'Rating not found');
        }

        // Get movie details for response
        const movieDetails = await tmdbService.getMovieDetails(movieId);

        this._sendResponse({
            res,
            statusCode: 200,
            data: {
                ...updatedRating.toObject(),
                movieDetails: {
                    title: movieDetails.title,
                    poster_path: movieDetails.poster_path,
                    release_date: movieDetails.release_date,
                },
            },
            message: 'Rating updated successfully'
        });
    });

    /**
     * @desc Remove movie rating
     * @route DELETE /api/users/me/ratings/:movieId
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    deleteRating = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        const { movieId } = req.params;

        if (!movieId || isNaN(movieId)) {
            throw new AppError(400, 'Valid movie ID is required');
        }

        const result = await Rating.deleteOne({ userId, movieId: parseInt(movieId) });
        if (result.deletedCount === 0) {
            throw new AppError(404, 'Rating not found');
        }

        this._sendResponse({
            res,
            statusCode: 200,
            data: {},
            message: 'Rating deleted successfully'
        });
    });
}

export default new RatingController();