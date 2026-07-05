import { NextFunction, Request, Response } from "express";
import { getRedis } from "@/config/redis";
import { AppError } from "@/middleware/error.middleware";

interface RateLimitOptions {
  keyPrefix: string;
  windowSeconds: number;
  maxRequests: number;
}

export const rateLimit = (options: RateLimitOptions) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const redis = getRedis();
      const identifier = req.user?.id ?? req.ip;
      const key = `${options.keyPrefix}:${identifier}`;
      const current = await redis.incr(key);
      if (current === 1) {
        await redis.expire(key, options.windowSeconds);
      }
      if (current > options.maxRequests) {
        throw new AppError("Too many requests", "RATE_LIMIT", 429);
      }
      next();
    } catch (error) {
      next(error instanceof AppError ? error : new AppError("Rate limit failed", "RATE_LIMIT", 429));
    }
  };
};
