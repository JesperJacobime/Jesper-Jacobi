# Platinum Editorial redesign — jesperjacobi.com

## 1. Audit (what exists today)
- Stack: TanStack Start (React, file routes), Tailwind v4, your own Supabase (sign-in, data, private storage).
- Pages: Home (glass vitrine gallery, Live Pulse, Live box, feed grid), Music (Spotify player, streaming buttons, signup form that does not yet save emails), Hack (Jesper Jacobi OS terminal + Code/Guide feed), Travel (sample hotel search + AI concierge, no real booking), Blog + post pages, Live (auto-feed + auto-chat), Game (Beat Catcher), Jesper Jacobi (about), Connect (assistant guide), Admin.
- Integrations to keep untouched: Supabase posts/roles, Live Pulse + voting + 2h take publisher, auto-chat, news publisher (admin only), vitrine portrait, MCP at /mcp with OAuth, sitemap, SEO heads.

## 2. Navigation
```text
Primary:   HOME | MUSIC | HACK | VENTURES | JOURNAL | ABOUT
              /     /music  /hack  /ventures  /blog    /jesper-jacobi
Secondary: LIVE (pulse icon) · LAB (/lab, game inside) · CONTACT (/contact)
Footer:    all of the above + Connect an assistant
```
- /game stays working as a permanent redirect to /lab/beat-catcher (or kept as-is and linked from Lab — see risks).
- /travel stays, linked from Ventures → Travel projects.

## 3. Design system
- Colors: Titanium Black #101114 background, Obsidian #17191D surfaces, Graphite #34383E borders, Cool Grey #858B93 muted text, Pure Silver #AEB4BC and Soft Platinum #D5D8DC accents, Apple White #F5F5F2 text. Pink and neon cyan tokens retired.
- Type: Inter Tight (SF Pro–like) for display, Cormorant Garamond for editorial headlines, Inter for body.
- Components: glass header only, cards with 1px platinum hairline + soft shadow, large type, generous whitespace, subtle scroll reveals that switch off with reduced motion.

## 4. Phases (each one a separate, reviewable step)
1. Design tokens + fonts in the global stylesheet (whole site re-skins at once, no logic touched).
2. Header (6 items + Live/Lab/Contact), mobile menu, footer.
3. Homepage: Hero "BEYOND BOUNDARIES." with portrait, intro, Three Worlds (Music/Hack/Ventures), Selected Work, latest Journal posts, About teaser, Contact strip. Live Pulse kept as a section.
4. New pages: Ventures (Jacobi Music, Ticketpass.me, Travel projects — status labels "Concept / In development / Live" set by you), Lab (game + future experiments), Contact (form).
5. Restyle Music, Hack (search + category filters around the existing terminal), Journal (featured, categories, search, related), About.
6. Mobile, accessibility, SEO (titles, sitemap entries for new pages, redirects), final browser QA.

## 5. Reused as-is
Live Pulse, Live box, auto-chat, Hack terminal, Beat Catcher, Spotify embed, hotel search/concierge, vitrine portrait, blog data + admin, MCP, sitemap logic. Header, Footer, FeedCard, CategoryPage get restyled, not rebuilt.

## 6. Risks and open points
- Contact form needs somewhere to send: save to a database table you read in Admin (default) or email you (needs an email setup).
- Journal categories need a category field on blog posts (small database addition).
- Bio, venture descriptions, statuses and Ticketpass link must come from you — I will mark placeholder text clearly, never invent facts.
- Hero portrait: reuse the vitrine portrait you upload in Admin, or a new photo you send.
- Large restyle touches nearly every page; done phase by phase so nothing breaks.

## Technical details
- Tokens in src/styles.css (:root oklch equivalents of the hex values); remap neon-* classes to platinum tokens first so old pages don't break mid-redesign.
- New routes: ventures.tsx, ventures.$slug.tsx (optional), lab.tsx, contact.tsx; game.tsx → redirect via beforeLoad throw redirect (301 equivalent) or keep.
- Migration: posts.category text column; contact_messages table (insert-only for anon, admin read).
- staticData.sitemap true on new public routes; update sitemap test inventory.
