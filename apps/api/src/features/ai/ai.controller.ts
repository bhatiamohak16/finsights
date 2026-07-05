import { Request, Response, NextFunction } from "express";
import { parseExpenseSchema } from "@/features/ai/ai.schema";
import { parseExpenseRules, ParsedExpense } from "@/features/ai/expense-parser";
import { ollamaClient, OllamaTimeoutError, OllamaUnavailableError } from "@/features/ai/ollama.service";
import { successResponse } from "@/utils/response";

const allowedCategories = [
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Utilities",
  "Healthcare",
  "Education",
  "Rent",
  "Personal Care",
  "Investment",
  "Other"
];

const mergeParsed = (rules: ParsedExpense, ai: ParsedExpense): ParsedExpense => {
  return {
    amount: ai.amount ?? rules.amount,
    category: ai.category || rules.category,
    merchant: ai.merchant ?? rules.merchant,
    date: ai.date ?? rules.date,
    note: ai.note ?? rules.note,
    confidence: Math.max(rules.confidence, ai.confidence)
  };
};

export const parseExpense = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = parseExpenseSchema.parse(req.body);
    const rulesResult = parseExpenseRules(payload.message);

    if (rulesResult.confidence >= 0.85) {
      res.json(successResponse({ parsed: rulesResult, source: "rules", rawMessage: payload.message }));
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const system = "You are a JSON extraction tool. Output only valid JSON, nothing else.";
    const prompt = `Extract expense from: "${payload.message}"
Return ONLY this JSON (no markdown, no explanation):
{"amount":number_or_null,"category":"Food|Transport|Shopping|Entertainment|Utilities|Healthcare|Education|Rent|Personal Care|Investment|Other","merchant":"string_or_null","date":"YYYY-MM-DD_or_null","note":"string_or_null","confidence":0.0_to_1.0}
Today is ${today}. If not an expense, return confidence:0 with null fields.
JSON:`;

    const fallback: ParsedExpense = { ...rulesResult };
    try {
      const aiResult = await ollamaClient.generateJSON<ParsedExpense>({
        prompt,
        system,
        temperature: 0.1,
        maxTokens: 120,
        fallback
      });

      const validated: ParsedExpense = {
        amount: aiResult.amount && aiResult.amount > 0 ? aiResult.amount : null,
        category: allowedCategories.includes(aiResult.category) ? aiResult.category : rulesResult.category,
        merchant: aiResult.merchant ?? null,
        date: aiResult.date ?? null,
        note: aiResult.note ?? null,
        confidence: typeof aiResult.confidence === "number" ? aiResult.confidence : rulesResult.confidence
      };

      const merged = mergeParsed(rulesResult, validated);
      res.json(successResponse({ parsed: merged, source: "ollama", rawMessage: payload.message }));
    } catch (error) {
      if (error instanceof OllamaUnavailableError || error instanceof OllamaTimeoutError) {
        res.json(successResponse({ parsed: rulesResult, source: "rules_fallback", rawMessage: payload.message }));
        return;
      }
      res.json(successResponse({ parsed: rulesResult, source: "rules_fallback", rawMessage: payload.message }));
    }
  } catch (error) {
    next(error);
  }
};
