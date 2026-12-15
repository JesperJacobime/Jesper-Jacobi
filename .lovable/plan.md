# Master Map & Digital Brain Engine — merge plan

Nothing is edited until you approve. I could not open the master map image itself (it is not among the uploaded files), so this plan follows your written description of it. If the image shows anything not in your text, upload it again and I will adjust.

## 1. Current app audit (verified in code and database)

**Backend:** Lovable Cloud (one database serving both preview and jesperjacobi.com). No external database. No new database is needed and none will be created.

**Pages that exist today**

| URL | What it is |
|---|---|
| `/` | Home: hero with 3D glass vitrine, ventures, Live Pulse box, Live box, latest essays, feed grid |
| `/music` | Spotify player, streaming links, release signup (not connected), feed |
| `/hack` | Interactive terminal (JESPER JACOBI v2026.4) + feed cards |
| `/ventures` | Jacobi Music, Ticketpass.me, Travel projects |
| `/blog`, `/blog/$slug` | Journal: mini journey, five-period timeline, 4 published essays |
| `/jesper-jacobi` | About |
| `/live` | Live feed + Jesper's Brain chat (signed-in only) |
| `/lab` | Beat Catcher game teaser, link to Showroom |
| `/contact` | Contact form saved to inbox |
| `/travel` | Sample hotel search + AI concierge (signed-in only; no real booking) |
| `/game`, `/showroom`, `/pulse/$slug` | Arcade, avatar wardrobe, individual takes |
| `/admin`, `/connect`, `/mcp`, RSS, sitemap | Admin, assistant connection, feeds |

**Menu today:** Home, Music, Hack, Ventures, Journal, About + Live, Lab, Contact. This already equals your nine menus.

**Database:** 18 tables, all access-protected. 87 Live Pulse takes, 4 essays, 12 brain knowledge entries, 0 queued takes, 0 contact messages, **0 administrator accounts**.

**Automation today:** one scheduled database job every two hours publishes Live Pulse (queued brain takes first, otherwise the no-AI quote generator, once per day a daily quote). The deterministic quote generator already exists in both the site code and the database.

**Not found in the project**
- No world map (the early map hero was replaced by the glass vitrine).
- No social publishing of any kind. No Bluesky, Threads or Instagram credentials are stored. Your workspace has a Meta *ads* connection, which is not the same as publishing permission.
- The database cannot make outgoing web calls on its own (only the scheduler is enabled), so social sending must run in the site's server code.
- Missing content: Nordcross, Dopamine, Wiseman (only Fabiana and American Girl appear), ClickConstrua, Jacobi Media, manifesto, EPK, Boundaries Matrix, red-flag simulator, a Lab page for the quote generator. Journal says "30+ countries"; your map says 37.

## 2. Mapping into the nine menus

No URL changes, no new top-level menu items, nothing removed.

| Menu | URL (kept) | Existing features kept | Added from the master map |
|---|---|---|---|
| 01 Home | `/` | Vitrine avatar, Live Pulse, ventures, essays, feed | 25/50/25 layout on desktop (left: daily vibe + menu cues, centre: avatar, right: live ticker); stacked on mobile |
| 02 Music | `/music` | Spotify player, streaming links | Track list (Nordcross, American Girl, Dopamine, Wiseman, Fabiana) and studio logs |
| 03 Hack | `/hack` | Terminal, feed | Sections: code architecture, zero-cost AI, travel hacking (links to `/travel`), countries |
| 04 Ventures | `/ventures` | Jacobi Music, Ticketpass.me, travel | ClickConstrua, Jacobi Media |
| 05 Journal | `/blog` | Timeline, essays | Boundaries Matrix (the six principles), essay topic filters |
| 06 About | `/jesper-jacobi` | Current bio | Manifesto, Aalborg ↔ Belo Horizonte timeline, EPK section |
| 07 Live | `/live` | Feed, brain chat, takes | Active builds, direct status feed (admin-written, real entries only) |
| 08 Lab | `/lab` | Game, Showroom links | Quote generator page section, red-flag simulator |
| 09 Contact | `/contact` | Form + inbox | Collaboration rules shown before the form |

Pages outside the nine stay reachable as sub-pages: Travel under Hack (and footer), Game and Showroom under Lab, single takes under Live, Admin/Connect unchanged.

