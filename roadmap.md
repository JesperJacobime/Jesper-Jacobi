# Roadmap

- [x] Google Search Console — jesperjacobi.com verified as owner (META tag live), property added and sitemap.xml submitted. Indexing takes Google days; article/Pulse URLs join the sitemap when Cloud resumes.

- [x] SEO discovery improvements — structured data on ten public pages and corrected heading hierarchy; browser-verified server-rendered data, canonical URLs and preserved homepage image. All 79 tests pass.
- [x] Sitemap stays available when content reads fail (serves the static pages, short cache); article and Pulse URLs return to it once Cloud resumes.
- [x] Speed pass — homepage photo 2.8 MB → 103 KB and logo 368 KB → 3 KB (same artwork, WebP), reserved logo size, lazy below-fold images, font preconnect; browser-verified at 1280 and 390 px, 79 tests pass.

- [x] Homepage refresh — creative focus bar, click-to-load Spotify player, stronger venture cards and a single prominent Live Pulse section; browser-verified at 1280 and 390 px. Hero photo, routes and automation preserved.

- [x] Standing auto approval — automatically approve outgoing posts, including AI-written content; generated Journal essays publish on generation and takes join the existing two-hour queue. Channels remain off; tests cover automatic save and failure recovery.

## Master Map merge (approved plan: .lovable/plan/master-map-digital-brain-engine-merge-plan-2026-12-15.md; each phase needs the owner's go-ahead)
- [x] Phase 1 — principles block on Journal and About, sub-links under Hack and Lab, collaboration rules on Contact; browser-checked at 1280 and 390 px.
- [ ] Phase 2 — Home 25/50/25 layout with live ticker and daily vibe from existing data.
- [ ] Phase 3 — content sections (Music tracks, Hack, Ventures, About manifesto/EPK) — waits on the owner's facts: track status, ClickConstrua and Jacobi Media status, 37 vs 30+ countries, manifesto/EPK text.
- [ ] Phase 4 — Lab quote generator section and rule-based red-flag simulator.
- [ ] Phase 5 — outgoing queue: database queue, automatic drafts from essays and takes, admin-only approval and the Admin review list are built (review list not yet tried signed in — needs an administrator account). Still open: share-image composer and the sender with retries, which wait on phase 6 credentials.
- [x] REAL OVER IMAGE Content Studio v1: static 8-card library in src/lib/contentStudio.ts, unlinked noindex preview at /content-studio, unit tests; no database, AI or publishing. Portrait stays unset until the owner supplies one.
- [ ] Phase 6–7 — Bluesky, then Threads and Instagram — each waits on the owner's credentials and approval.


- [ ] Jesper's Brain: signed-in visitor chat, admin-managed knowledge, AI-generated Live Pulse takes queued for the two-hour publisher, and Journal drafts for owner approval. Verify and save; additional knowledge awaits the owner's file.

- [ ] Publish four original English Journal essays with distinct editorial cover images; make each manageable in Admin and discoverable through the public Journal.

- [x] Keep the mini Journal journey as a short introduction before the uploaded five-period biography, ongoing chapter links and published article archive.

- [x] Measured 14-day requested credits and database health, inspected queries/indexes/schedules, consolidated redundant read policies, narrowed feed/Journal reads, and coalesced Live Pulse refreshes; identical browser flow dropped from 9 to 2 Pulse reads, public voting and all 56 tests pass.
- [x] Enable Lovable Cloud; restore application schema, seed content, private storage, email auth, Live Pulse scheduling and managed OAuth; 56 tests pass.
- [x] Run Live Pulse autonomously every two hours in PostgreSQL, without X or an external HTTP cron; verified active schedule and transactional publication tests.
- [x] Add native sharing, individual Pulse pages, RSS and public sitemap discovery; verified real votes, copied permalink, RSS, sitemap, missing-page handling and 951px/390px layouts.
- [x] Integrate the uploaded no-paid-AI quote algorithm into the scheduled Pulse, keeping quotes and vocabulary in the database; all 56 tests pass.

- [x] Integrate Avatar Studio into admin, persist models/photos/outfits/settings and connect the published model to the homepage.
- [x] Connect the uploaded AvatarEngine and PhotoTo3DScanner; browser-tested generation, garment exclusivity, proportions, GLB export and no-face detection.
- [ ] Verify admin upload → save → publish → reload through the signed-in UI — blocked until the owner creates an account in Lovable Cloud and receives an administrator role.

- [x] Rebuild homepage (map hero + feed grid)
- [x] Hero with slider on homepage
- [x] Pages: Hack, Travel, Music, Jesper Jacobi
- [ ] Enable Stripe payments (cancelled approval — re-run after pages)
- [ ] Connect Travel search to paid hotel reservations — blocked on a real booking supplier and Stripe setup approval; current offers are simulated and must not be charged as confirmed stays.
- [x] Music page: studio hero, 2 side banners + 1 middle banner, streaming links

- [x] SEO: router-derived sitemap, canonical URLs and search-focused music metadata; verified public XML, all six page heads and music navigation.
- [x] Brand logo (gold JJ on dark) in header, footer and browser tab icon; both header and footer logo click through to the homepage.

- [x] Blog + admin login (/admin, /blog) — administrator roles are assigned manually
- [x] Live Pulse in English; hot-take hooks/angles stored in DB, 2-hour publishing gate
- [x] Add agent integrations (MCP) with OAuth-protected read tools and browser-local companion tools
- [ ] Publish to activate Supabase OAuth and run the hosted end-to-end consent test — waiting for the owner to publish this revision
- [x] Add an assistant connection guide with copyable URL, client-specific connect and refresh steps, and a footer link.
- [x] Fix selected portrait link and news publisher security findings; keep other findings unchanged.
