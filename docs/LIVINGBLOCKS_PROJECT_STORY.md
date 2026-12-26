## LivingBlocks — Where city data comes to life.

**Find support. Ask the source. See the bigger picture.**

LivingBlocks connects resident-facing discovery with transparent civic analytics. The gallery follows the actual NYC pilot from finding a program to inspecting the data behind it.

### Try the prototype in 60 seconds
1. Open the [live NYC pilot](https://livingnyc.vercel.app/) and choose NYC Care or Community Food Connection.
2. Ask “How do I apply?” and inspect the labeled source extract and official citations.
3. Open [Analytics Studio](https://livingnyc.vercel.app/?view=analytics), select a category, and inspect the record detail.
4. Switch to Data health to see missing fields. Published information is not the same as verified availability.



## Problem
City data can be public and still be hard to use. Residents seeking food support, healthcare access, housing assistance or transportation benefits must interpret program descriptions, understand published requirements and find an official next step. Many programs are citywide, online or application-based, so a map alone is an incomplete interface. Community navigators also need to see what a directory documents—and what information is missing or dated.

## Business solution
LivingBlocks brings two experiences together over the same source-backed program records: a free resident-facing guide and an analytical workspace for organizations helping people navigate services. The NYC pilot turns official records into understandable service cards, source-extract conversations, voice playback and interactive analysis.

The proposed business model is paid implementation, managed data ingestion, reviewed updates and hosted organizational workspaces for nonprofits, libraries and municipal partners, while public discovery remains accessible. This is a model to validate through interviews and pilots, not a claim of existing customers or revenue. We would charge for software and stewardship, not exclusive ownership of government data or residents' personal questions.

## Inspiration
We started with an explorable virtual neighborhood, then realized that the useful object was the program record itself. Let people ask about a program's published information, then let analysts inspect the evidence behind those answers. LivingBlocks is the broader identity for that idea; the working NYC pilot currently retains its Living NYC branding and URL.

## What it does
- Searches 97 records in the initial official NYC Benefits Platform snapshot across food, healthcare, housing, transportation, money, family and education.
- Presents published eligibility, required documents, application instructions and help information with source links.
- Answers program questions using clearly labeled source extracts. Generative AI is disabled in the public release.
- Provides opt-in browser text-to-speech, device-local saved programs and public collection sharing.
- Offers three linked analytics pages: Program landscape, People & programs, and Data health.
- Supports category, population, agency, date and completeness slicers; interactive charts; record blades; CSV exports; and shareable report filters.

## How we built it
Next.js, React, TypeScript and Zod power the application, deployed on Vercel. A fixed-source ingestion script downloads NYC Open Data dataset kvhd-5fmu, checks identifiers and record counts, and preserves raw JSON. A manifest records the source URL, retrieval timestamp, count and SHA-256 hash.

Normalization converts source HTML-bearing fields into inert plain text, preserves stable IDs and citations, restricts application URLs to HTTPS, and applies explicit category/search rules. One canonical model feeds discovery and analytics. Browser SpeechSynthesis provides voice playback.

A prior prototype explored Clerk and Vercel AI SDK/Gateway integration. Security review led us to retain source-only public answers until shared quotas, spending controls and adversarial grounding evaluations are implemented. The release includes nonce-based script CSP, framing protection, bounded streamed JSON bodies and escaped text rendering.

## Challenges
We replaced the game/map-first concept with a program-first interface. We excluded a historical dataset in favor of the current source. We also designed analytics around honest denominators: program records are not people served, population labels overlap, agency aliases are not consolidated, and source-edit dates are not service-delivery trends.

## Accomplishments and lessons
The pilot combines a traceable 97-record snapshot, three analytics reports, voice and shareable discovery. The latest recorded verification included 18 automated tests, type checks, production builds, browser interaction checks and live security-header checks. These are engineering checks, not an impact study or security certification.

Our main lesson: provenance, missingness and unknown states are product features. AI assistance accelerated engineering, but did not replace product judgment or verification.

## Development history and attribution
The Living NYC baseline was built in October 2026. This LivingBlocks entry builds on that existing work; the current documentation and naming work should not be mistaken for newly implemented application features. Significant AI assistance supported research, planning, implementation, tests, security analysis and documentation. Sean Joseph directed the concept, requirements and product decisions. Official program content comes from NYC Open Data under its applicable terms. This is an independent project, not an NYC government service.

## What's next
Complete the LivingBlocks rebrand, add reviewed source-change tracking and refresh monitoring, validate a second dataset, and run usability pilots with residents and community navigators. Reintroduce generated explanations only after shared usage controls and answer validation are ready.

We do not claim live appointments, current enrollment, eligibility approval, verified ZIP-specific service areas, measured user outcomes or a complete directory of NYC services.

## Demo and evidence
- [NYC pilot](https://livingnyc.vercel.app/)
- [Analytics Studio](https://livingnyc.vercel.app/?view=analytics)
- [Build-history case study](https://livingnyc.vercel.app/case-study/living-nyc-case-study.pdf)
- [Official dataset](https://data.cityofnewyork.us/d/kvhd-5fmu)
- [Source terms](https://data.cityofnewyork.us/stories/s/Terms-of-Use/k9k7-3cje/)
