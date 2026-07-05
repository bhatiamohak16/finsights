import Redis from "ioredis";
import { env } from "@/config/env";

let redisClient: Redis | null = null;

export const getRedis = (): Redis => {
  if (!redisClient) {
    redisClient = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true
    });
  }
  return redisClient;
};
