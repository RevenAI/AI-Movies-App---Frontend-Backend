import AsyncHandler from "express-async-handler";
import mongoose from 'mongoose';
import BaseController from '../base/base.controller.js';
import { sanitizeString } from '../../utils/helpers/format.helpers.js';
import getModels, { MODEL_NAMES } from '../../models/helpers/getModels.model.js';
import AppError from '../../utils/tools/appError.js';
import tmdbService from "../../services/tmdb.service.js";
import { handlerNullFields } from "../../utils/helpers/common.helper.js";

// Models
const { Watchlist } = getModels([MODEL_NAMES.WATCHLIST]);

class WatchlistController extends BaseController {
    constructor() {
        super(MODEL_NAMES.WATCHLIST);
    }

    /**
     * @desc Get user's watchlists
     * @route GET /api/users/me/watchlists
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    getWatchlists = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        
        const watchlists = await Watchlist.find({ userId })
            .sort({ createdAt: -1 })
            .lean();

        // Enrich with movie details for the first few movies in each watchlist
        const enrichedWatchlists = await Promise.all(
            watchlists.map(async (watchlist) => {
                //Get details for up to 4 movies in the watchlist
                const previewMovies = await Promise.all(
                    watchlist.movies.slice(0, 4).map(async (movie) => {
                        try {
                            const movieDetails = await tmdbService.getMovieDetails(movie.movieId);
                            return {
                                movieId: movie.movieId,
                                addedAt: movie.addedAt,
                                title: movieDetails.title,
                                poster_path: movieDetails.poster_path,
                                release_date: movieDetails.release_date,
                            };
                        } catch {
                            return {
                                movieId: movie.movieId,
                                addedAt: movie.addedAt,
                                title: 'Movie details unavailable',
                                poster_path: null,
                            };
                        }
                    })
                );

                return {
                    ...watchlist,
                    previewMovies,
                    movieCount: watchlist.movies.length,
                };
            })
        );

        this._sendResponse({
            res,
            statusCode: 200,
            data: {
                count: enrichedWatchlists.length,
                watchlists: enrichedWatchlists,
            },
            message: 'Watchlists retrieved successfully'
        });
    });

    /**
     * @desc Create new watchlist
     * @route POST /api/users/me/watchlists
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    createWatchlist = AsyncHandler(async (req, res) => {
        const userId = req.user._id;

        handlerNullFields(req)
        const { name, description, isPublic = false, tags = [], coverImage = '' } = req.body;

        const sanitizedName = sanitizeString(name);
        const sanitizedDescription = sanitizeString(description);

        if (!sanitizedName || sanitizedName.length < 3) {
            throw new AppError(400, 'Watchlist name must be at least 3 characters');
        }

        // Check if watchlist with this name already exists for user
        const existingWatchlist = await Watchlist.findOne({ 
            userId, 
            name: sanitizedName 
        });
        
        if (existingWatchlist) {
            throw new AppError(400, 'You already have a watchlist with this name');
        }

        const newWatchlist = await Watchlist.create({
            userId,
            name: sanitizedName,
            description: sanitizedDescription,
            isPublic,
            tags,
            coverImage,
        });

        this._sendResponse({
            res,
            statusCode: 201,
            data: newWatchlist,
            message: 'Watchlist created successfully'
        });
    });

    /**
     * @desc Get watchlist details
     * @route GET /api/users/me/watchlists/:watchlistId
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    getWatchlistDetails = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        const { watchlistId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(watchlistId)) {
            throw new AppError(400, 'Invalid watchlist ID');
        }

        const watchlist = await Watchlist.findOne({ _id: watchlistId, userId });
        if (!watchlist) {
            throw new AppError(404, 'Watchlist not found');
        }

        // Enrich all movies in the watchlist with details from TMDB
        const enrichedMovies = await Promise.all(
            watchlist.movies.map(async (movie) => {
                try {
                    const movieDetails = await tmdbService.getMovieDetails(movie.movieId);
                    return {
                        ...movie.toObject(),
                        details: {
                            title: movieDetails.title,
                            poster_path: movieDetails.poster_path,
                            release_date: movieDetails.release_date,
                            vote_average: movieDetails.vote_average,
                            runtime: movieDetails.runtime,
                        },
                    };
                } catch {
                    return {
                        ...movie.toObject(),
                        details: null,
                    };
                }
            })
        );

        const response = {
            ...watchlist.toObject(),
            movies: enrichedMovies,
        };

        this._sendResponse({
            res,
            statusCode: 200,
            data: response,
            message: 'Watchlist details retrieved'
        });
    });

    /**
     * @desc Update watchlist
     * @route PUT /api/users/me/watchlists/:watchlistId
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    updateWatchlist = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        const { watchlistId } = req.params;

        handlerNullFields(req)
        const { name, description, isPublic, tags, coverImage } = req.body;

        const sanitizedName = sanitizeString(name);
        const sanitizedDescription = sanitizeString(description);

        if (!mongoose.Types.ObjectId.isValid(watchlistId)) {
            throw new AppError(400, 'Invalid watchlist ID');
        }

        const updateFields = {};
        if (sanitizedName) {
            if (sanitizedName.length < 3) {
                throw new AppError(400, 'Watchlist name must be at least 3 characters');
            }
            updateFields.name = sanitizedName;
        }
        if (sanitizedDescription !== undefined) updateFields.description = sanitizedDescription;
        if (isPublic !== undefined) updateFields.isPublic = isPublic;
        if (tags !== undefined) updateFields.tags = tags;
        if (coverImage !== undefined) updateFields.coverImage = coverImage;

        const watchlist = await Watchlist.findOneAndUpdate(
            { _id: watchlistId, userId },
            updateFields,
            { new: true }
        );

        if (!watchlist) {
            throw new AppError(404, 'Watchlist not found');
        }

        this._sendResponse({
            res,
            statusCode: 200,
            data: watchlist,
            message: 'Watchlist updated successfully'
        });
    });

    /**
     * @desc Delete watchlist
     * @route DELETE /api/users/me/watchlists/:watchlistId
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    deleteWatchlist = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        const { watchlistId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(watchlistId)) {
            throw new AppError(400, 'Invalid watchlist ID');
        }

        const result = await Watchlist.deleteOne({ _id: watchlistId, userId });
        if (result.deletedCount === 0) {
            throw new AppError(404, 'Watchlist not found');
        }

        this._sendResponse({
            res,
            statusCode: 200,
            data: {},
            message: 'Watchlist deleted successfully'
        });
    });

    /**
     * @desc Add movie to watchlist
     * @route POST /api/users/me/watchlists/:watchlistId/movies
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    addMovieToWatchlist = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        const { watchlistId } = req.params;

        handlerNullFields(req)
        const { movieId } = req.body;

        const sanitizedMovieId = sanitizeString(movieId);

        if (!mongoose.Types.ObjectId.isValid(watchlistId)) {
            throw new AppError(400, 'Invalid watchlist ID');
        }

        if (!sanitizedMovieId || isNaN(sanitizedMovieId)) {
            throw new AppError(400, 'Valid movie ID is required');
        }

        // Validate movie exists on TMDB
        const movieExists = await tmdbService.validateMovieId(sanitizedMovieId);
        if (!movieExists) {
            throw new AppError(404, 'Movie not found on TMDB');
        }

        // Check if movie is already in the watchlist
        const existingMovie = await Watchlist.findOne({
            _id: watchlistId,
            userId,
            'movies.movieId': parseInt(sanitizedMovieId),
        });

        if (existingMovie) {
            throw new AppError(400, 'Movie is already in this watchlist');
        }

        const watchlist = await Watchlist.findOneAndUpdate(
            { _id: watchlistId, userId },
            {
                $push: {
                    movies: {
                        movieId: parseInt(sanitizedMovieId),
                        addedAt: new Date(),
                    },
                },
            },
            { new: true }
        );

        if (!watchlist) {
            throw new AppError(404, 'Watchlist not found');
        }

        // Get the newly added movie with details
        const newMovie = watchlist.movies.find(
            (movie) => movie.movieId === parseInt(sanitizedMovieId)
        );
        const movieDetails = await tmdbService.getMovieDetails(sanitizedMovieId);

        this._sendResponse({
            res,
            statusCode: 201,
            data: {
                ...newMovie.toObject(),
                details: {
                    title: movieDetails.title,
                    poster_path: movieDetails.poster_path,
                    release_date: movieDetails.release_date,
                },
            },
            message: 'Movie added to watchlist'
        });
    });

    /**
     * @desc Remove movie from watchlist
     * @route DELETE /api/users/me/watchlists/:watchlistId/movies/:movieId
     * @access Private
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @returns {void}
     */
    removeMovieFromWatchlist = AsyncHandler(async (req, res) => {
        const userId = req.user._id;
        const { watchlistId, movieId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(watchlistId)) {
            throw new AppError(400, 'Invalid watchlist ID');
        }

        if (!movieId || isNaN(movieId)) {
            throw new AppError(400, 'Valid movie ID is required');
        }

        const watchlist = await Watchlist.findOneAndUpdate(
            { _id: watchlistId, userId },
            {
                $pull: {
                    movies: { movieId: parseInt(movieId) },
                },
            },
            { new: true }
        );

        if (!watchlist) {
            throw new AppError(404, 'Watchlist not found');
        }

        this._sendResponse({
            res,
            statusCode: 200,
            data: {},
            message: 'Movie removed from watchlist'
        });
    });
}

export default new WatchlistController();