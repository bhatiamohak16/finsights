import { Request, Response, NextFunction } from "express";
import { loginSchema, refreshSchema, registerSchema } from "@/features/auth/auth.schema";
import { loginUser, logoutSession, refreshSession, registerUser } from "@/features/auth/auth.service";
import { successResponse } from "@/utils/response";
import { AppError } from "@/middleware/error.middleware";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: false,
  maxAge: 7 * 24 * 60 * 60 * 1000
};

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = registerSchema.parse(req.body);
    const result = await registerUser(payload);
    res.cookie("refreshToken", result.refreshToken, cookieOptions);
    res.json(successResponse({
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        currency: result.user.currency,
        timezone: result.user.timezone,
        isActive: result.user.isActive,
        createdAt: result.user.createdAt,
        updatedAt: result.user.updatedAt
      },
      accessToken: result.accessToken,
      refreshToken: result.refreshToken
    }));
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = loginSchema.parse(req.body);
    const result = await loginUser(payload);
    res.cookie("refreshToken", result.refreshToken, cookieOptions);
    res.json(successResponse({
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        currency: result.user.currency,
        timezone: result.user.timezone,
        isActive: result.user.isActive,
        createdAt: result.user.createdAt,
        updatedAt: result.user.updatedAt
      },
      accessToken: result.accessToken,
      refreshToken: result.refreshToken
    }));
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = refreshSchema.parse(req.body ?? {});
    const token = payload.refreshToken || req.cookies?.refreshToken;
    if (!token) {
      throw new AppError("Missing refresh token", "MISSING_REFRESH", 401);
    }
    const result = await refreshSession(token);
    res.cookie("refreshToken", result.refreshToken, cookieOptions);
    res.json(successResponse(result));
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (token) {
      await logoutSession(token);
    }
    res.clearCookie("refreshToken");
    res.json(successResponse({ ok: true }));
  } catch (error) {
    next(error);
  }
};
