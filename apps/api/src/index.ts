import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import morgan from "morgan";
import { v4 as uuidv4 } from "uuid";
import { env } from "@/config/env";
import { logger, requestContext } from "@/utils/logger";
import { errorHandler } from "@/middleware/error.middleware";
import { authRouter } from "@/features/auth/auth.routes";
import { expensesRouter } from "@/features/expenses/expenses.routes";
import { categoriesRouter } from "@/features/categories/categories.routes";
import { budgetsRouter } from "@/features/budgets/budgets.routes";
import { analyticsRouter } from "@/features/analytics/analytics.routes";
import { insightsRouter } from "@/features/insights/insights.routes";
import { aiRouter } from "@/features/ai/ai.routes";
import { prisma } from "@finsight/db";
import { getRedis } from "@/config/redis";
import { ollamaClient } from "@/features/ai/ollama.service";
import cron from "node-cron";
import { insightQueue } from "@/jobs/queues";
import cookieParser from "cookie-parser";
import "@/jobs/workers/insight.worker";
import "@/jobs/workers/report.worker";

const app = express();

app.use((req: Request, res: Response, next: NextFunction) => {
  try {
    const requestId = uuidv4();
    res.setHeader("X-Request-Id", requestId);
    requestContext.run({ requestId }, () => {
      next();
    });
  } catch (error) {
    next(error);
  }
});

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      try {
        const allowed = new Set([env.NEXT_PUBLIC_API_URL, "http://localhost:3000"]);
        if (!origin || allowed.has(origin)) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      } catch (error) {
        callback(new Error("CORS check failed"));
      }
    },
    credentials: true
  })
);
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use(
  morgan("combined", {
    stream: {
      write: (message: string) => logger.info(message.trim())
    }
  })
);

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/categories", categoriesRouter);
app.use("/api/v1/expenses", expensesRouter);
app.use("/api/v1/budgets", budgetsRouter);
app.use("/api/v1/analytics", analyticsRouter);
app.use("/api/v1/insights", insightsRouter);
app.use("/api/v1/ai", aiRouter);

app.use(errorHandler);

const port = Number(env.PORT || 4000);

const server = app.listen(port, async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    logger.info("Postgres connected");
  } catch (error) {
    logger.error("Postgres connection failed", { error });
  }

  try {
    const redis = getRedis();
    await redis.ping();
    logger.info("Redis connected");
  } catch (error) {
    logger.error("Redis connection failed", { error });
  }

  try {
    const ollamaAvailable = await ollamaClient.ping();
    if (!ollamaAvailable) {
      logger.warn("Ollama not available — AI features will use rule-based fallback. App continues normally.");
    } else {
      logger.info("Ollama available");
    }
  } catch (error) {
    logger.warn("Ollama ping failed", { error });
  }

  logger.info(`API server running on port ${port}`);
  cron.schedule("0 0 * * 0", async () => {
    try {
      const users = await prisma.user.findMany({ where: { isActive: true }, select: { id: true } });
      await Promise.all(users.map((user: { id: string }) => insightQueue.add("insight", { userId: user.id })));
      logger.info("Weekly insight generation queued", { count: users.length });
    } catch (error) {
      logger.error("Failed to schedule insight jobs", { error });
    }
  });
});

const shutdown = async () => {
  try {
    logger.info("Shutting down server...");
    server.close(async () => {
      await prisma.$disconnect();
      const redis = getRedis();
      await redis.quit();
      logger.info("Shutdown complete");
      process.exit(0);
    });
  } catch (error) {
    logger.error("Shutdown failed", { error });
    process.exit(1);
  }
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
