import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/httpError.js";

export async function getDashboardStats(_req, res) {
  const totalUsers = await prisma.user.count();
  const admins = await prisma.user.count({ where: { role: "ADMIN" } });
  const users = await prisma.user.count({ where: { role: "USER" } });
  const totalExpenses = await prisma.expense.count();

  res.json({
    success: true,
    data: {
      totalUsers,
      admins,
      users,
      totalExpenses
    }
  });
}

export async function listUsers(_req, res) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { expenses: true } }
    }
  });

  res.json({ success: true, data: { users } });
}

export async function getUserById(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      expenses: true
    }
  });

  if (!user) {
    throw new HttpError(404, "User not found");
  }

  res.json({
    success: true,
    data: { user }
  });
}

export async function updateUserRole(req, res) {
  const { role } = req.body;

  if (!["USER", "ADMIN"].includes(role)) {
    throw new HttpError(400, "Invalid role");
  }

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { role },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  res.json({
    success: true,
    message: "User role updated",
    data: { user }
  });
}

export async function deleteUser(req, res) {
  await prisma.user.delete({
    where: { id: req.params.id }
  });

  res.json({
    success: true,
    message: "User deleted"
  });
}
