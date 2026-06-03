import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/httpError.js";
import { signAccessToken } from "../utils/tokens.js";

function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { name, email, passwordHash }
  });

  const token = signAccessToken(user);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: { user: safeUser(user), token }
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new HttpError(401, "Invalid email or password");
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);

  if (!isValid) {
    throw new HttpError(401, "Invalid email or password");
  }

  const token = signAccessToken(user);

  res.json({
    success: true,
    message: "Login successful",
    data: { user: safeUser(user), token }
  });
}

export async function me(req, res) {
  res.json({
    success: true,
    data: { user: req.user }
  });
}
