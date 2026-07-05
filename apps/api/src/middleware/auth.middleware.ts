import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "@/config/env";
import { AppError } from "@/middleware/error.middleware";

declare module "express-serve-static-core" {
  interface Request {
    user?: { id: string; email: string };
  }
}

export const requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError("Missing access token", "UNAUTHORIZED", 401);
    }
    const token = header.replace("Bearer ", "").trim();
    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string; email: string };
    req.user = { id: decoded.id, email: decoded.email };
    next();
  } catch (error) {
    next(new AppError("Unauthorized", "UNAUTHORIZED", 401));
  }
};