**Principles:** written once as "Jesper's principles" in first person (owned systems over gatekeepers; change the people, not the vibe; challenge premises with facts and confidence, never harassment; time is non-refundable; Silent Exit; #RealOverImage — "Hello, My Name is Human"). Shown in Journal and About, and added to the brain's knowledge so chat and drafts use the same wording. Not phrased as advice to others.

## 3. Proposed database additions and jobs

Existing tables and the two-hour Live Pulse job stay exactly as they are.

**New tables (administrator-only access)**
- `social_accounts` — one row per platform: handle, enabled, last check result. No tokens stored here.
- `content_queue` — an outgoing post: source (take, essay, quote or manual), text, link, image, status (draft → approved → scheduled → sent / failed / cancelled), planned time, who approved and when.
- `content_deliveries` — one row per post and platform: status, attempts, next retry time, link to the published post, last error.
- `delivery_logs` — one line per attempt with result and a short error excerpt (never tokens).
- `status_updates` — short admin-written entries for "active builds" on Live.
- Storage folder for share images (public, because Instagram must fetch the image from a public address).

**Automatic steps**
- When an essay is published or a take goes live, the database adds a **draft** to the queue. Nothing is sent.
- Approving in Admin sends immediately from the site's server.
- One hourly check (24 runs a day) handles planned times and retries (max 3 attempts, growing delay). It only stays switched on while something is waiting, so the database is not kept awake for nothing.

**Share images:** composed in the Admin browser with Canvas from fixed templates (obsidian background, JESPER JACOBI wordmark, quote text, optional avatar/logo overlay), previewed, then saved. This needs no extra service. A separate Cloudflare Worker is not needed: the site's own server can render images later if you want fully hands-off cards. "Avatar Press Lock Overlay" is treated as the avatar/logo lock-up layer on the card — tell me if it means something else.

**Optional ideas (not built unless you ask):** topic-filtered Live Pulse on each menu page; LinkedIn as a fourth channel.

## 4. Integration and credential checklist

| Channel | You must provide | Approval needed | Known limits (check current provider docs) |
|---|---|---|---|
| Website | Nothing | — | Already live |
| Bluesky | Handle + App Password | None | 300 characters, small images, generous hourly limit |
| Threads | Meta developer app, Threads user ID, long-lived token | Works for your own account as app tester; wider use needs Meta review | 500 characters, about 250 posts a day, token expires after ~60 days and must be renewed |
| Instagram | Professional account, Meta app, Instagram user ID, long-lived token | Content-publishing permission; Meta review for live mode | Image required, must be a public JPEG, about 100 posts a day (lower for some accounts), ~60-day token |

All keys are entered in the secure Secrets field, never in chat or code. Each channel stays "Not connected" in Admin until its key is present and a test check passes.

## 5. Security, cost and limitations

- **Blocker:** there is no administrator account. You must sign up at `/admin` and tell me the email so the role can be assigned, otherwise the queue cannot be used.
- Leaked-password protection is still off (your setting to switch on).
- Sending runs only on the server, only for administrators, and the hourly check verifies its caller. X stays out, as you decided.
- Manual review is the default. Auto-publish per channel is a later, explicit switch — off until you turn it on.
- No Make.com, n8n or new subscriptions. Social APIs are free at this volume, but Meta approval can take days to weeks and can be refused.
- Costs that do exist: Lovable Cloud usage (database, storage, the hourly check while active) and AI usage for the existing brain chat and draft writer, which run only when a person triggers them. Quotes stay AI-free.
- No invented numbers: tickers and counters show only real database values; empty sections say so. Track status, venture status and "37 countries" need your confirmation before they are shown.
- Travel bookings and the release email signup remain unconnected, as today.

## 6. Phases (each small, separately approved)

1. **Structure:** sub-links under Hack and Lab, principles block, Contact rules. No database change.
2. **Home 25/50/25:** layout, live ticker and daily vibe from existing data.
3. **Content sections:** Music, Hack, Ventures, About, Journal — using only facts you confirm.
4. **Lab tools:** quote generator section and red-flag simulator (rule-based, no AI).
5. **Queue and Admin:** new tables, draft creation, review screen, share-image composer, logs. No sending.
6. **Bluesky** sending, tested with one real approved post.
7. **Threads**, then **Instagram**, each when its approval and key exist.

**Risks:** Home layout change could affect the vitrine on small screens (tested at phone width before saving); Meta approval and token expiry are outside our control; wrong facts on public pages if content is added before you confirm it; the queue is unusable until an administrator exists.

**I need from you before phase 3:** track list status (released / in progress), status text for ClickConstrua and Jacobi Media, 37 vs 30+ countries, manifesto and EPK text or permission for me to draft them for your review.
