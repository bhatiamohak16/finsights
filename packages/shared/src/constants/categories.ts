export const DEFAULT_CATEGORIES = [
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
] as const;

export type DefaultCategory = (typeof DEFAULT_CATEGORIES)[number];
