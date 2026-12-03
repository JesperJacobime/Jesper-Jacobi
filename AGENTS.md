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

- Blog posts live in Supabase `posts`; admin is the `user_roles` admin row (first signup auto-granted via trigger) — RLS enforces writes, so admin UI uses the browser client.
- Load the vitrine's Three.js renderer inside a browser effect and keep uploaded portrait/depth helpers separate; this avoids server-side WebGL execution and keeps photo changes local to the visitor.
- Vitrine portrait lives in the private `vitrine` bucket + singleton `vitrine_settings` row; visitors get it only via the `getVitrinePortraitUrl` server fn signing the current path — keeps the bucket from being publicly listable.
- Front-page Live Pulse reads `live_feed_posts` (public read, admin write); visitor votes/shares go only through the `increment_feed_metric` SECURITY DEFINER RPC, which whitelists counters — keeps anonymous voting without table write access.
- Live Pulse hot takes are generated in SQL (`publish_drama_post`) from `drama_hooks`/`drama_angles`; the 2h gate lives in SQL so anonymous page loads can trigger it without write access.
- Agent integrations use `@lovable.dev/mcp-js` at `/mcp` with Supabase OAuth and caller-scoped read-only tools; browser-local WebMCP registrations stay in their owning components so external agents retain existing authentication and permissions.
- The connection guide derives its MCP URL from the browser origin after hydration and uses a shared shell-escaping helper for Claude Code commands, so custom domains remain correct and copied commands stay safe.
