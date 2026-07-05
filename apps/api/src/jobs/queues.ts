import { Queue } from "bullmq";
import { env } from "@/config/env";

const connection = {
  url: env.REDIS_URL
};

export const insightQueue = new Queue("insight-generation", { connection });
export const reportQueue = new Queue("report-generation", { connection });
