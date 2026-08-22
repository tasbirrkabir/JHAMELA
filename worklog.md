# JHAMELA — Shared Worklog

Source of truth: `/home/z/my-project/upload/jhamela_docs/jhamela-docs/`
Audit complete. Stack: Next.js 16 + TS + Tailwind 4 + shadcn/ui + Prisma/SQLite + next-intl + zustand.

Key decisions (resolving doc conflicts):
- DB = SQLite (env constraint); equivalent relational store, acceptable per ARCHITECTURE.md.
- Routing = single-page app on `/` with client-side view states (env constraint: only `/` is user-visible). SEO via metadata + structured data.
- Bot protection = honeypot + proof-of-work + in-memory rate limiting (Turnstile equivalent, no external keys).
- Brand colors: deep green `#0B3D2E` field + red `#E63946` figures (from logo analysis).
- Typography: Atma (Bengali display) + Hind Siliguri (Bengali body) + Bricolage Grotesque (Latin/numbers). Local font files.

---
Task ID: 0
Agent: Lead (main)
Task: Audit repository, read all JHAMELA docs, create implementation map.

Work Log:
- Read all 13 JHAMELA markdown docs (PRD, ARCHITECTURE, DATA_MODEL, API_CONTRACT, MODERATION, SECURITY_PRIVACY, DESIGN_SYSTEM, SEO, TESTING, IMPLEMENTATION_PLAN, DECISIONS, AGENTS, README).
- Inspected existing repo: Next.js 16 scaffold with shadcn/ui, default Geist fonts, placeholder User/Post schema, Z.ai logo.
- Extracted font archives (Atma, Hind Siliguri, Bricolage Grotesque) to upload/fonts1.
- Analyzed logo concept image via VLM: crowd of red human figures forming Bangladesh silhouette on deep green field.
- Resolved doc/environment conflicts (DB, routing, bot protection) — see decisions above.

Stage Summary:
- Foundation ready to build. Schema, fonts, design tokens, i18n, layout next.
- Two parallel subagents launched: brand mark SVG (Task 2-a) and seed taxonomy (Task 2-b).

---
Task ID: 2-b
Agent: Seed Taxonomy Author
Task: Authored canonical JHAMELA taxonomy seed data — categories, bilingual services with search aliases, and Bangladesh administrative geography (divisions + districts).

