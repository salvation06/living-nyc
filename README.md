# LivingBlocks

**Where city data comes to life.**

LivingBlocks is the broader project identity for the existing Living NYC pilot. The deployed application and historical PDF currently retain the Living NYC name. Existing implementation history is preserved; this documentation release does not claim new application features.

- [Devpost entry and project story](docs/LIVINGBLOCKS_DEVPOST_ENTRY.md)
- [Technical specification](docs/LIVINGBLOCKS_SPEC.md)
- [Devpost visual showcase](docs/LIVINGBLOCKS_MEDIA.md)
- [Live NYC pilot](https://livingnyc.vercel.app/)

## License and hackathon attribution

Original project materials retain reserved rights; see [LICENSE](LICENSE). This private repository is not offered under an open-source license. NYC source data and third-party software retain their own terms, documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). UrbanForge's published rules require attribution and significant AI-use disclosure, but do not mandate a particular code license. The public website remains available for demonstration.

A conversational interface to real NYC public programs, with a source-grounded program guide, opt-in browser voice, shareable collections, and dataset analytics.

## Analytics Studio

Open `/?view=analytics` for three linked report pages: Program landscape, People & programs, and Data health. Multi-select categories, population/agency slicers, date ranges, completeness filters, keyword search, clickable donut/bar/histogram/heatmap charts, detail blades, filtered CSV exports, and shareable public report state all use the canonical source records. Category/population facets retain alternatives while other slicers apply. Population counts overlap; source-update charts describe latest record edits, not service delivery over time. No fabricated borough, capacity, or outcome metrics are added.

## Stack
Next.js 16 App Router · React 19 · TypeScript · Clerk · Vercel AI SDK/Gateway · Zod · Lucide. Server Components carry source data to the interactive client. API routes validate inputs; private credentials stay server-side. No map-first interface or fabricated service locations.

## Run
```sh
npm ci
cp .env.example .env.local
npm run dev
```

Public discovery works without provider credentials. Source-extract answers are explicitly labeled, not simulated AI. Saved programs persist in this browser; account synchronization is not implemented.

## Authentication
Clerk is integrated through the root provider, `proxy.ts`, sign-in/sign-up routes, and server session verification. A temporary Clerk development app was provisioned locally; its keys are ignored by Git and stored only in the Vercel preview environment.

To release real production login, claim/create your Clerk application, enable **Email, Google, and Facebook** in its dashboard, configure provider consent/redirect URLs, and install production keys in Vercel. Facebook requires provider configuration and may require Meta review; this repository does not invent OAuth credentials or claim an unverified provider works. Email authentication delivery is managed by Clerk. Google sign-in is authentication only; no Gmail mailbox access is requested.

Public browsing is anonymous. AI-generated answers require a verified Clerk session and a configured Gateway credential (API key or Vercel runtime OIDC). Configure `AI_MODEL` as needed; the default model was checked in the live Gateway catalog. The in-process allowance is 15 AI requests per user/hour and is **not a distributed production quota**. Before a broad public AI launch, add a durable shared limiter and Gateway spend controls. Keep automatic credit top-ups disabled unless explicitly desired.

## Data and provenance
The source is NYC Benefits Platform, dataset **kvhd-5fmu**, with 97 downloaded records at initial ingestion. The older **2j8u-wtju is historical and is deliberately not used**.

```sh
npm run data:refresh
npm test
npm run typecheck
npm run build
```

`data/manifest.json` records source URL, fetch time, count, and SHA-256. Original HTML-bearing fields are stored in the snapshot and displayed only as inert text; the UI uses normalized plain text. Download time does not establish verification of program rules. No live capacity, appointment data, eligibility screening API, geospatial service-area validation, PostgreSQL, or community correction workflow is implemented yet. ZIP input supplies NYC context; programs are not falsely filtered by unsupported geographic claims.

Source: https://data.cityofnewyork.us/d/kvhd-5fmu
Terms: https://data.cityofnewyork.us/stories/s/Terms-of-Use/k9k7-3cje/
Dataset content retains the source's applicable terms; no blanket license claim is made.

## Voice and sharing
Listen/pause/resume/stop uses browser SpeechSynthesis; voices and remote processing depend on the browser. Cloud Fish Audio TTS is a future adapter, not currently connected. Shared links carry public program IDs only, never conversation text or personal screening answers. The app does not intentionally persist chat history; provider/hosting retention still applies.

## Verification
Automated tests cover source IDs/provenance, normalization, safe URLs, category/search behavior, CSV formula injection, ZIP input shape, chat validation/origin checks, source-only fallback, and refusal to invent live availability. Typecheck and production build are required before release. Actual social sign-in and paid AI success must be verified separately with configured accounts.

## Security release — October 27, 2026
The public release intentionally uses source-extract responses only. The chat route cannot invoke a paid model even if Gateway credentials are present. Generative answers require a future release with shared atomic quotas, global spending/concurrency controls, and adversarial grounding evaluations. The earlier AI architecture notes describe the prior prototype integration, not active release behavior. Public navigation has no sign-in button. The case study is published at `/case-study/living-nyc-case-study.pdf` as a build-history artifact.

Responses enforce nonce-based script CSP, DENY framing, and bounded streamed JSON request bodies. Inline styles remain allowed for existing charts; scripts do not permit unsafe-inline or unsafe-eval in production. CSP nonces require dynamic page rendering.
