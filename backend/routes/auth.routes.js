import express from "express";
import authController from "../controllers/auth/auth.controller.js";
import isAuthenticated from '../middleware/auth/isAuthenticated.js';

const authRouter = express.Router();

//================================================================================
//  Public routes (Non-protected routes and authorizations not required)
//================================================================================

authRouter.post('/login', authController.loginUser);
authRouter.post('/me', authController.getAuthenticatedUser); //inner auth check and protection used


//================================================================================
//  Private routes (Protected routes checks)
//================================================================================

authRouter.use(isAuthenticated);

authRouter.post('/logout', authController.logoutUser);

export default authRouter;