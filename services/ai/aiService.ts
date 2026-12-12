import { geminiProvider } from "./providers/geminiProvider";
import { AIParseContext, AITransactionDraft, ReceiptImage } from "./types";
import { validateAITransactionDraft } from "./validation";

const validate = (value: unknown, context: AIParseContext) =>
  validateAITransactionDraft(value, [
    ...context.incomeCategories,
    ...context.expenseCategories,
  ], context.walletNames);

export const parseQuickEntry = async (
  text: string,
  context: AIParseContext,
): Promise<AITransactionDraft> => {
  const result = await geminiProvider.parseTransaction(text.trim(), context);
  return validate(result, context);
};

export const scanReceipt = async (
  image: ReceiptImage,
  context: AIParseContext,
): Promise<AITransactionDraft> => {
  const result = await geminiProvider.scanReceipt(image, context);
  return validate(result, context);
};
