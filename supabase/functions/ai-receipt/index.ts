import { generateDraft } from "../_shared/gemini.ts";
import { handleOptions, json, requireUser, toErrorResponse } from "../_shared/http.ts";

Deno.serve(async (request) => {
  const options = handleOptions(request);
  if (options) return options;
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    await requireUser(request);
    const { image, context } = await request.json();
    if (
      !image || typeof image.base64 !== "string" || !image.base64 ||
      typeof image.mimeType !== "string" || !image.mimeType.startsWith("image/")
    ) {
      return json({ error: "A valid receipt image is required" }, 400);
    }
    if (image.base64.length > 12_000_000) {
      return json({ error: "Receipt image is too large" }, 413);
    }

    const prompt = `Read this receipt, prioritizing Japanese receipt conventions, and create one expense draft.
Current local date: ${context?.currentDate}
Time zone: ${context?.timeZone}
Allowed expense categories: ${JSON.stringify(context?.expenseCategories ?? [])}
Existing wallet names: ${JSON.stringify(context?.walletNames ?? [])}

Rules:
- Extract the final amount actually paid, not the subtotal. Never add tax to a tax-inclusive total.
- Keep subtotal and tax separately only when visible.
- Create exactly one transaction, never one transaction per item.
- Return null for an unreadable or missing total or receipt date; never use today's date as a fallback.
- Use only an allowed category; otherwise null.
- A receipt cannot prove the user's wallet, so walletName must be null.
- Use JPY only when the receipt shows yen, 円, ¥, or clearly Japanese currency context.
- Lower confidence for blurry, cropped, conflicting, or uncertain information.
- Ask for clarification when total or date cannot be read.
- Put the merchant name in both merchantName and description.
- Description must contain only the concise shop or merchant name, such as "AEON", "Uniqlo", or "7-Eleven".
- Do not include purchased item names or an item summary in description.`;

    return json(
      await generateDraft([
        { inlineData: { mimeType: image.mimeType, data: image.base64 } },
        { text: prompt },
      ]),
    );
  } catch (error) {
    return toErrorResponse(error);
  }
});
