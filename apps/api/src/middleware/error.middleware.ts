import { NextFunction, Request, Response } from "express";
import { errorResponse } from "@/utils/response";
import { logger } from "@/utils/logger";

export class AppError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, code = "APP_ERROR", statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  try {
    const status = err instanceof AppError ? err.statusCode : 500;
    const code = err instanceof AppError ? err.code : "INTERNAL_SERVER_ERROR";
    const message = err.message || "Unexpected error";
    if (status >= 500) {
      logger.error(message, { code, stack: err.stack });
    }
    return res.status(status).json(errorResponse(code, message));
  } catch (error) {
    logger.error("Error handler failed", { error });
    return res.status(500).json(errorResponse("INTERNAL_SERVER_ERROR", "Unexpected error"));
  }
};