Work Log:
- Read worklog.md to absorb prior decisions (SQLite, single-page routing, Bengali-default bilingual, no fake data).
- Inspected existing src/lib structure and tsconfig.json (strict TS, paths "@/*" → ./src/*).
- Authored `/home/z/my-project/src/lib/seed-data.ts` as a clean TypeScript module exporting three typed arrays + three interfaces.
- Defined 8 categories (passport, nid, birth, driving-licence, trade-licence, land, certificates, public-office) with accurate Bengali + English names.
- Defined 27 services across the 8 categories (3–4 per category) with natural Bengali names, 1–2 sentence bilingual descriptions, bilingual alias sets (covering abbreviations, colloquialisms, and common spelling variants) and real Bangladesh government portal URLs where confident (epassport.gov.bd, services.nidw.gov.bd, bdris.gov.bd, brta.gov.bd, pcc.police.gov.bd, land.gov.bd, secure.incometax.gov.bd).
- Defined 40 Bangladesh locations covering all 8 divisions and major districts with bilingual division/district names and bilingual aliases (Chittagong/Chattogram, Comilla/Cumilla, Jessore/Jashore, Bogra/Bogura, etc.).
- Verified TypeScript via `bunx tsc --noEmit` — no errors in seed-data.ts (only unrelated errors in examples/ and skills/ packages).

Stage Summary:
- File created: `/home/z/my-project/src/lib/seed-data.ts`
- Exports: `SeedCategory`, `SeedService`, `SeedLocation` interfaces + `seedCategories` (8), `seedServices` (27), `seedLocations` (40).
- All Bengali strings are natural Unicode Bengali (not machine-translated). Slugs are kebab-case, unique and stable.
- Canonical taxonomy only — no community reports, no fake statistics.
- Ready to be consumed by Prisma seed script and search index builders (subsequent tasks).

---
Task ID: 2-a
Agent: Brand Mark Generator
Task: Generate JHAMELA brand mark SVG assets (hero, nav mark, favicon, Bengali wordmark, OG default).

Work Log:
- Read worklog.md + DESIGN_SYSTEM.md to align on brand concept (crowd of red human figures forming Bangladesh silhouette on deep green field; neo-brutalist language).
- Created `/home/z/my-project/scripts/gen_jhamela_brand.py` — a reproducible Python generator that emits all 5 SVGs. Defines a stylized Bangladesh silhouette path (NW notch + SE tapering + south coast curve), a point-in-polygon test, a jittered hex-grid crowd generator (3 figure sizes, ~12% darker-red accent for variation), and shared `<g id="figS/M/L">` symbol defs used via `<use href="#figX">` to keep file size small.
- Generated and wrote the 5 deliverables to `/home/z/my-project/public/brand/`.
- Validated each SVG: (a) XML well-formed (ElementTree parse OK); (b) no external image references (only internal `#figS/M/L` `<use>` refs); (c) stroke-width meets spec (hero border = 8 ≥ 4; small marks ≥ 2); (d) fonts have proper fallbacks (Atma → 'Hind Siliguri' → sans-serif for Bengali; 'Bricolage Grotesque' → 'Inter' → sans-serif for Latin); (e) hard offset shadows everywhere (offset duplicate shapes, no blur).
- Rendered all 5 to PNG via cairosvg and ran VLM visual QA:
  - Hero: VLM confirmed recognizable Bangladesh silhouette, dense crowd of small red human figures, deep-green field, thick black border, hard offset shadow, neo-brutalist style, no visual problems. (329 crowd figures generated.)
  - Mark (48x48): bold red Bangladesh-shaped silhouette on green square, legible at 32px display size.
  - Favicon: iterated — initial 5 small dots were too small at 16px (VLM said "illegible smudge"). Fixed by reducing to 3 bold dots (radius 3.8-4.0) in a triangle arrangement; VLM re-verified legibility at 16x16.
  - Wordmark: Bengali "ঝামেলা" in red (#E63946) with black hard offset shadow; font-family="Atma, 'Hind Siliguri', sans-serif", weight 700. Initially rendered as tofu in cairosvg because no Bengali fonts were installed; installed local Atma/Hind Siliguri/Bricolage Grotesque TTFs into ~/.fonts and re-rendered — VLM now confirms Bengali renders correctly.
  - OG (1200x630): deep green bg + thick black border + hard shadow; hero mark (scaled 0.72 → 432x432) on left; ঝামেলা (large red, Atma) + JHAMELA (white, Bricolage) + tagline "ঝামেলা জেনে নিন।" (white, Hind Siliguri) on right with hard offset shadows; red accent rule + "ANONYMOUS · BANGLADESH" micro-tag for branding.

Stage Summary:
- All 5 brand assets created and verified at `/home/z/my-project/public/brand/`:
    jhamela-hero.svg     19,598 B  (600x600, 329 crowd figures, well under 200KB cap)
    jhamela-mark.svg        570 B  (48x48 nav mark)
    favicon.svg             506 B  (32x32, 3 bold dots, legible at 16px)
    wordmark-bn.svg         538 B  (Bengali "ঝামেলা" red + hard shadow)
    og-default.svg       29,565 B  (1200x630 social share default)
- Total brand directory: 68 KB.
- Generator script preserved at `/home/z/my-project/scripts/gen_jhamela_brand.py` for future regeneration / variation.
- All SVGs are self-contained (no external refs), use presentation attributes (no external CSS), render correctly in browsers, and meet the neo-brutalist spec (thick borders, hard offset shadows, high contrast, slight human imperfection via jitter + size variation + subtle texture dots).
- Brand assets ready for the next stage (layout / typography integration into the Next.js app). The hero SVG can be referenced as the primary brand mark, mark.svg for header navigation, favicon.svg for tab icon, wordmark-bn.svg for decorative Bengali headings, og-default.svg for social share metadata.

---
Task ID: FINAL
Agent: Lead (main)
Task: Implement complete JHAMELA MVP — all phases (foundation, API, UI, trust layer, verification).

Work Log:
- Foundation: local fonts (Atma/Hind Siliguri/Bricolage Grotesque) via next/font/local; neo-brutalist design tokens in globals.css (deep green #0B3D2E + red #E63946 + hard shadows); Prisma schema for Category/Service/ServiceAlias/Location/Report/ModerationEvent/AggregateSnapshot; cookie-persisted i18n (bn default, en supported); root layout with LocaleProvider + ThemeProvider.
- Schema pushed; seeded 8 categories, 27 services, 272 aliases, 40 locations (NO fake reports in canonical seed).
- Shared lib: zod validation (report submission, search, moderation action), pure aggregation functions (median, sufficiency thresholds: emerging=3, meaningful=10), risk assessment (phone/email/URL/NID/address/name-accusation/threat/slur detection + PII redaction), dedup hashing + text similarity, in-memory rate limiter (5 reports/hr, 60 searches/min), proof-of-work bot protection (SHA-256, difficulty 4).
- API routes (all server-validated): GET /api/services/search (bilingual alias search + aggregates), GET /api/services/[slug] (intelligence + comparison + reports), GET /api/services/[slug]/reports (cursor pagination), POST /api/reports (full trust pipeline: validate → honeypot → PoW → rate limit → duplicate → risk → persist → audit), GET /api/locations, GET /api/categories (with report counts), POST /api/bot/challenge, GET/POST /api/admin/reports (auth-gated moderation), GET /api/admin/stats, GET /api/health, sitemap.ts (only services with approved reports — thin-page prevention).
- UI: single-page app with view states (home/service/report/about/moderation) respecting the `/`-only route constraint. Neo-brutalist components: header (sticky, mobile menu), footer (sticky-to-bottom, mt-auto), home view (hero + bilingual search + popular services sorted by report count + trust strip), service intelligence view (metric cards, dalal signal with % + visual bar, sufficiency badges, self-service vs intermediary comparison table, report cards with hassle bars), report flow (8-step conversational form: service→location→cost→time→visits→dalal→hassle→experience, conditional intermediary follow-ups, PoW solved client-side), about view, moderation dashboard (auth gate, stats, queue filters, approve/reject/hide with append-only audit events).
- Dev-only demo data script (prisma/seed-demo.ts) — clearly labeled DEVELOPMENT-ONLY, 20 synthetic reports pre-approved for aggregation visualization. Never for production.
- Verification (agent-browser): homepage renders with Bengali headline "ঝামেলা জেনে নিন।"; search works for English alias "NID"; service intelligence page shows 70% intermediary rate + comparison table + 6 report cards; full report submission flow completed end-to-end with PoW bot protection; PII redaction verified (phone "01711234567" → "[ফোন মুছে ফেলা হয়েছে]" server-side, risk flag "phone_number" recorded); moderation dashboard shows 22 total / 2 pending / 21 approved; approved report appears on service page with recomputed aggregate; language toggle bn↔en works and persists via cookie; mobile responsive (390px, no horizontal scroll, 44px+ touch targets); sticky footer verified (sticks to viewport bottom on short content, pushed down on long content).
- ESLint: 0 errors, 0 warnings. All 9 API endpoints return 200. Health endpoint: status ok, db ok.

Stage Summary:
- JHAMELA MVP complete and verified end-to-end via agent browser.
- Golden path works: Home → search → service intelligence → dalal signal → report submission → moderation → aggregate update.
- All non-negotiable product principles upheld: anonymous-by-design (no PII collected, only hashed IP for rate limiting), dalal as first-class dimension, patterns-not-accusations (PII redacted server-side), data sufficiency states (insufficient/emerging/meaningful), bilingual (bn default), neo-brutalist visual language, no fake production data (dev demo clearly isolated).
- Known limitations / decisions for human approval:
  1. DB is SQLite (env constraint) — acceptable equivalent per ARCHITECTURE.md, but production should migrate to Postgres.
  2. Single-route SPA (env constraint: only `/` visible) — SEO service pages use `?service=` query instead of `/services/[slug]` path. Production SEO would want real path-based routes once the route constraint is lifted.
  3. Bot protection = proof-of-work + honeypot + rate limiting (no external Turnstile keys). Production may add Turnstile.
  4. Admin auth = env-based access code (single-instance MVP). Production should use NextAuth + roles.
  5. Evidence upload flow designed (schema fields, API contract) but UI file upload not implemented in MVP (evidenceAttached defaults false; API_CONTRACT.md §4 two-step upload-intent flow sketched for future).
  6. Dev demo data (20 reports) is clearly isolated in prisma/seed-demo.ts — must NOT run in production.
- Files created: src/lib/{i18n,types,validation,aggregation,moderation,anti-abuse,server-utils,admin-auth,app-store,seed-data,pow-client}.ts; src/components/{locale-provider,theme-provider,jhamela/{header,footer,home-view,service-view,report-view,about-view,moderation-view,ui-primitives,report-card}}.tsx; src/app/api/{bot/challenge,services/search,services/[slug],services/[slug]/reports,reports,locations,categories,admin/reports,admin/reports/[id],admin/stats,health}/route.ts; src/app/{layout,page,globals.css,sitemap.ts}; prisma/{schema.prisma,seed.ts,seed-demo.ts}; public/{brand/*,robots.txt}.
