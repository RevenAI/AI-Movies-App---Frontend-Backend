import mongoose from "mongoose";
import { MODEL_NAMES } from "../../models/helpers/getModels.model.js";
import BaseController from "../base/base.controller.js";
import AsyncHandler from "express-async-handler";
import AppError from "../../utils/tools/appError.js";
import { handlerNullFields } from "../../utils/helpers/common.helper.js";
import { sanitizeString } from "../../utils/helpers/format.helpers.js";
import { MASTER_ADMIN, USER_ROLES, USER_STATUS } from "../../lib/constants.js";

const USER = MODEL_NAMES.USER;
const MOVIE = MODEL_NAMES.CACHED_MOVIE;

class AdminController extends BaseController {
    constructor() {
        super(USER);
    }

    /**
     * Get all users (Admin only)
     * @route GET /api/admins/users
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Object} JSON response with list of users
     * @throws {AppError.Unauthorized} If user is not admin
     * @description
     * Returns a paginated list of all users in the system. Only accessible by admin users.
     * 
     * @access Admin only
     * 
     * @example
     * // Success Response:
     * {
     *   "users": [...],
     *   "total": 42,
     *   "pages": 3,
     *   "currentPage": 1
     * }
     */
    getAllUsers = AsyncHandler(async (req, res, next) => {
        this._setContext(req, res, next);
    
        try {
            const { User } = this._getModels([USER]);
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const options = {
                page,
                limit,
                select: '-password -refreshToken',
                lean: true,
                sort: { createdAt: -1 } //sort by newest first
            };
    
            //Additional query filters
            const query = {};
            if (req.query.search) query.username = new RegExp(req.query.search, 'i');
            if (req.query.role) query.role = req.query.role;
    
            const result = await User.paginate(query, options);
    
            this._sendResponse({
                res,
                statusCode: 200,
                data: {
                    users: result.docs,
                    total: result.totalDocs,
                    limit: result.limit,
                    page: result.page,
                    pages: result.totalPages,
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage,
                    nextPage: result.nextPage,
                    prevPage: result.prevPage
                },
                message: 'Users retrieved successfully'
            });
    
        } catch (error) {
            await this._catchBlockErrors(error);
        }
    });

    /**
     * Get user by ID (Admin only)
     * @route GET /api/admins/users/:userId
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Object} JSON response with user details
     * @throws {AppError.Unauthorized} If user is not admin
     * @throws {AppError.NotFound} If user not found
     * @description
     * Returns detailed information about a specific user. Only accessible by admin users.
     * 
     * @access Admin only
     * 
     * @example
     * // Success Response:
     * {
     *   "user": {
     *     "profile": {...},
     *     "username": "johndoe",
     *     "email": "john@example.com",
     *     "role": "USER",
     *     "status": "ONLINE",
     *     "createdAt": "2023-01-01T00:00:00.000Z"
     *   }
     * }
     */
    getUserById = AsyncHandler(async (req, res, next) => {
        this._setContext(req, res, next);

        try {
            const { User } = this._getModels([USER]);
            const userId = req.params.userId;

            if (!mongoose.Types.ObjectId.isValid(userId)) {
                throw new AppError(400, 'Invalid user ID format');
            }

            const user = await User.findById(userId)
                .select('-password -refreshToken -passwordResetToken')
                .lean();

            if (!user) {
                throw new AppError(404, 'User not found');
            }

            this._sendResponse({
                res,
                statusCode: 200,
                data: { user },
                message: 'User retrieved successfully'
            });

        } catch (error) {
            await this._catchBlockErrors(error);
        }
    });

