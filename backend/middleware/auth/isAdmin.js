import { USER_ROLES } from "../../lib/constants.js";
import AppError from "../../utils/tools/appError.js";

const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === USER_ROLES.ADMIN) {
        return next();
    }
    next(new AppError(403, 'Access denied: Admin privileges required'));
};

export default isAdmin;