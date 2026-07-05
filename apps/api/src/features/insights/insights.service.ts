import { prisma } from "@finsight/db";
import { AppError } from "@/middleware/error.middleware";
import { insightQueue } from "@/jobs/queues";

export const listInsights = async (userId: string) => {
  try {
    return await prisma.aiInsight.findMany({
      where: { userId },
      orderBy: [{ isRead: "asc" }, { generatedAt: "desc" }],
      take: 20
    });
  } catch (error) {
    throw new AppError("Failed to load insights", "INSIGHTS_LIST", 500);
  }
};

export const markRead = async (userId: string, id: string) => {
  try {
    const insight = await prisma.aiInsight.findFirst({ where: { id, userId } });
    if (!insight) {
      throw new AppError("Insight not found", "INSIGHT_NOT_FOUND", 404);
    }
    return await prisma.aiInsight.update({ where: { id }, data: { isRead: true } });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Failed to update insight", "INSIGHT_UPDATE", 500);
  }
};

export const generateInsights = async (userId: string) => {
  try {
    await insightQueue.add("insight", { userId });
  } catch (error) {
    throw new AppError("Failed to enqueue insights", "INSIGHT_QUEUE", 500);
  }
};
