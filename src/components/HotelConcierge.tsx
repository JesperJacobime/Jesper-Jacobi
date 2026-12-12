import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, MapPin } from "lucide-react";
import { recommendHotels, type HotelRecommendation } from "@/lib/hotel-recommend.functions";
import { VisitorSignIn } from "@/components/VisitorSignIn";
import { useSessionUser } from "@/hooks/use-session";
import { HOTEL_OFFERS, formatRate } from "@/lib/hotels";

export function HotelConcierge() {
  const recommend = useServerFn(recommendHotels);
  const user = useSessionUser();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<HotelRecommendation | null>(null);

  async function submit() {
    if (text.trim().length < 5 || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const r = await recommend({ data: { request: text } });
      if (r.error) setError(r.error);
      else setResult(r);
    } catch {
      setError("Something went wrong. Please sign in and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-6 pb-10">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
        <p className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">
          <Sparkles className="h-4 w-4" /> AI CONCIERGE
        </p>
        <h2 className="mt-2 font-display text-2xl font-black md:text-3xl">Tell us about your trip</h2>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          Describe where you're going, your dates and what you like — we'll pick the best matches from our member rates.
        </p>
        <textarea
          className="mt-5 min-h-28 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-neon-cyan"
          placeholder="e.g. Rio, Dec 12–15, 2 people, quiet boutique place with breakfast, close to nature"
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          onClick={submit}
          disabled={!user || loading || text.trim().length < 5}
          className="rounded-lg bg-neon-cyan px-6 py-2.5 font-display text-sm font-extrabold tracking-widest text-night-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "FINDING MATCHES…" : "RECOMMEND HOTELS"}
        </button>
        <VisitorSignIn reason="Sign in to get AI hotel recommendations from the concierge." />
        {user === null && <span className="text-xs text-muted-foreground">Sign in to use the AI concierge.</span>}
        </div>
        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
      </div>

      {result && (
        <div className="mt-8">
          {result.summary && <p className="text-sm text-muted-foreground">{result.summary}</p>}
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.recommendations.map((r) => {
              const h = HOTEL_OFFERS.find((o) => o.id === r.hotelId);
              if (!h) return null;
              return (
                <article key={h.id} className="rounded-xl border border-neon-cyan/40 bg-card p-5 shadow-sm">
                  <h3 className="font-bold">{h.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {h.neighborhood}, {h.destination}
                  </p>
                  <p className="mt-3 text-sm">{r.reason}</p>
                  <p className="mt-4 font-display text-xl font-black text-neon-pink">
                    {formatRate(h.netNightly, h.currency)}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">/night member rate</span>
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
