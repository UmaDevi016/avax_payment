import { useState, useCallback } from "react";
import { Expense, Payment } from "@/types/expense";

// Generate unique IDs
const generateId = () => Math.random().toString(36).substring(2, 15);

// Parse expense from text using simple heuristics
const parseExpense = (text: string): Partial<Expense> => {
  const lowerText = text.toLowerCase();
  
  // Extract amount - look for numbers with optional currency
  const amountMatch = text.match(/(\d+(?:\.\d+)?)\s*(avax|inr|usd|eur|rupees?)?/i);
  const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;
  
  // Determine currency
  let currency = "AVAX";
  if (lowerText.includes("inr") || lowerText.includes("rupee")) currency = "INR";
  else if (lowerText.includes("usd") || lowerText.includes("dollar")) currency = "USD";
  else if (lowerText.includes("eur") || lowerText.includes("euro")) currency = "EUR";
  
  // Determine category
  let category = "other";
  if (/food|grocery|groceries|restaurant|meal|lunch|dinner|breakfast|eat|meat|vegetable/i.test(lowerText)) {
    category = "food";
  } else if (/transport|uber|lyft|taxi|bus|train|gas|fuel|petrol/i.test(lowerText)) {
    category = "transport";
  } else if (/electric|water|internet|phone|bill|utility/i.test(lowerText)) {
    category = "utilities";
  } else if (/movie|game|entertainment|netflix|spotify|concert/i.test(lowerText)) {
    category = "entertainment";
  } else if (/shop|buy|purchase|amazon|store/i.test(lowerText)) {
    category = "shopping";
  } else if (/doctor|medicine|hospital|health|pharmacy/i.test(lowerText)) {
    category = "health";
  } else if (/school|book|course|education|learn/i.test(lowerText)) {
    category = "education";
  }

  return {
    amount,
    currency,
    category,
    description: text,
    timestamp: new Date().toISOString(),
  };
};

// Merchant address mapping (for demo purposes)
const MERCHANT_ADDRESSES: Record<string, string> = {
  "meat shop": "0x742d35Cc6634C0532925a3b844Bc9e7595f7CC25",
  "grocery": "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
  "restaurant": "0xdD2FD4581271e230360230F9337D5c0430Bf44C0",
  "gas station": "0xbDA5747bFD65F08deb54cb465eB87D40e51B197E",
};

const getMerchantAddress = (text: string): { merchant: string; address: string } | null => {
  const lowerText = text.toLowerCase();
  for (const [merchant, address] of Object.entries(MERCHANT_ADDRESSES)) {
    if (lowerText.includes(merchant)) {
      return { merchant, address };
    }
  }
  return null;
};

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const processExpense = useCallback(async (text: string): Promise<{ expense: Expense; payment: Payment | null }> => {
    setIsProcessing(true);
    
    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const parsed = parseExpense(text);
      const expense: Expense = {
        id: generateId(),
        amount: parsed.amount || 0,
        currency: parsed.currency || "AVAX",
        category: parsed.category || "other",
        description: parsed.description || text,
        timestamp: parsed.timestamp || new Date().toISOString(),
      };
      
      setExpenses(prev => [expense, ...prev]);
      
      // Check if this is an AVAX payment to a known merchant
      let payment: Payment | null = null;
      if (expense.currency === "AVAX") {
        const merchantInfo = getMerchantAddress(text);
        if (merchantInfo) {
          payment = {
            id: generateId(),
            hash: `0x${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`,
            from: "0xYourWallet",
            to: merchantInfo.address,
            amount: expense.amount,
            merchant: merchantInfo.merchant,
            timestamp: new Date().toISOString(),
            status: "confirmed",
          };
          setPayments(prev => [payment!, ...prev]);
        }
      }
      
      return { expense, payment };
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const getTodayTotal = useCallback(() => {
    const today = new Date().toDateString();
    return expenses
      .filter(e => new Date(e.timestamp).toDateString() === today)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const clearExpenses = useCallback(() => {
    setExpenses([]);
    setPayments([]);
  }, []);

  return {
    expenses,
    payments,
    isProcessing,
    processExpense,
    getTodayTotal,
    clearExpenses,
  };
}
