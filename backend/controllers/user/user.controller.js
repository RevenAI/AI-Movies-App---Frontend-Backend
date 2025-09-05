import mongoose from "mongoose";
import { MODEL_NAMES } from "../../models/helpers/getModels.model.js";
import BaseController from "../base/base.controller.js";
import AsyncHandler from "express-async-handler";
import AppError from "../../utils/tools/appError.js";
import { checkDuplicateEntities, checkRequiredFields, handlerNullFields, isValidUsername } from "../../utils/helpers/common.helper.js";
import { formatString, hashPassword, isPasswordMatch, sanitizeString } from "../../utils/helpers/format.helpers.js";
import { validateEmail, validatePassword } from "../../utils/helpers/validation.helpers.js";
import { USER_ROLES, USER_STATUS } from "../../lib/constants.js";
import config, { defaultAvatar } from "../../config/settingsConfig.js";

const USER = MODEL_NAMES.USER;

class UserController extends BaseController {
    constructor() {
        super(USER);
    }

/**
 * Registers a new user.
 * @route POST /api/users/register
 * @param {Object} req - Express request object containing user details.
 * @param {Object} res - Express response object to send the result.
 * @param {Function} next - Express next middleware function for error handling.
 * @returns {Object} JSON response with the newly created user data.
 * @throws {AppError.BadRequest} If required fields are missing or invalid.
 * @throws {AppError.Conflict} If a user with the same username/email already exists.
 * @throws {AppError.InternalServerError} If an error occurs during user creation.
 * @description
 * This endpoint allows users to register by providing a name, username, email, and password.
 * It checks if the username/email already exists and returns an error if they do.
 * If registration is successful, it returns the newly created user data.
 * 
 * @access (Public)
 * 
 * @example
 * // Request body:
 * {
 *   "name": "John Doe",
 *   "username": "johndoe",
 *   "email": "john@example.com",
 *   "password": "securePassword123"
 * }
 */
registerUser = AsyncHandler(async (req, res, next) => {
    this._setContext(req, res, next);

    handlerNullFields(req);

    const UserRequiredFields = {
        name: 'Name',
        username: 'Username',
        email: 'Email',
        password: 'Password'
    }

    const { name, username, email, password, adminKey } = req.body;

    // Input sanitization
    const sanitizedName = sanitizeString(name);
    const sanitizedUsername = username.trim();
    const sanitizedEmail = formatString(email.trim(), 3);
    const sanitizedAdminKey = adminKey ? sanitizeString(adminKey) : undefined;

    // Validate email format
    const emailValidation = validateEmail(sanitizedEmail);
    if (!emailValidation.isValid) {
        throw new AppError(400, emailValidation.message);
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
        throw new AppError(400, `Password requirements: ${passwordValidation.message}`);
    }

    checkRequiredFields({
        name: sanitizedName, 
        username: sanitizedUsername, 
        email: sanitizedEmail,
        password
    }, 'Registration', UserRequiredFields);

    if (!isValidUsername(sanitizedUsername)) {
        throw new AppError(400, 
            `Invalid username format: ${sanitizedUsername}. It must be alphanumeric and can include underscores.`
        );
    }

    const session = await mongoose.startSession();
    
    try {
        await session.startTransaction();
        const { User } = this._getModels([USER]);
        
        if (!User) {
            throw new AppError(404, `User model not found`);
        }

        // Check for duplicates
        await checkDuplicateEntities(
            User,
            { username: sanitizedUsername, email: sanitizedEmail },
            { allowBypass: true,  fieldAliases: {
                username: 'Username',
                email: 'Email Address'
            }}
        );

        const isAdmin = sanitizedAdminKey && 
        sanitizedAdminKey === config.system.adminKey;

        if (sanitizedAdminKey && sanitizedAdminKey !== config.system.adminKey) {
            throw new AppError(422, 'Invalid admin key provided. You may omit the field to register as a user.')
        }

        const registerer = req.user?._id || null;
        const registerRole = isAdmin ? USER_ROLES.ADMIN : USER_ROLES.USER;
        const hashedPassword = await hashPassword(password);

        const [newUser] = await User.create([{
            profile: {
                name: sanitizedName,
                avatar: defaultAvatar
            },
            username: sanitizedUsername,
            email: sanitizedEmail,
            password: hashedPassword,
            createdBy: registerer,
            role: registerRole,
            status: USER_STATUS.OFFLINE
        }], { session });

        await session.commitTransaction();
        
        this._sendResponse({
            res,
            statusCode: 201,
            data: {
                user: {
                    id: newUser._id,
                    username: newUser.username,
                    email: newUser.email,
                    role: newUser.role,
                    avatar: newUser.profile.avatar
                }
            },
            message: `${ isAdmin ? 'Admin' : 'User' } registered successfully.`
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
 * Gets the current authenticated user's profile
 * @route GET /api/users/me
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Object} JSON response with the user's profile data
 * @throws {AppError.Unauthorized} If no user is authenticated
 * @description
 * This endpoint returns the profile of the currently authenticated user.
 * The user must be logged in to access this endpoint.
 * 
 * @access Authenticated user only
 * 
 * @example
 * // Success Response:
 * {
 *   "user": {
 *     "profile": {
 *       "name": "John Doe",
 *       "avatar": "avatar.jpg"
 *     },
 *     "username": "johndoe",
 *     "email": "john@example.com",
 *     "role": "USER",
 *     "status": "ONLINE"
 *   }
 * }
 */
getCurrentUserProfile = AsyncHandler(async (req, res, next) => {
    this._setContext(req, res, next);
    
   // Check if user is authenticated
   if (!this._isAuthenticated()) {
    throw new AppError(401, 'Access denied: Authentication required.');
    }
    
    try {
        const { User } = this._getModels([USER]);
        
        if (!User) {
            throw new AppError(500, 'User service unavailable');
        }

        const currentUser = await User.findById(req.user._id)
            .select('-password -refreshToken -passwordResetToken -passwordResetExpires')
            .lean();

        if (!currentUser) {
            throw new AppError(404, 'Your account not found - please contact support');
        }
        
        const userData = {
            profile: currentUser.profile,
            username: currentUser.username,
            email: currentUser.email,
            role: currentUser.role,
            status: currentUser.status
        };
        
        this._sendResponse({
            res,
            statusCode: 200,
            data: { user: userData },
            message: 'Profile retrieved successfully'
        });

    } catch (error) {
        await this._catchBlockErrors(error);
    }
});

/**
 * Updates the authenticated user's profile
 * @route PUT /api/users/me
 * @param {Object} req - Express request object containing update fields
 * @param {Object} res - Express response object to send the result
 * @param {Function} next - Express next middleware function for error handling
 * @returns {Object} JSON response with the updated user data
 * @throws {AppError.Unauthorized} If no user is authenticated
 * @throws {AppError.BadRequest} If validation fails for any field
 * @throws {AppError.Conflict} If new username/email already exists
 * @throws {AppError.NotFound} If user doesn't exist
 * @description
 * Allows authenticated users to update their profile information.
 * Validates all fields and checks for conflicts before updating.
 * 
 * @access Private
 * 
 * @example
 * // Request body:
 * {
 *   "name": "Updated Name",
 *   "username": "new_username123",
 *   "email": "new@example.com",
 *   "avatar": "new-avatar.jpg",
 *   "bio": "Updated bio text"
 * }
 */
updateUserProfile = AsyncHandler(async (req, res, next) => {
    this._setContext(req, res, next);
    
    if (!this._isAuthenticated()) {
        throw new AppError(401, 'Access denied: Authentication required');
    }

    handlerNullFields(req);

    const { name, username, email, bio } = req.body;
    const updates = {};
    const session = await mongoose.startSession();
    
    try {
        await session.startTransaction();
        const { User } = this._getModels([USER]);
        
        if (!User) {
            throw new AppError(404, 'User model not found');
        }

        // Prepare profile updates
        if (name) updates['profile.name'] = sanitizeString(name);
        if (bio) updates['profile.bio'] = sanitizeString(bio);

        // Validate and prepare username update
        if (username) {
            const sanitizedUsername = username.trim();
            if (!isValidUsername(sanitizedUsername)) {
                throw new AppError(
                    400,
                    'Username must start with a letter, be 3-30 characters long, ' +
                    'and only contain letters, numbers, @, _, or -'
                );
            }
            updates.username = sanitizedUsername;
        }

        // Validate and prepare email update
        if (email) {
            const sanitizedEmail = formatString(email.trim(), 3);
            const emailValidation = validateEmail(sanitizedEmail);
            if (!emailValidation.isValid) {
                throw new AppError(400, emailValidation.message);
            }
            updates.email = sanitizedEmail;
        }

        // Check for conflicts excluding current user
        if (updates.username || updates.email) {
            await checkDuplicateEntities(
                User,
                {
                    ...(updates.username && { username: updates.username }),
                    ...(updates.email && { email: updates.email }),
                    _id: { $ne: req.user._id }
                },
                {
                    session,
                    allowBypass: true,
                    fieldAliases: {
                        username: 'Username',
                        email: 'Email Address'
                    }
                }
            );
        }

        // Execute update with tracking
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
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
        ).select('-password -refreshToken -passwordResetToken');

        if (!updatedUser) {
            throw new AppError(404, 'User not found');
        }

        await session.commitTransaction();
        
        this._sendResponse({
            res,
            statusCode: 200,
            data: {
                user: updatedUser
            },
            message: 'User data updated successfully'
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
 * @description update user profile image
 * @route PUT '/users/me/update-profile-image'
 */
updateProfileImage = AsyncHandler(async (req, res, next) => {
    this._setContext(req, res, next);
    
    if (!this._isAuthenticated()) {
        throw new AppError(401, 'Access denied: Authentication required');
    }

    const session = await mongoose.startSession();
    
    try {
        await session.startTransaction();
        const { User } = this._getModels([USER]);
        
        if (!User) {
            throw new AppError(404, 'User model not found');
        }

        const updates = {};
        const userId = req.user._id.toString();

        // Handle image removal if requested
        if (req.body.removeImage === 'true') {
            await imageHandler.deleteUserImage(userId);
            updates['profile.avatar'] = null;
        }

        // Handle new image upload if present
        if (req.file) {
            const { imageUrl } = await imageHandler.handleProfileImage(
                userId, 
                req.file
            );
            updates['profile.avatar'] = imageUrl;
        }

        // If no image operation was performed
        if (Object.keys(updates).length === 0) {
            throw new AppError(400, 'No image operation specified');
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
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
        ).select('-password -refreshToken -passwordResetToken');

        if (!updatedUser) {
            throw new AppError(404, 'User not found');
        }

        await session.commitTransaction();
        
        this._sendResponse({
            res,
            statusCode: 200,
            data: {
                user: updatedUser
            },
            message: 'Profile image updated successfully'
        });

    } catch (error) {
        // Clean up uploaded file if transaction fails
        if (req.file) {
            try {
                await imageHandler.deleteUserImage(req.user._id.toString());
            } catch (cleanupError) {
                console.error('Failed to cleanup uploaded image:', cleanupError);
            }
        }
        await this._catchBlockErrors(error, session);
    } finally {
        if (session.inTransaction()) {
            await session.endSession();
        }
    }
});

/**
 * Changes the authenticated user's password
 * @route PUT /api/users/me/password
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Object} JSON response confirming password change
 * @throws {AppError.Unauthorized} If no user is authenticated
 * @throws {AppError.BadRequest} If validation fails
 * @throws {AppError.Forbidden} If current password is incorrect
 * @description
 * Allows authenticated users to change their password after verifying current password.
 * Validates both current and new passwords before updating.
 * 
 * @access Private
 * 
 * @example
 * // Request body:
 * {
 *   "currentPassword": "oldPassword123!",
 *   "newPassword": "newSecurePassword456!"
 * }
 */
changePassword = AsyncHandler(async (req, res, next) => {
    this._setContext(req, res, next);
    
    if (!this._isAuthenticated()) {
        throw new AppError(401, 'Access denied: Authentication required');
    }

    handlerNullFields(req);

    const { currentPassword, newPassword } = req.body;
    const session = await mongoose.startSession();
    
    try {
        await session.startTransaction();
        const { User } = this._getModels([USER]);
        
        if (!User) {
            throw new AppError(404, 'User model not found');
        }

        // Validate required fields
        checkRequiredFields({ currentPassword, newPassword }, 'Password change', {
            currentPassword: 'Current password', 
            newPassword: 'New password'
        });

        // Get user with password field included
        const user = await User.findById(req.user._id)
            .select('+password')
            .session(session);

        if (!user) {
            throw new AppError(404, 'User not found');
        }

        // Verify current password
        const validPassword = await isPasswordMatch(currentPassword, user.password);
        if (!validPassword) {
            throw new AppError(403, 'Access denied: Provided password is incorrect');
        }

        // Validate new password
        const passwordValidation = validatePassword(newPassword);
        if (!passwordValidation.isValid) {
            throw new AppError(400, `New password requirements: ${passwordValidation.message}`);
        }

        // Update password
        user.password = await hashPassword(newPassword);
        user.updatedBy = req.user._id;
        await user.save({ session });

        await session.commitTransaction();
        
        this._sendResponse({
            res,
            statusCode: 200,
            data: {
                user,
            },
            message: 'Password successfully changed'
        });

    } catch (error) {
        await this._catchBlockErrors(error, session);
    } finally {
        if (session.inTransaction()) {
            await session.endSession();
        }
    }
});

}

export default new UserController();


//OLD VERSION
/* 
updateUserProfile = AsyncHandler(async (req, res, next) => {
    this._setContext(req, res, next);
    
    if (!this._isAuthenticated()) {
        throw new AppError(401, 'Access denied: Authentication required');
    }

    handlerNullFields(req);

    const { name, username, email, avatar, bio } = req.body;
    const updates = {};
    const session = await mongoose.startSession();
    
    try {
        await session.startTransaction();
        const { User } = this._getModels([USER]);
        
        if (!User) {
            throw new AppError(404, 'User model not found');
        }

        // Prepare profile updates
        if (name) updates['profile.name'] = sanitizeString(name);
        if (avatar) updates['profile.avatar'] = sanitizeString(avatar);
        if (bio) updates['profile.bio'] = sanitizeString(bio);

        // Validate and prepare username update
        if (username) {
            const sanitizedUsername = username.trim();
            if (!isValidUsername(sanitizedUsername)) {
                throw new AppError(
                     400,
                    'Username must start with a letter, be 3-30 characters long, ' +
                    'and only contain letters, numbers, @, _, or -'
                );
            }
            updates.username = sanitizedUsername;
        }

        // Validate and prepare email update
        if (email) {
            const sanitizedEmail = formatString(email.trim(), 3);
            const emailValidation = validateEmail(sanitizedEmail);
            if (!emailValidation.isValid) {
                throw new AppError(400, emailValidation.message);
            }
            updates.email = sanitizedEmail;
        }

        // Check for conflicts excluding current user
        if (updates.username || updates.email) {
            await checkDuplicateEntities(
                User,
                {
                    ...(updates.username && { username: updates.username }),
                    ...(updates.email && { email: updates.email }),
                    _id: { $ne: req.user._id }
                },
                {
                    session,
                    allowBypass: true,
                    fieldAliases: {
                        username: 'Username',
                        email: 'Email Address'
                    }
                }
            );
        }

        // Execute update with tracking
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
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
        ).select('-password -refreshToken -passwordResetToken');

        if (!updatedUser) {
            throw new AppError(404, 'User not found');
        }

        await session.commitTransaction();
        
        this._sendResponse({
            res,
            statusCode: 200,
            data: {
                user: updatedUser
            },
            message: 'User data updated successfully'
        });

    } catch (error) {
        await this._catchBlockErrors(error, session);
    } finally {
        if (session.inTransaction()) {
            await session.endSession();
        }
    }
});
*/