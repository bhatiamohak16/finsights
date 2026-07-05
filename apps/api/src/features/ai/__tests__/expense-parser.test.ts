import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseExpenseRules } from "@/features/ai/expense-parser";

describe("expense parser", () => {
  it("spent 500 on pizza", () => {
    const result = parseExpenseRules("spent 500 on pizza");
    assert.equal(result.amount, 500);
    assert.equal(result.category, "Food");
  });

  it("zomato 449", () => {
    const result = parseExpenseRules("zomato 449");
    assert.equal(result.amount, 449);
    assert.equal(result.category, "Food");
    assert.equal(result.merchant, "Zomato");
    assert.ok(result.confidence >= 0.85);
  });

  it("jio recharge 299", () => {
    const result = parseExpenseRules("jio recharge 299");
    assert.equal(result.amount, 299);
    assert.equal(result.category, "Utilities");
    assert.ok(result.confidence >= 0.85);
  });

  it("paid 350 to uber", () => {
    const result = parseExpenseRules("paid 350 to uber");
    assert.equal(result.amount, 350);
    assert.equal(result.category, "Transport");
  });

  it("got salary 50000", () => {
    const result = parseExpenseRules("got salary 50000");
    assert.ok(result.amount === null || result.confidence < 0.5);
  });
});
