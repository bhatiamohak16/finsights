import { logger } from "@/utils/logger";
import { env } from "@/config/env";

export class OllamaUnavailableError extends Error {}
export class OllamaTimeoutError extends Error {}

export class OllamaClient {
  baseUrl: string;
  model: string;
  timeout: number;

  constructor() {
    this.baseUrl = env.OLLAMA_BASE_URL || "http://localhost:11434";
    this.model = env.OLLAMA_MODEL || "llama3.2:3b";
    this.timeout = Number(env.OLLAMA_TIMEOUT_MS || 10000);
  }

  async generate(input: { prompt: string; system?: string; temperature?: number; maxTokens?: number }): Promise<string> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          prompt: input.prompt,
          system: input.system,
          stream: false,
          options: {
            temperature: input.temperature ?? 0.1,
            num_predict: input.maxTokens ?? 150
          }
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.status}`);
      }
      const data = (await response.json()) as { response: string };
      return data.response;
    } catch (error: any) {
      if (error?.name === "AbortError") {
        throw new OllamaTimeoutError("Ollama request timed out");
      }
      if (error?.code === "ECONNREFUSED") {
        throw new OllamaUnavailableError("Ollama is unavailable");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  async generateJSON<T>(input: {
    prompt: string;
    system: string;
    temperature?: number;
    maxTokens?: number;
    fallback: T;
  }): Promise<T> {
    try {
      const raw = await this.generate({
        prompt: input.prompt,
        system: input.system,
        temperature: input.temperature,
        maxTokens: input.maxTokens
      });
      const cleaned = raw.replace(/```json|```/g, "").trim();
      const start = cleaned.indexOf("{");
      const jsonString = start >= 0 ? cleaned.slice(start) : cleaned;
      const parsed = JSON.parse(jsonString);
      if (typeof parsed !== "object" || parsed === null) {
        throw new Error("Ollama returned non-object JSON");
      }
      return parsed as T;
    } catch (error) {
      logger.warn("Ollama JSON parse failed", { error });
      return input.fallback;
    }
  }

  async ping(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const response = await fetch(`${this.baseUrl}/api/tags`, { signal: controller.signal });
      clearTimeout(timeout);
      if (!response.ok) {
        return false;
      }
      const data = (await response.json()) as { models: Array<{ name: string }> };
      return data.models?.some((model) => model.name === this.model) ?? false;
    } catch (error) {
      return false;
    }
  }
}

export const ollamaClient = new OllamaClient();
