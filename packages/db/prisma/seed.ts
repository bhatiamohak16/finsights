import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  { name: "Food", color: "#FF6B6B", icon: "utensils" },
  { name: "Transport", color: "#4ECDC4", icon: "car" },
  { name: "Shopping", color: "#45B7D1", icon: "shopping-bag" },
  { name: "Utilities", color: "#96CEB4", icon: "zap" },
  { name: "Entertainment", color: "#FFEAA7", icon: "tv" },
  { name: "Healthcare", color: "#DDA0DD", icon: "heart-pulse" },
  { name: "Education", color: "#98D8C8", icon: "book-open" },
  { name: "Travel", color: "#F7DC6F", icon: "plane" },
  { name: "Personal Care", color: "#F1948A", icon: "sparkles" },
  { name: "Investment", color: "#82E0AA", icon: "trending-up" },
  { name: "Rent", color: "#AED6F1", icon: "home" },
  { name: "Other", color: "#D7DBDD", icon: "more-horizontal" }
];

const merchants = [
  "Zomato",
  "Swiggy",
  "Uber",
  "Ola",
  "Amazon",
  "Flipkart",
  "BigBasket",
  "Zepto",
  "Netflix",
  "Hotstar",
  "Apollo",
  "Airtel",
  "Jio",
  "Metro",
  "Starbucks",
  "PVR",
  "Myntra",
  "Clinic",
  "Gym",
  "Bookstore"
];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

async function main(): Promise<void> {
  try {
    const passwordHash = await bcrypt.hash("Demo@1234", 12);

    const user = await prisma.user.upsert({
      where: { email: "demo@finsight.app" },
      update: {},
      create: {
        email: "demo@finsight.app",
        name: "Demo User",
        passwordHash,
        currency: "INR",
        timezone: "Asia/Kolkata",
        categories: {
          create: categories.map((category) => ({
            ...category,
            isDefault: true
          }))
        }
      },
      include: { categories: true }
    });

    const categoryMap = new Map(user.categories.map((c: { name: string; id: string }) => [c.name, c.id] as const));

    const budgetCategories = ["Food", "Transport", "Shopping", "Utilities", "Entertainment", "Rent"];

    await prisma.budget.createMany({
      data: budgetCategories.map((name) => ({
        userId: user.id,
        categoryId: categoryMap.get(name) ?? user.categories[0].id,
        amount: new Prisma.Decimal(randomBetween(2000, 12000)),
        period: "MONTHLY",
        startDate: new Date()
      })),
      skipDuplicates: true
    });

    const today = new Date();
    const startDate = addDays(today, -60);

    const expenses: Prisma.ExpenseCreateManyInput[] = Array.from({ length: 45 }).map((_, index) => {
      const date = addDays(startDate, randomBetween(0, 60));
      const category = pick(categories);
      return {
        userId: user.id,
        categoryId: categoryMap.get(category.name) ?? user.categories[0].id,
        amount: new Prisma.Decimal(randomBetween(120, 3200)),
        currency: "INR",
        merchant: pick(merchants),
        note: index % 5 === 0 ? "Monthly spend" : null,
        date,
        source: index % 3 === 0 ? "CHAT" : index % 2 === 0 ? "VOICE" : "MANUAL",
        isRecurring: index % 8 === 0
      };
    });

    await prisma.expense.createMany({ data: expenses });
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
