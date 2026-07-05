import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { prisma } from "@finsight/db";
import { DEFAULT_CATEGORIES, DefaultCategory } from "@finsight/shared";
import { env } from "@/config/env";
import { AppError } from "@/middleware/error.middleware";

const createAccessToken = (payload: { id: string; email: string }): string => {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES });
};

const createRefreshToken = (payload: { id: string; email: string }): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES });
};

const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const registerUser = async (input: { name: string; email: string; password: string }) => {
  try {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new AppError("Email already registered", "EMAIL_EXISTS", 400);
    }
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        categories: {
          create: DEFAULT_CATEGORIES.map((category: DefaultCategory) => ({
            name: category.name,
            color: category.color,
            icon: category.icon,
            isDefault: true
          }))
        }
      }
    });

    const accessToken = createAccessToken({ id: user.id, email: user.email });
    const refreshToken = createRefreshToken({ id: user.id, email: user.email });
    const tokenHash = hashToken(refreshToken);

    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    return { user, accessToken, refreshToken };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("Registration failed", "REGISTER_FAILED", 500);
  }
};

export const loginUser = async (input: { email: string; password: string }) => {
  try {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.isActive) {
      throw new AppError("Invalid credentials", "INVALID_CREDENTIALS", 401);
    }
    const validPassword = await bcrypt.compare(input.password, user.passwordHash);
    if (!validPassword) {
      throw new AppError("Invalid credentials", "INVALID_CREDENTIALS", 401);
    }

    const accessToken = createAccessToken({ id: user.id, email: user.email });
    const refreshToken = createRefreshToken({ id: user.id, email: user.email });
    const tokenHash = hashToken(refreshToken);

    await prisma.session.deleteMany({ where: { userId: user.id } });
    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    return { user, accessToken, refreshToken };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("Login failed", "LOGIN_FAILED", 500);
  }
};

export const refreshSession = async (refreshToken: string) => {
  try {
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { id: string; email: string };
    const tokenHash = hashToken(refreshToken);
    const session = await prisma.session.findUnique({ where: { tokenHash } });
    if (!session || session.expiresAt < new Date()) {
      throw new AppError("Invalid session", "INVALID_SESSION", 401);
    }

    await prisma.session.delete({ where: { tokenHash } });

    const accessToken = createAccessToken({ id: decoded.id, email: decoded.email });
    const newRefreshToken = createRefreshToken({ id: decoded.id, email: decoded.email });
    const newTokenHash = hashToken(newRefreshToken);

    await prisma.session.create({
      data: {
        userId: decoded.id,
        tokenHash: newTokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    return { accessToken, refreshToken: newRefreshToken };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("Refresh failed", "REFRESH_FAILED", 401);
  }
};

export const logoutSession = async (refreshToken: string) => {
  try {
    const tokenHash = hashToken(refreshToken);
    await prisma.session.deleteMany({ where: { tokenHash } });
  } catch (error) {
    throw new AppError("Logout failed", "LOGOUT_FAILED", 500);
  }
};
