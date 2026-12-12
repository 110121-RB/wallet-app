import { supabase } from "@/config/supabase";
import { AIParseContext, AIServiceError, ReceiptImage } from "../types";

const invoke = async (
  functionName: "ai-transaction" | "ai-receipt",
  body: Record<string, unknown>,
) => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new AIServiceError("TIMEOUT", "Gemini took too long to respond.")),
      25_000,
    );
  });

  const request = supabase.functions.invoke(functionName, { body });

  try {
    const { data, error } = await Promise.race([request, timeout]);
    if (error) {
      throw new AIServiceError(
        "PROVIDER_ERROR",
        error.message || "Gemini request failed.",
      );
    }
    return data;
  } catch (error) {
    if (error instanceof AIServiceError) throw error;
    throw new AIServiceError(
      "NETWORK",
      error instanceof Error ? error.message : "Unable to reach Gemini.",
    );
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
};

export const geminiProvider = {
  parseTransaction: (text: string, context: AIParseContext) =>
    invoke("ai-transaction", { text, context }),
  scanReceipt: (image: ReceiptImage, context: AIParseContext) =>
    invoke("ai-receipt", { image, context }),
};
