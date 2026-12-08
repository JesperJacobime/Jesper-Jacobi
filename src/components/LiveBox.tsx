import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Radio } from "lucide-react";
import { fetchLatestFeedPost } from "@/lib/auto-engine";

export function LiveBox() {
  const q = useQuery({ queryKey: ["feed_posts", "latest"], queryFn: fetchLatestFeedPost });
  const latest = q.data;
  return (
    <section className="mx-auto max-w-6xl px-6 pt-8">
      <Link to="/live" className="group flex flex-col gap-4 rounded-2xl border border-neon-pink/40 bg-night p-6 text-night-foreground transition hover:border-neon-pink md:flex-row md:items-center md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-neon-pink"><Radio className="h-4 w-4" /> LIVE FEED & CHAT</p>
          <p className="mt-1 font-display text-2xl font-black">{latest?.title ?? "Fresh drops, every few hours"}</p>
          <p className="line-clamp-2 max-w-xl text-sm opacity-70">{latest?.content ?? "Studio notes, tips and travel diaries — plus an instant chat."}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-neon-pink px-5 py-2.5 text-sm font-bold text-night-foreground">Open Live <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
      </Link>
    </section>
  );
}
