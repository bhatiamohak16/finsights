import { Worker } from "bullmq";
import { prisma } from "@finsight/db";
import { env } from "@/config/env";
import { logger } from "@/utils/logger";
import { InsightEngine } from "@/features/ai/insight-engine";
import { OllamaInsightWriter } from "@/features/ai/ollama-insight-writer";

const connection = { url: env.REDIS_URL };

export const insightWorker = new Worker(
  "insight-generation",
  async (job: { data: { userId: string } }) => {
    try {
      const userId = job.data.userId as string;
      const since = new Date();
      since.setDate(since.getDate() - 30);

      const [expenses, budgets, categories] = await Promise.all([
        prisma.expense.findMany({ where: { userId, deletedAt: null, date: { gte: since } } }),
        prisma.budget.findMany({ where: { userId, isActive: true } }),
        prisma.category.findMany({ where: { userId, deletedAt: null } })
      ]);

      const engine = new InsightEngine(expenses, budgets, categories);
      const analysis = engine.analyzeAll();

      const writer = new OllamaInsightWriter();
      const insights = await writer.writeInsights(analysis);

      if (insights.length > 0) {
        await prisma.aiInsight.createMany({
          data: insights.map((insight) => ({
            userId,
            type: insight.type,
            title: insight.title,
            body: insight.body,
            metadata: insight.metadata ?? undefined
          }))
        });
      }

      logger.info("Insight job completed", { userId });
    } catch (error) {
      logger.error("Insight job failed", { error });
      throw error;
    }
  },
  { connection }
);
