export type AIProvider = "gemini";

export type AITransactionKind = "income" | "expense";

export type AITransactionDraft = {
  type: AITransactionKind | null;
  amount: number | null;
  currency: "JPY" | null;
  category: string | null;
  description: string | null;
  transactionDate: string | null;
  walletName: string | null;
  confidence: number;
  requiresClarification: boolean;
  clarificationQuestions: string[];
  merchantName?: string | null;
  subtotal?: number | null;
  tax?: number | null;
  items?: string[];
};

export type AIParseContext = {
  currentDate: string;
  timeZone: string;
  walletNames: string[];
  incomeCategories: string[];
  expenseCategories: string[];
};

export type ReceiptImage = {
  base64: string;
  mimeType: string;
};

export type AIServiceErrorCode =
  | "AUTH_REQUIRED"
  | "INVALID_RESPONSE"
  | "NETWORK"
  | "TIMEOUT"
  | "PROVIDER_ERROR";

export class AIServiceError extends Error {
  constructor(
    public code: AIServiceErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AIServiceError";
  }
}
