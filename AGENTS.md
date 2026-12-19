<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Derive sitemap URLs from explicit route staticData.sitemap decisions; omit lastmod without authoritative page timestamps so discovery stays accurate as routes change.
- Keep canonical and page-specific search/social metadata in leaf route heads to prevent duplicate or cross-page signals.
- Keep the Journal's undated journey overview separate from its dated published-post archive; missing biographical dates must never become invented milestones.

- Application data, auth, storage and scheduled jobs live in Lovable Cloud; blog posts use `posts`, and admin access requires a manually assigned `user_roles` admin row — RLS enforces writes, so admin UI uses the browser client.
- Load the vitrine's Three.js renderer inside a browser effect and keep uploaded portrait/depth helpers separate; this avoids server-side WebGL execution and keeps photo changes local to the visitor.
- Vitrine portraits stay in the private bucket; the server function returns a same-origin image endpoint that checks the selected path on each uncached request, so replacing a portrait revokes previous endpoint URLs without exposing storage links.
- Front-page Live Pulse reads `live_feed_posts` (public read, admin write); visitor reactions go through the `recordFeedMetric` server function, which counts each hashed visitor once per post and metric via service-role-only `record_feed_metric`; publish RPCs are not executable by anon.
- Live Pulse runs as one SQL-only pg_cron job every two hours; retain its SQL time gate and advisory lock, without browser-triggered publishing or external HTTP cron. Persist generated publication timestamps at minute precision so subsecond scheduler jitter cannot skip the next slot.
- Pulse distribution uses public caller-scoped reads, individual `/pulse/$slug` pages and RSS; sitemap enumeration paginates and validates those URLs against route decisions, and sharing counts only completed native shares or copies.
- PulsePostCard uses shared pulse-paper/ink/caption tokens for its reading band; keep actions on the dark surface so reading contrast is consistent across homepage and detail views.
- Keep the uploaded quote vocabulary and five formats in the SQL quote generator as well as the TypeScript helper; the same SQL job persists the first quote of each UTC day, avoiding paid AI and an extra scheduler.
- Agent integrations use `@lovable.dev/mcp-js` at `/mcp` with Supabase OAuth and caller-scoped read-only tools; browser-local WebMCP registrations stay in their owning components so external agents retain existing authentication and permissions.
- The connection guide derives its MCP URL from the browser origin after hydration and uses a shared shell-escaping helper for Claude Code commands, so custom domains remain correct and copied commands stay safe.
- RSS publishing requires authenticated administrator verification and writes through the caller-scoped client; anonymous visits retain the database-gated template publisher instead of privileged news writes.
- Platinum Editorial redesign: primary nav is exactly Home/Music/Hack/Ventures/Playbook/About (Header NAV), Live/Lab/Contact are SECONDARY; /blog, /jesper-jacobi, /hack URLs stay so search rankings survive label renames.
- Contact form writes to `contact_messages` (anon insert-only, admin read) through the browser client; validation lives in src/lib/contact.ts so the form and tests share one rule.
- Venture statuses live in src/lib/ventures.ts and must reflect the owner's confirmed status, never "Live" by assumption.
- Homepage hero uses GalleryGlassBox loaded client-only via GlassBoxSlot and public showroom_settings; only admins upload through AvatarStudio, avoiding public editing and missing default-model requests.
- Avatar Studio stores private projects/configuration and reference photos separately from public showroom_settings; anonymous visitors receive only the currently selected GLB through the server's short-lived signed URL, keeping photos and drafts private.
- Avatar Studio uses existing admin login, RLS and authenticated caller-scoped server mutations; never use a VITE owner key or browser-stored key for authorization.
- Persist known garment groups by name and other layers by deterministic scene-node paths rather than Three.js UUIDs; this preserves outfit visibility across reloads and prevents jacket/coat overlap.
- The uploaded AvatarEngine generates a procedural humanoid, not a photoreal scan; PhotoTo3DScanner runs MediaPipe locally and applies a face texture plus estimated proportions, while Save stores the complete GLB and private scan metadata.
- Jesper's Brain chat (`askBrain`, `src/lib/brain.ts`) requires sign-in, enforces the per-account daily limit from `brain_messages`, and builds its prompt only from admin-only `brain_entries` plus public essays and takes via `@lovable.dev/ai-gateway`; this keeps AI usage bounded and answers grounded.
- Jesper's principles and the Contact collaboration rules live once in `src/lib/principles.ts` (first person, his own rules, never universal advice) and are rendered by `Principles`; the brain's knowledge entry mirrors that wording so site and chat stay consistent.
- Outgoing inserts receive the owner's standing approval through database triggers; deliveries exist only for enabled channels, manual retry approval remains admin-only, and cancellation/scheduling are preserved. This avoids page-dependent approval without connecting a sender.
- The Content Studio (`src/lib/contentStudio.ts`, `/content-studio`) is a static, unlinked, noindex preview with no database, AI or publishing; its portrait is a configurable `StudioImage` that stays null rather than using a stand-in face.
