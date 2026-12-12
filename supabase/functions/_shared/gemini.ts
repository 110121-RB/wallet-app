const draftSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    type: { type: ["string", "null"], enum: ["income", "expense", null] },
    amount: { type: ["number", "null"], exclusiveMinimum: 0 },
    currency: { type: ["string", "null"], enum: ["JPY", null] },
    category: { type: ["string", "null"] },
    description: { type: ["string", "null"] },
    transactionDate: { type: ["string", "null"] },
    walletName: { type: ["string", "null"] },
    confidence: { type: "number", minimum: 0, maximum: 1 },
    requiresClarification: { type: "boolean" },
    clarificationQuestions: { type: "array", items: { type: "string" } },
    merchantName: { type: ["string", "null"] },
    subtotal: { type: ["number", "null"] },
    tax: { type: ["number", "null"] },
    items: { type: "array", items: { type: "string" } },
  },
  required: [
    "type", "amount", "currency", "category", "description",
    "transactionDate", "walletName", "confidence", "requiresClarification",
    "clarificationQuestions", "merchantName", "subtotal", "tax", "items",
  ],
};

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

export const generateDraft = async (parts: Part[]) => {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");
  const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 22_000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
            responseJsonSchema: draftSchema,
          },
        }),
      },
    );

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload?.error?.message || `Gemini returned ${response.status}`);
    }
    const text = payload?.candidates?.[0]?.content?.parts?.find(
      (part: { text?: string }) => typeof part.text === "string",
    )?.text;
    if (!text) throw new Error("Gemini returned an empty response");
    return JSON.parse(text);
  } finally {
    clearTimeout(timeout);
  }
};
