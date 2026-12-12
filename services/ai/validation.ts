import { AIServiceError, AITransactionDraft } from "./types";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isValidDate = (value: string) => {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const nullableString = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : null;

const nullablePositiveNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
};

export const validateAITransactionDraft = (
  value: unknown,
  allowedCategories: readonly string[],
  walletNames: readonly string[],
): AITransactionDraft => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new AIServiceError("INVALID_RESPONSE", "AI returned an invalid result.");
  }

  const raw = value as Record<string, unknown>;
  const type = raw.type === "income" || raw.type === "expense" ? raw.type : null;
  const amount = nullablePositiveNumber(raw.amount);
  const rawDate = nullableString(raw.transactionDate);
  const transactionDate = rawDate && isValidDate(rawDate) ? rawDate : null;
  const rawCategory = nullableString(raw.category)?.toLowerCase() ?? null;
  const category =
    rawCategory && allowedCategories.includes(rawCategory) ? rawCategory : null;
  const proposedWallet = nullableString(raw.walletName);
  const walletName = proposedWallet
    ? walletNames.find(
        (name) => name.toLocaleLowerCase() === proposedWallet.toLocaleLowerCase(),
      ) ?? null
    : null;

  const questions = Array.isArray(raw.clarificationQuestions)
    ? raw.clarificationQuestions
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  if (!type) questions.push("Is this income or an expense?");
  if (!amount) questions.push("What is the transaction amount?");
  if (!transactionDate) questions.push("What is the transaction date?");
  if (!category) questions.push("Which category should be used?");
  if (!walletName) questions.push("Which wallet should be used?");

  return {
    type,
    amount,
    currency: raw.currency === "JPY" ? "JPY" : null,
    category,
    description: nullableString(raw.description),
    transactionDate,
    walletName,
    confidence: Math.min(1, Math.max(0, Number(raw.confidence) || 0)),
    requiresClarification: questions.length > 0,
    clarificationQuestions: [...new Set(questions)].slice(0, 5),
    merchantName: nullableString(raw.merchantName),
    subtotal: nullablePositiveNumber(raw.subtotal),
    tax: nullablePositiveNumber(raw.tax),
    items: Array.isArray(raw.items)
      ? raw.items.filter((item): item is string => typeof item === "string").slice(0, 20)
      : [],
  };
};

export const parseLocalDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};
