import { generateDraft } from "../_shared/gemini.ts";
import { handleOptions, json, requireUser, toErrorResponse } from "../_shared/http.ts";

Deno.serve(async (request) => {
  const options = handleOptions(request);
  if (options) return options;
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    await requireUser(request);
    const { text, context } = await request.json();
    if (typeof text !== "string" || !text.trim() || text.length > 1000) {
      return json({ error: "A transaction description is required" }, 400);
    }

    const prompt = `Parse exactly one personal-finance transaction from the user's text.
User text: ${JSON.stringify(text.trim())}
Current local date: ${context?.currentDate}
Time zone: ${context?.timeZone}
Allowed income categories: ${JSON.stringify(context?.incomeCategories ?? [])}
Allowed expense categories: ${JSON.stringify(context?.expenseCategories ?? [])}
Existing wallet names: ${JSON.stringify(context?.walletNames ?? [])}

Rules:
- Return null for missing or ambiguous amount, date, type, currency, category, or wallet.
- Resolve explicit relative dates such as today/yesterday using the supplied current date.
- Never infer a date when the user gave no date expression.
- Never invent a category. Use only an allowed category, otherwise null.
- Never invent or approximately match a wallet. Use an existing wallet name only when explicit.
- Amount is a positive absolute value. Do not include currency symbols.
- Use JPY only when yen/JPY/円 is stated or clearly established by the text; otherwise null.
- Set requiresClarification and concise questions for essential missing information.
- Preserve a useful merchant or purpose in description.
- Receipt-only fields must be null or empty arrays.`;

    return json(await generateDraft([{ text: prompt }]));
  } catch (error) {
    return toErrorResponse(error);
  }
});
