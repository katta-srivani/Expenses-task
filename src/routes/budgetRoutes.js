import { Router } from "express";
import { getBudget, upsertBudget } from "../controllers/budgetController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { budgetSchema } from "../validators/budgetSchemas.js";

export const budgetRouter = Router();

budgetRouter.use(authenticate);
budgetRouter.get("/", asyncHandler(getBudget));
budgetRouter.put("/", validate(budgetSchema), asyncHandler(upsertBudget));
