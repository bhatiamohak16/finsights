import { z } from "zod";
import "dotenv/config";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES: z.string().min(1),
  JWT_REFRESH_EXPIRES: z.string().min(1),
  OLLAMA_BASE_URL: z.string().min(1).default("http://localhost:11434"),
  OLLAMA_MODEL: z.string().min(1).default("llama3.2:3b"),
  OLLAMA_TIMEOUT_MS: z.string().min(1).default("10000"),
  NEXT_PUBLIC_API_URL: z.string().min(1),
  NODE_ENV: z.string().min(1),
  PORT: z.string().min(1)
});

export type Env = z.infer<typeof envSchema>;

function formatMissing(error: z.ZodError): string {
  const missing = error.issues
    .filter((issue) => issue.code === "invalid_type" || issue.code === "too_small")
    .map((issue) => issue.path.join("."));
  const unique = Array.from(new Set(missing));
  return unique.join(", ");
}

export const env = (() => {
  try {
    const parsed = envSchema.parse(process.env);
    return parsed;
  } catch (error) {
    const zodError = error as z.ZodError;
    const missing = formatMissing(zodError);
    const message = missing.length > 0 ? `Missing env vars: ${missing}` : zodError.message;
    throw new Error(message);
  }
})();
