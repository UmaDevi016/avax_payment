export interface Expense {
  id: string;
  amount: number;
  currency: string;
  category: string;
  description: string;
  timestamp: string;
}

export interface Payment {
  id: string;
  hash: string;
  from: string;
  to: string;
  amount: number;
  merchant: string;
  timestamp: string;
  status: "pending" | "confirmed" | "failed";
}

export const EXPENSE_CATEGORIES = [
  "food",
  "transport",
  "utilities",
  "entertainment",
  "shopping",
  "health",
  "education",
  "other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const CATEGORY_ICONS: Record<ExpenseCategory, string> = {
  food: "🍔",
  transport: "🚗",
  utilities: "💡",
  entertainment: "🎬",
  shopping: "🛍️",
  health: "🏥",
  education: "📚",
  other: "📦",
};
