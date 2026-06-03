import { Router } from "express";
import {
  listUsers,
  getUserById,
  updateUserRole,
  deleteUser,
  getDashboardStats
} from "../controllers/adminController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

export const adminRouter = Router();

adminRouter.use(authenticate, authorize("ADMIN"));

adminRouter.get("/dashboard", asyncHandler(getDashboardStats));
adminRouter.get("/users", asyncHandler(listUsers));
adminRouter.get("/users/:id", asyncHandler(getUserById));
adminRouter.patch("/users/:id/role", asyncHandler(updateUserRole));
adminRouter.delete("/users/:id", asyncHandler(deleteUser));