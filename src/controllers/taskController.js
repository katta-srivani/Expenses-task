import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/httpError.js";

function ownershipFilter(user) {
  return user.role === "ADMIN" ? {} : { ownerId: user.id };
}

function parsePagination(page = "1", limit = "10") {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit
  };
}

function parseExpenseDate(value) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, "Invalid expense date");
  }

  return date;
}

function parseAmount(value) {
  const amount = Number(value);
  if (Number.isNaN(amount) || amount <= 0) {
    throw new HttpError(400, "Invalid amount");
  }
  return amount;
}

export async function listExpenses(req, res) {
  const { category, fromDate, toDate, page, limit, search, sort = "dateDesc" } = req.query;
  const pagination = parsePagination(page, limit);

  const dateFilter = {
    ...(fromDate ? { gte: parseExpenseDate(fromDate) } : {}),
    ...(toDate ? { lte: parseExpenseDate(toDate) } : {})
  };

  const where = {
    ...ownershipFilter(req.user),
    ...(category ? { category: { contains: category, mode: "insensitive" } } : {}),
    ...(Object.keys(dateFilter).length ? { expenseDate: dateFilter } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { category: { contains: search, mode: "insensitive" } }
          ]
        }
      : {})
  };

  const orderBy =
    sort === "amountDesc"
      ? [{ amount: "desc" }, { expenseDate: "desc" }]
      : sort === "amountAsc"
        ? [{ amount: "asc" }, { expenseDate: "desc" }]
        : sort === "dateAsc"
          ? [{ expenseDate: "asc" }]
          : [{ expenseDate: "desc" }];

  const [items, total, sumResult] = await Promise.all([
    prisma.expense.findMany({
      where,
      skip: pagination.skip,
      take: pagination.limit,
      orderBy,
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    }),
    prisma.expense.count({ where }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where
    })
  ]);

  res.json({
    success: true,
    data: {
      items,
      summary: {
        count: total,
        totalAmount: sumResult._sum.amount ?? 0
      },
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        pages: Math.ceil(total / pagination.limit)
      }
    }
  });
}

export async function getExpense(req, res) {
  const expense = await prisma.expense.findFirst({
    where: { id: req.params.id, ...ownershipFilter(req.user) },
    include: {
      owner: {
        select: { id: true, name: true, email: true }
      }
    }
  });

  if (!expense) {
    throw new HttpError(404, "Expense not found");
  }

  res.json({ success: true, data: { expense } });
}

export async function createExpense(req, res) {
  const { title, description, amount, category, expenseDate } = req.body;

  if (!title || !title.trim()) {
    throw new HttpError(400, "Expense title is required");
  }

  const parsedAmount = parseAmount(amount);

  const expense = await prisma.expense.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      amount: parsedAmount,
      category: category?.trim() || "Uncategorized",
      expenseDate: parseExpenseDate(expenseDate) ?? new Date(),
      ownerId: req.user.id
    }
  });

  res.status(201).json({
    success: true,
    message: "Expense recorded",
    data: { expense }
  });
}

export async function updateExpense(req, res) {
  const existing = await prisma.expense.findFirst({
    where: { id: req.params.id, ...ownershipFilter(req.user) }
  });

  if (!existing) {
    throw new HttpError(404, "Expense not found");
  }

  const { title, description, amount, category, expenseDate } = req.body;
  const data = {};

  if (title !== undefined) {
    if (!title.trim()) {
      throw new HttpError(400, "Expense title cannot be empty");
    }
    data.title = title.trim();
  }

  if (description !== undefined) {
    data.description = description.trim() === "" ? null : description.trim();
  }

  if (amount !== undefined) {
    data.amount = parseAmount(amount);
  }

  if (category !== undefined) {
    data.category = category.trim() === "" ? "Uncategorized" : category.trim();
  }

  if (expenseDate !== undefined) {
    data.expenseDate = parseExpenseDate(expenseDate);
  }

  const expense = await prisma.expense.update({
    where: { id: req.params.id },
    data
  });

  res.json({
    success: true,
    message: "Expense updated",
    data: { expense }
  });
}

export async function deleteExpense(req, res) {
  const existing = await prisma.expense.findFirst({
    where: { id: req.params.id, ...ownershipFilter(req.user) }
  });

  if (!existing) {
    throw new HttpError(404, "Expense not found");
  }

  await prisma.expense.delete({ where: { id: req.params.id } });

  res.status(204).send();
}
