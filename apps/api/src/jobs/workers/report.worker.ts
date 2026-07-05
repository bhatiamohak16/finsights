import { Worker } from "bullmq";
import { env } from "@/config/env";
import { logger } from "@/utils/logger";

const connection = { url: env.REDIS_URL };

export const reportWorker = new Worker(
  "report-generation",
  async () => {
    try {
      logger.info("Report job processed");
    } catch (error) {
      logger.error("Report job failed", { error });
      throw error;
    }
  },
  { connection }
);
