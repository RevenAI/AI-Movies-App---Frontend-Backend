import { formatString } from "./format.helpers.js";
import getModels, { MODEL_NAMES } from "../../models/helpers/getModels.model.js";
import AppError from "../tools/appError.js";
import { USER_STATUS } from "../../lib/constants.js";
import mongoose from "mongoose";

const USER = MODEL_NAMES.USER;

/**
 * Finds and validates an authentication user
 * @param {Object} req - Express request object
 * @param {string} identifier - Email or username
 * @returns {Promise<Object>} User document with auth fields
 * @throws {AppError} Various authentication-related errors
 */
const findAuthUser = async (req, identifier) => {
  if (!identifier || typeof identifier !== 'string') {
    throw new AppError(400, 'Authentication identifier must be a non-empty string');
  }

  const searchTerm = formatString(identifier.trim(), 3);
  const searchField = searchTerm.includes('@') ? 'email' : 'username';

  const { connection } = mongoose;
  if (connection.readyState !== 1) { 
    throw new AppError(503, 'Database connection not ready');
  }

  const { User } = getModels([USER]);

  if (!User) {
    throw new AppError(404, 'User model not configured');
  }
  try {

    const user = await User.findOne({ [searchField]: searchTerm })
      .select('+password +refreshToken +status +restrictionReason +suspendedAt +bannedAt')
      .lean();

    if (!user) {
      throw new AppError(404, 'Account not found - please check your credentials');
    }

    // Validate account status
    if (user.status === USER_STATUS.SUSPENDED) {
      const suspensionMsg = user.restrictionReason 
        ? `Account suspended: ${user.restrictionReason}` 
        : 'Account suspended - please contact support';
      throw new AppError(403, suspensionMsg);
    }

    if (user.status === USER_STATUS.BANNED) {
      const banMsg = user.restrictionReason 
        ? `Account banned: ${user.restrictionReason}` 
        : 'Account permanently banned';
      throw new AppError(403, banMsg);
    }

    return user;

  } catch (error) {
    // Re-throw AppError instances, wrap others
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError.InternalServerError('Authentication service unavailable');
  }
};

export default findAuthUser;