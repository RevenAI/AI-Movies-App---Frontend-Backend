import express from "express";
import AdminController from "../controllers/admin/admin.controller.js";
import isAuthenticated from '../middleware/auth/isAuthenticated.js';
import isAdmin from "../middleware/auth/isAdmin.js";

const adminRouter = express.Router();

adminRouter.use(isAuthenticated);
adminRouter.use(isAdmin);

// User management routes
adminRouter.get('/users', AdminController.getAllUsers);
adminRouter.get('/users/:userId', AdminController.getUserById);
adminRouter.put('/users/:userId', AdminController.updateUserById);
adminRouter.delete('/users/:userId', AdminController.deleteUserById);

// Movie management routes
adminRouter.post('/movies/cache', AdminController.cachePopularMovies);
adminRouter.post('/movies/refresh/:movieId', AdminController.refreshMovieData);

// Stats route
adminRouter.get('/stats', AdminController.getApplicationStats);

export default adminRouter;