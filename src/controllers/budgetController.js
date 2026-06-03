import { prisma } from "../config/prisma.js";

const DEFAULT_MONTHLY_BUDGET = 15000;
const DEFAULT_WARNING_PERCENT = 90;

function normalizeBudget(budget, userId) {
  return {
    id: budget?.id ?? null,
    monthlyLimit: budget?.monthlyLimit ?? DEFAULT_MONTHLY_BUDGET,
    warningPercent: budget?.warningPercent ?? DEFAULT_WARNING_PERCENT,
    ownerId: budget?.ownerId ?? userId
  };
}

export async function getBudget(req, res) {
  const budget = await prisma.budget.findUnique({
    where: { ownerId: req.user.id }
  });

  res.json({
    success: true,
    data: { budget: normalizeBudget(budget, req.user.id) }
  });
}

export async function upsertBudget(req, res) {
  const { monthlyLimit, warningPercent = DEFAULT_WARNING_PERCENT } = req.body;

  const budget = await prisma.budget.upsert({
    where: { ownerId: req.user.id },
    create: {
      monthlyLimit,
      warningPercent,
      ownerId: req.user.id
    },
    update: {
      monthlyLimit,
      warningPercent
    }
  });

  res.json({
    success: true,
    message: "Monthly budget updated",
    data: { budget }
  });
}
