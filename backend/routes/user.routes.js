import express from "express";
import userController from "../controllers/user/user.controller.js";
import isAuthenticated from '../middleware/auth/isAuthenticated.js';
import { imageHandler } from "../middleware/global/imageHandler.js";

const userRouter = express.Router();

//================================================================================
//  Public routes (Non-protected routes and authorizations not required)
//================================================================================

userRouter.post('/register', userController.registerUser);


//================================================================================
//  Private routes (Protected routes checks)
//================================================================================

userRouter.use(isAuthenticated);

userRouter.get('/me', userController.getCurrentUserProfile);
userRouter.put('/me',userController.updateUserProfile);
userRouter.put(
    '/users/me/update-profile-image',
    imageHandler.getImageRemovalMiddleware(),
    imageHandler.getUploadMiddleware(),
    userController.updateProfileImage
);
userRouter.put('/me/password', userController.changePassword);

export default userRouter;