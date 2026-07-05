import { ollamaClient } from "@/features/ai/ollama.service";
import { AnalysisResult } from "@/features/ai/insight-engine";

export interface InsightCard {
  title: string;
  body: string;
  type: "ANOMALY" | "PREDICTION" | "SAVING_TIP" | "HEALTH_SCORE" | "SUMMARY";
  metadata?: unknown;
}

export class OllamaInsightWriter {
  async writeInsights(result: AnalysisResult): Promise<InsightCard[]> {
    try {
      const cards: InsightCard[] = [];

      for (const anomaly of result.anomalies) {
        const prompt = `Write ONE sentence (max 20 words): User spent ₹${Math.round(anomaly.thisWeek)} on ${anomaly.categoryName} this week, ${Math.round(anomaly.increasePercent)}% above their ₹${Math.round(anomaly.weeklyAvg)} weekly average. Sentence:`;
        const system = "You write short finance notifications. Output ONLY the sentence requested.";
        let body = `Your ${anomaly.categoryName} spending this week is ${Math.round(anomaly.increasePercent)}% above your weekly average.`;
        try {
          const generated = await ollamaClient.generate({ prompt, system, temperature: 0.7, maxTokens: 40 });
          if (generated) body = generated.trim();
        } catch (error) {
          body = `Your ${anomaly.categoryName} spending this week is ${Math.round(anomaly.increasePercent)}% above your weekly average.`;
        }

        cards.push({
          title: "Spending anomaly",
          body,
          type: "ANOMALY",
          metadata: anomaly
        });
      }

      cards.push({
        title: "Health score",
        body: `Your current health score is ${result.healthScore.score} (${result.healthScore.grade}).`,
        type: "HEALTH_SCORE",
        metadata: result.healthScore
      });

      cards.push({
        title: "Next month projection",
        body: `Projected spending next month is ₹${Math.round(result.prediction.projected)}.`,
        type: "PREDICTION",
        metadata: result.prediction
      });

      return cards;
    } catch (error) {
      return [
        {
          title: "Insights unavailable",
          body: "We could not generate insights right now.",
          type: "SUMMARY"
        }
      ];
    }
  }
}