    /**
     * Update user by ID (Admin only)
     * @route PUT /api/admins/users/:userId
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Object} JSON response with updated user data
     * @throws {AppError.Unauthorized} If user is not admin
     * @throws {AppError.BadRequest} If validation fails
     * @throws {AppError.NotFound} If user not found
     * @description
     * Allows admin to update any user's information including role and status.
     * 
     * @access Admin only
     * 
     * @example
     * // Request body:
     * {
     *   "role": "ADMIN",
     *   "status": "BANNED",
     *   "profile": {
     *     "name": "Updated Name"
     *   }
     * }
     */
    updateUserById = AsyncHandler(async (req, res, next) => {
        this._setContext(req, res, next);

        handlerNullFields(req);

        const { role, status, ...updateData } = req.body;
        const userId = req.params.userId;
        const session = await mongoose.startSession();

        try {
            await session.startTransaction();
            const { User } = this._getModels([USER]);

            if (!mongoose.Types.ObjectId.isValid(userId)) {
                throw new AppError(400, 'Invalid user ID format');
            }

            // Prepare updates
            const updates = {};
            if (role) {
                if (!Object.values(USER_ROLES).includes(role)) {
                    throw new AppError(400, 'Invalid user role');
                }
                updates.role = role;
            }

            if (status) {
                if (!Object.values(USER_STATUS).includes(status)) {
                    throw new AppError(400, 'Invalid user status');
                }
                updates.status = status;
            }

            if (updateData.profile) {
                updates.profile = {};
                if (updateData.profile.name) {
                    updates.profile.name = sanitizeString(updateData.profile.name);
                }
                if (updateData.profile.avatar) {
                    updates.profile.avatar = sanitizeString(updateData.profile.avatar);
                }
                if (updateData.profile.bio) {
                    updates.profile.bio = sanitizeString(updateData.profile.bio);
                }
            }

            // Execute update
            const updatedUser = await User.findByIdAndUpdate(
                userId,
                {
                    $set: updates,
                    $currentDate: { updatedAt: true },
                    updatedBy: req.user._id
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            ).select('-password -refreshToken');

            if (!updatedUser) {
                throw new AppError(404, 'User not found');
            }

            await session.commitTransaction();
            
            this._sendResponse({
                res,
                statusCode: 200,
                data: updatedUser,
                message: 'User updated successfully'
            });

        } catch (error) {
            await this._catchBlockErrors(error, session);
        } finally {
            if (session.inTransaction()) {
                await session.endSession();
            }
        }
    });

    /**
     * Delete user by ID (Admin only)
     * @route DELETE /api/admins/users/:userId
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Object} JSON response confirming deletion
     * @throws {AppError.Unauthorized} If user is not admin
     * @throws {AppError.NotFound} If user not found
     * @description
     * Permanently deletes a user account. Only accessible by admin users.
     * 
     * @access Admin only
     * 
     * @example
     * // Success Response:
     * {
     *   "message": "User deleted successfully"
     * }
     */
    deleteUserById = AsyncHandler(async (req, res, next) => {
        this._setContext(req, res, next);

        const userId = req.params.userId;
        const session = await mongoose.startSession();

        try {
            await session.startTransaction();
            const { User } = this._getModels([USER]);

            if (!mongoose.Types.ObjectId.isValid(userId)) {
                throw new AppError(400, 'Invalid user ID format');
            }

            // Prevent admin from deleting themselves
            if (userId === req.user._id.toString()) {
                throw new AppError(403, 'Admins cannot delete their own account');
            }

            const deletedUser = await User.findByIdAndDelete(userId, { session });

            if (!deletedUser) {
                throw new AppError(404, 'User not found');
            }

            if (deletedUser.role === MASTER_ADMIN) {
                throw new AppError(403, 'Access denied: Master admin cannot be deleted.');
            }

            await session.commitTransaction();
            
            this._sendResponse({
                res,
                statusCode: 200,
                message: 'User deleted successfully'
            });

        } catch (error) {
            await this._catchBlockErrors(error, session);
        } finally {
            if (session.inTransaction()) {
                await session.endSession();
            }
        }
    });

    /**
     * Cache popular movies (Admin only)
     * @route POST /api/admins/movies/cache
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Object} JSON response with caching results
     * @throws {AppError.Unauthorized} If user is not admin
     * @description
     * Fetches and caches popular movies from TMDB API. Only accessible by admin users.
     * 
     * @access Admin only
     * 
     * @example
     * // Success Response:
     * {
     *   "message": "Movies cached successfully",
     *   "count": 20
     * }
     */
    cachePopularMovies = AsyncHandler(async (req, res, next) => {
        this._setContext(req, res, next);

        try {
            const { CachedMovie } = this._getModels([MOVIE]);
            const tmdbService = req.app.get('tmdbService');
            
            // Fetch popular movies from TMDB
            const popularMovies = await tmdbService.getPopularMovies();
            
            // Cache movies in database
            const cachedMovie = await CachedMovie.bulkWrite(
                popularMovies.map(movie => ({
                    updateOne: {
                        filter: { tmdbId: movie.id },
                        update: { $set: movie },
                        upsert: true
                    }
                }))
            );

            this._sendResponse({
                res,
                statusCode: 200,
                data: {
                    count: cachedMovie.upsertedCount + cachedMovie.modifiedCount
                },
                message: 'Movies cached successfully'
            });

        } catch (error) {
            await this._catchBlockErrors(error);
        }
    });

    /**
     * Refresh movie data from TMDB (Admin only)
     * @route POST /api/admins/movies/refresh/:movieId
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Object} JSON response with refreshed movie data
     * @throws {AppError.Unauthorized} If user is not admin
     * @throws {AppError.NotFound} If movie not found
     * @description
     * Refreshes movie data from TMDB API for a specific movie. Only accessible by admin users.
     * 
     * @access Admin only
     * 
     * @example
     * // Success Response:
     * {
     *   "movie": {...},
     *   "message": "Movie data refreshed successfully"
     * }
     */
    refreshMovieData = AsyncHandler(async (req, res, next) => {
        this._setContext(req, res, next);

        const movieId = req.params.movieId;
        const session = await mongoose.startSession();

        try {
            await session.startTransaction();
            const { CachedMovie } = this._getModels([MOVIE]);
            const tmdbService = req.app.get('tmdbService');

            // Get existing movie
            const existingMovie = await CachedMovie.findById(movieId).session(session);
            if (!existingMovie) {
                throw new AppError(404, 'Movie not found');
            }

            // Fetch fresh data from TMDB
            const freshData = await tmdbService.getMovieDetails(existingMovie.tmdbId);
            
            // Update movie
            const updatedMovie = await CachedMovie.findByIdAndUpdate(
                movieId,
                {
                    $set: freshData,
                    $currentDate: { updatedAt: true },
                    updatedBy: req.user._id
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            await session.commitTransaction();
            
            this._sendResponse({
                res,
                statusCode: 200,
                data: { movie: updatedMovie },
                message: 'Movie data refreshed successfully'
            });

        } catch (error) {
            await this._catchBlockErrors(error, session);
        } finally {
            if (session.inTransaction()) {
                await session.endSession();
            }
        }
    });

    /**
     * Get application statistics (Admin only)
     * @route GET /api/admin/stats
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     * @returns {Object} JSON response with application statistics
     * @throws {AppError.Unauthorized} If user is not admin
     * @description
     * Returns various statistics about the application. Only accessible by admin users.
     * 
     * @access Admin only
     * 
     * @example
     * // Success Response:
     * {
     *   "stats": {
     *     "users": {
     *       "total": 150,
     *       "active": 120,
     *       "admins": 3
     *     },
     *     "movies": {
     *       "total": 500,
     *       "popular": 50
     *     },
     *     "system": {
     *       "uptime": "3 days",
     *       "memoryUsage": "65%"
     *     }
     *   }
     * }
     */
    getApplicationStats = AsyncHandler(async (req, res, next) => {
        this._setContext(req, res, next);

        try {
            const { User, CachedMovies } = this._getModels([USER, MOVIE]);

            const [userStats, movieStats] = await Promise.all([
                // User statistics
                Promise.all([
                    User.countDocuments(),
                    User.countDocuments({ status: USER_STATUS.ONLINE }),
                    User.countDocuments({ role: USER_ROLES.ADMIN })
                ]),
                // Movie statistics
                Promise.all([
                    CachedMovies?.countDocuments(),
                    CachedMovies?.countDocuments({ popularity: { $gt: 7 } })
                ])
            ]);

            // System statistics
            const systemStats = {
                uptime: process.uptime(),
                memoryUsage: process.memoryUsage().rss
            };

            this._sendResponse({
                res,
                statusCode: 200,
                data: {
                    stats: {
                        users: {
                            total: userStats[0],
                            active: userStats[1],
                            admins: userStats[2]
                        },
                        movies: {
                            total: movieStats[0],
                            popular: movieStats[1]
                        },
                        system: systemStats
                    }
                },
                message: 'Statistics retrieved successfully'
            });

        } catch (error) {
            await this._catchBlockErrors(error);
        }
    });

}

export default new AdminController();