import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const STATUSES = ["draft", "approved", "scheduled", "sent", "failed", "cancelled"] as const;
type Status = (typeof STATUSES)[number];
const PAGE = 30;
const pill = "rounded-full border border-border px-3 py-1 hover:border-primary disabled:opacity-50";

async function loadQueue(status: Status) {
  const [queue, accounts] = await Promise.all([
    supabase.from("content_queue")
      .select("id,source_type,body,link_url,status,scheduled_for,created_at,content_deliveries(platform,status,attempts,last_error,external_url)", { count: "exact" })
      .eq("status", status).order("created_at", { ascending: false }).order("id").limit(PAGE),
    supabase.from("social_accounts").select("platform,handle,enabled").order("platform"),
  ]);
  if (queue.error) throw queue.error;
  if (accounts.error) throw accounts.error;
  return { items: queue.data, total: queue.count ?? queue.data.length, accounts: accounts.data };
}

/** Admin review list for outgoing posts (RLS: admins only). Approving never sends by itself. */
export function ContentQueueAdmin() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<Status>("approved");
  const [when, setWhen] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const q = useQuery({ queryKey: ["content_queue", status], queryFn: () => loadQueue(status) });
  const refresh = () => qc.invalidateQueries({ queryKey: ["content_queue"] });
  const connected = (q.data?.accounts ?? []).filter((a) => a.enabled);

  async function run(id: string, action: () => PromiseLike<{ error: { message: string } | null }>, done: string) {
    setBusy(id);
    const { error } = await action();
    setBusy(null);
    if (error) return void toast.error(error.message);
    toast.success(done);
    void refresh();
  }
  const approve = (id: string) => {
    const at = when[id] ? new Date(when[id]).toISOString() : undefined;
    return run(id, () => supabase.rpc("approve_content", at ? { _id: id, _scheduled_for: at } : { _id: id }), at ? "Scheduled" : "Approved");
  };
  const cancel = (id: string) => run(id, () => supabase.from("content_queue").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", id), "Cancelled");

  return (
    <section className="mt-8 rounded-xl border border-border bg-card p-5 text-card-foreground">
      <h2 className="font-display text-lg font-medium">Outgoing queue</h2>
      <p className="mt-1 max-w-xl text-xs text-muted-foreground">Auto approval is on for every published essay and Live Pulse take, including AI-written content. Approved does not mean sent: nothing leaves the site while channels are off, and social delivery is not connected yet.</p>
      <p className="mt-3 text-xs text-muted-foreground">
        Channels: {(q.data?.accounts ?? []).map((a) => `${a.platform} — ${a.enabled ? "on" : "not connected"}`).join(" · ") || "…"}
      </p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {STATUSES.map((s) => (
          <button key={s} type="button" aria-pressed={s === status} onClick={() => setStatus(s)} className={`${pill} capitalize ${s === status ? "border-primary text-foreground" : "text-muted-foreground"}`}>{s}</button>
        ))}
      </div>
      <div className="mt-4 divide-y divide-border">
        {q.isPending && <p className="py-3 text-sm text-muted-foreground">Loading…</p>}
        {q.isError && <p className="py-3 text-sm text-destructive">Couldn't load the queue.</p>}
        {q.data && q.data.items.length === 0 && <p className="py-3 text-sm text-muted-foreground">Nothing with this status.</p>}
        {q.data?.items.map((item) => (
          <div key={item.id} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
            <div className="min-w-0">
              <p className="text-[11px] tracking-[0.2em] text-muted-foreground">{item.source_type.toUpperCase()} · {new Date(item.created_at).toLocaleString()}{item.scheduled_for ? ` · PLANNED ${new Date(item.scheduled_for).toLocaleString()}` : ""}</p>
              <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm">{item.body}</p>
              {item.link_url && <a href={item.link_url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-muted-foreground underline">{item.link_url}</a>}
              {item.content_deliveries.map((d) => (
                <p key={d.platform} className="mt-1 text-xs text-muted-foreground">{d.platform}: {d.status} · {d.attempts} attempts{d.last_error ? ` · ${d.last_error}` : ""}</p>
              ))}
              {item.status === "approved" && connected.length === 0 && <p className="mt-1 text-xs text-muted-foreground">Approved. Waiting here because no channel is connected.</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {(item.status === "draft" || item.status === "failed" || item.status === "cancelled") && (
                <>
                  <label className="text-muted-foreground">Send at (optional)
                    <input type="datetime-local" value={when[item.id] ?? ""} onChange={(e) => setWhen({ ...when, [item.id]: e.target.value })} className="ml-2 rounded-md border border-border bg-background px-2 py-1" />
                  </label>
                  <button type="button" disabled={busy === item.id} onClick={() => void approve(item.id)} className={pill}>{when[item.id] ? "Schedule" : "Approve"}</button>
                </>
              )}
              {item.status !== "cancelled" && item.status !== "sent" && <button type="button" disabled={busy === item.id} onClick={() => void cancel(item.id)} className={`${pill} text-destructive`}>Cancel</button>}
            </div>
          </div>
        ))}
      </div>
      {q.data && q.data.total > q.data.items.length && <p className="mt-3 text-xs text-muted-foreground">Showing the newest {q.data.items.length} of {q.data.total}.</p>}
    </section>
  );
}
