import { format } from "date-fns";

export interface ParsedExpense {
  amount: number | null;
  category: string;
  merchant: string | null;
  date: string | null;
  note: string | null;
  confidence: number;
}

const AMOUNT_REGEX = /(?:rs\.?|₹|inr)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/i;

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Food: ["food", "pizza", "burger", "zomato", "swiggy", "restaurant", "dhaba", "lunch", "dinner", "breakfast", "chai", "tea", "coffee", "snacks", "grocery", "groceries", "blinkit", "zepto", "instamart", "bigbasket"],
  Transport: ["uber", "ola", "rapido", "metro", "bus", "auto", "rickshaw", "petrol", "fuel", "cab", "taxi", "train", "flight", "ticket", "toll", "parking"],
  Shopping: ["amazon", "flipkart", "myntra", "meesho", "shopping", "clothes", "shirt", "shoes", "jeans", "mall"],
  Entertainment: ["netflix", "hotstar", "prime", "spotify", "youtube", "movie", "cinema", "pvr", "inox", "game"],
  Utilities: ["electricity", "bill", "water", "gas", "internet", "wifi", "broadband", "recharge", "mobile", "jio", "airtel", "bsnl", "vi"],
  Healthcare: ["medicine", "medical", "doctor", "hospital", "pharmacy", "chemist", "apollo", "clinic", "lab"],
  Education: ["course", "class", "book", "udemy", "coaching", "fees", "tuition", "exam"],
  Rent: ["rent", "landlord", "pg", "hostel", "room", "house"],
  "Personal Care": ["salon", "haircut", "grooming", "gym", "fitness", "spa", "parlour", "barber"],
  Investment: ["sip", "mutual fund", "stock", "zerodha", "groww", "fd", "ppf", "saving"]
};

const MERCHANT_OVERRIDES: Record<string, string> = {
  zomato: "Food",
  swiggy: "Food",
  blinkit: "Food",
  zepto: "Food",
  instamart: "Food",
  bigbasket: "Food",
  uber: "Transport",
  ola: "Transport",
  rapido: "Transport",
  amazon: "Shopping",
  flipkart: "Shopping",
  myntra: "Shopping",
  meesho: "Shopping",
  netflix: "Entertainment",
  hotstar: "Entertainment",
  spotify: "Entertainment",
  jio: "Utilities",
  airtel: "Utilities",
  bsnl: "Utilities",
  vi: "Utilities"
};

const normalize = (text: string): string => text.toLowerCase();

const extractAmount = (message: string): number | null => {
  const match = message.match(AMOUNT_REGEX);
  if (!match) return null;
  const amount = Number(match[1].replace(/,/g, ""));
  return amount > 0 ? amount : null;
};

const extractCategory = (message: string): { category: string; merchant: string | null; confidenceBoost: number } => {
  const text = normalize(message);
  for (const [merchant, category] of Object.entries(MERCHANT_OVERRIDES)) {
    if (text.includes(merchant)) {
      return { category, merchant: capitalize(merchant), confidenceBoost: 0.35 };
    }
  }

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return { category, merchant: null, confidenceBoost: 0.25 };
    }
  }

  return { category: "Other", merchant: null, confidenceBoost: 0 };
};

const extractDate = (message: string): string | null => {
  const text = normalize(message);
  const today = new Date();
  if (text.includes("today")) return format(today, "yyyy-MM-dd");
  if (text.includes("yesterday")) {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return format(date, "yyyy-MM-dd");
  }
  return null;
};

const isIncome = (message: string): boolean => {
  const text = normalize(message);
  return ["salary", "income", "credited", "credit", "bonus", "refund"].some((keyword) => text.includes(keyword));
};

const capitalize = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1);

export const parseExpenseRules = (message: string): ParsedExpense => {
  let confidence = 0;
  const amount = extractAmount(message);
  if (amount) confidence += 0.5;

  const categoryResult = extractCategory(message);
  confidence += categoryResult.confidenceBoost;

  const merchant = categoryResult.merchant;
  if (merchant) confidence += 0.08;

  const date = extractDate(message);
  if (date) confidence += 0.07;

  if (isIncome(message)) {
    confidence = Math.min(confidence, 0.4);
  }
  confidence = Math.min(1, confidence);

  return {
    amount: isIncome(message) ? null : amount,
    category: categoryResult.category,
    merchant,
    date,
    note: null,
    confidence
  };
};
