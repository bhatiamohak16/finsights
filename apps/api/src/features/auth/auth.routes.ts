import { Router } from "express";
import { login, logout, refresh, register } from "@/features/auth/auth.controller";
import { rateLimit } from "@/middleware/rateLimit.middleware";

export const authRouter = Router();

authRouter.post("/register", register);
authRouter.post(
  "/login",
  rateLimit({ keyPrefix: "login_attempts", windowSeconds: 15 * 60, maxRequests: 5 }),
  login
);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
