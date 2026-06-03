import { Router } from "express";
import {
  createExpense,
  deleteExpense,
  getExpense,
  listExpenses,
  updateExpense
} from "../controllers/taskController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  createExpenseSchema,
  listExpensesSchema,
  expenseIdSchema,
  updateExpenseSchema
} from "../validators/taskSchemas.js";

export const expenseRouter = Router();

expenseRouter.use(authenticate);
expenseRouter.get("/", validate(listExpensesSchema), asyncHandler(listExpenses));
expenseRouter.post("/", validate(createExpenseSchema), asyncHandler(createExpense));
expenseRouter.get("/:id", validate(expenseIdSchema), asyncHandler(getExpense));
expenseRouter.patch("/:id", validate(updateExpenseSchema), asyncHandler(updateExpense));
expenseRouter.delete("/:id", validate(expenseIdSchema), asyncHandler(deleteExpense));
