import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { HOTEL_OFFERS, formatRate } from "@/lib/hotels";

const InputSchema = z.object({
  request: z.string().trim().min(5).max(1000),
});

const RecSchema = z.object({
  recommendations: z.array(z.object({ hotelId: z.string(), reason: z.string() })),
  summary: z.string(),
});

export type HotelRecommendation = z.infer<typeof RecSchema>;

export const recommendHotels = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<HotelRecommendation & { error?: string }> => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { recommendations: [], summary: "", error: "AI is not configured." };

    const { createOpenAI } = await import("@ai-sdk/openai");
    const { streamText, Output } = await import("ai");

    let runId: string | undefined;
    const openai = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: async (input, init) => {
        const headers = new Headers(init?.headers);
        if (runId) headers.set("X-Lovable-AIG-Run-ID", runId);
        const res = await fetch(input, { ...init, headers });
        runId ??= res.headers.get("X-Lovable-AIG-Run-ID") ?? undefined;
        return res;
      },
    });

    const offers = HOTEL_OFFERS.filter((h) => h.available).map((h) => ({
      id: h.id,
      name: h.name,
      destination: h.destination,
      neighborhood: h.neighborhood,
      stars: h.stars,
      room: h.room,
      maxGuests: h.maxGuests,
      memberNightly: formatRate(h.netNightly, h.currency),
      publicNightly: formatRate(h.publicNightly, h.currency),
    }));

    try {
      const result = streamText({
        model: openai.responses("openai/gpt-6-astra"),
        maxRetries: 0,
        output: Output.object({ schema: RecSchema }),
        system:
          "You are a hotel concierge. Recommend up to 3 hotels ONLY from the provided offers that best match the traveler. Use exact hotel ids. Give a short, friendly reason per hotel (max 2 sentences). If nothing fits well, return an empty list and explain in the summary. Keep the summary to 1-2 sentences.",
        prompt: `Available offers:\n${JSON.stringify(offers)}\n\nTraveler request:\n${data.request}`,
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            reasoningSummary: "auto",
            store: false,
            include: ["reasoning.encrypted_content"],
          },
        },
      });
      const out = await result.output;
      const ids = new Set(offers.map((o) => o.id));
      return { ...out, recommendations: out.recommendations.filter((r) => ids.has(r.hotelId)).slice(0, 3) };
    } catch (e) {
      console.error("recommendHotels failed", e);
      const status = (e as { statusCode?: number })?.statusCode;
      const msg =
        status === 429 ? "Too many requests right now — please try again in a moment."
        : status === 402 ? "AI credits have run out for this app."
        : "We couldn't get recommendations right now. Please try again.";
      return { recommendations: [], summary: "", error: msg };
    }
  });
