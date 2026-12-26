# LivingBlocks
## Where city data comes to life.

Devpost entry preparation for UrbanForge: Engineering Tomorrow's Cities.

## Submission status and eligibility gates

- Intended Devpost project: https://devpost.com/software/betterblocks
- Requested entry name: **LivingBlocks**
- Requested tagline: **Where city data comes to life.**
- The existing NYC pilot is branded Living NYC and remains available at https://livingnyc.vercel.app/. This entry rename does not claim that the deployed website, domain or historical PDF has already been rebranded.
- Devpost project name, tagline, project story, stack tags and live demo link were saved as a draft. Final hackathon submission has not been performed.
- Sean confirmed eligibility. UrbanForge is students-only; companies/professional organizations are excluded.
- Rules require original work developed during the hackathon period, disclosure of significant AI-generated content, and accurate attribution. The October 2026 Living NYC implementation is a pre-existing baseline, not newly completed UrbanForge work.
- Published submission window: November 30, 2026, 9:00 p.m. PST through December 28, 2026, noon PST. Closing time is December 28, 2026, 2:00 p.m. Central. The displayed submission window does not by itself resolve whether an existing baseline is acceptable; obtain organizer clarification before claiming eligibility.
- No hackathon-period increment has been verified. Record actual changes and dates before final submission. Do not imply a rename alone constitutes the required original development.
- Suggested primary alignment: Accessibility. Secondary alignment: urban data visualization. AI-assisted engineering is disclosed, but the public pilot does not currently generate LLM answers.
- A public live link and accessible case study are available. The source repository stays private; the published overview permits an accessible project link rather than specifically requiring a public GitHub repository.
- Do not enroll, attest eligibility, accept competition terms, or submit the final entry until these gates are resolved.

### Rules and judging references

- Overview and requirements: https://urbanforge.devpost.com/
- Official rules: https://urbanforge.devpost.com/rules
- Schedule: https://urbanforge.devpost.com/details/dates
- Judging: presentation/documentation 10%; innovation/creativity 25%; functionality/execution 20%; technical implementation 25%; real-world impact/sustainability 20%.
- Prizes are non-cash. Optional ArgosX scans are separate from the main judging. No scan, sponsor account creation, private-code upload or leaderboard participation has been performed for this entry.

## Project details — ready for Devpost

### Project name

LivingBlocks

### Tagline / elevator pitch

Where city data comes to life.

### Short description

LivingBlocks turns official city program data into understandable, source-linked service cards and an interactive analytics workspace. Its NYC pilot helps residents explore public support while showing analysts the completeness and limitations of the underlying records.

### Problem statement

Publishing city data does not automatically make it usable. A resident looking for food support, healthcare access, housing assistance or transportation benefits must still interpret program descriptions, identify published requirements, and find an official next step. Important services may be citywide, remote or application-based rather than tied to a storefront, making a map alone an incomplete interface.

Community navigators and civic organizations face a related problem: they need to understand what a directory documents, which populations programs mention, and where information is missing or dated. A polished listing can conceal those limits.

LivingBlocks addresses the gap between a public dataset and a usable service-discovery experience. It does not claim that every listed program is currently enrolling, that eligibility has been determined, or that the dataset covers all community services.

### Business solution statement

LivingBlocks proposes a reusable civic information layer with two connected experiences: a free resident-facing guide and an analytical workspace for organizations that help people navigate public services. Both use the same canonical program records, so explanations, filters and drilldowns remain traceable to the published source.

The NYC pilot demonstrates program discovery, source-extract conversations, opt-in voice playback, shareable public collections and interactive analysis. A potential next stage would offer nonprofit navigators, libraries, municipal partners and research teams managed data ingestion, reviewed updates, configurable directories and organizational reporting.

The proposed business model is paid implementation and hosted organizational services around a freely accessible public-information experience. This is a hypothesis to validate through partner interviews and pilots; there are no claimed paying customers, contracts, revenue or measured cost savings. The business would charge for software and stewardship services, subject to applicable source terms, rather than claiming exclusive ownership of government data or selling residents' personal questions.

### Inspiration

The project began with an exploration of public datasets and community access needs. A virtual neighborhood initially seemed like an engaging way to discover resources. Iteration revealed a more useful idea: let a program record explain itself, then let an analyst inspect the evidence behind it.

That led to the Living NYC pilot. LivingBlocks is the proposed broader identity: city information presented as understandable, interactive building blocks, starting with NYC and expanding only when additional sources can support trustworthy discovery.

### What it does

- Searches and browses 97 records in the initial official NYC Benefits Platform snapshot across food, healthcare, housing, transportation, money, family and education.
- Opens program details and responds to questions with labeled excerpts from published program fields, including eligibility, documents, application instructions and help information.
- Provides official source/application links and distinguishes unknown information from documented facts.
- Reads displayed text aloud through browser speech synthesis, with playback controls.
- Saves programs locally in the browser and shares public program collections without embedding private conversation text.
- Provides three Analytics Studio report pages: Program landscape, People & programs, and Data health.
- Supports category/population/agency/date/completeness filters, interactive charts, record detail blades, filtered CSV export and shareable report state.
- Makes missing fields and source-update dates visible. ZIP entry provides NYC browsing context, not validated service-area matching.

### How we built it

The application uses Next.js App Router, React, TypeScript, Zod and Lucide, deployed on Vercel. A fixed-source ingestion script downloads NYC Benefits Platform records from dataset `kvhd-5fmu`, validates expected identifiers and record counts, and stores a raw JSON snapshot. A manifest records the API URL, retrieval time, row count and SHA-256 hash.

Normalization converts source HTML-bearing fields into inert plain text, preserves program IDs and source references, restricts application URLs to HTTPS, and applies explicit category and search rules. The same canonical model supplies the public guide and analytical views.

The chat API validates program IDs and questions, enforces bounded streamed JSON bodies, and returns source extracts. A previous prototype included Clerk and Vercel AI SDK/Gateway integration. The public release deliberately disables paid model calls pending shared quotas, spend controls and adversarial answer-validation work. Browser text-to-speech is active; a cloud speech model is not.

Security review led to nonce-based script Content Security Policy, framing protection, bounded request handling and source-only public responses. Source and user/model text render through escaped React text nodes. No SQL query layer is present. These controls and review results are not a guarantee of zero vulnerabilities.

### Challenges we ran into

1. **Finding the right product boundary.** The initial game/map concept was engaging but less useful than direct access to program evidence. We changed the interaction rather than forcing the original concept.
2. **Choosing a current source.** A historical NYC dataset was excluded in favor of `kvhd-5fmu`. A versioned snapshot makes the source and retrieval date inspectable without pretending the contents are live-verified.
3. **Avoiding misleading analytics.** Program counts are not people served. Population labels overlap; agency aliases are not consolidated. Record-update charts describe latest edits, not enrollment or historical growth.
4. **Balancing AI ambition with safe delivery.** An in-memory quota cannot provide a global serverless allowance, and instructions alone do not establish grounded model answers. The release keeps useful deterministic source answers while those controls remain future work.
5. **Protecting private questions while enabling sharing.** Shared links omit conversations, ZIP input and private keyword searches. Provider/browser retention limitations are disclosed.

### Accomplishments we're proud of

- A working public prototype with a traceable 97-record starting snapshot and two connected ways to use it.
- Three linked analytics pages with filtering, drilldown, exports and visible data-quality limits.
- Browser voice playback and account-free public discovery.
- A documented evolution from an ambiguous idea to a deployed product, including actual design prompts and decisions.
- The last recorded verification included 18 passing automated tests, type checks, a production build, browser interaction checks, live security-header checks and PDF access verification. Re-run before final submission; these are build checks, not independent certification or impact measurements.

### What we learned

The hardest part of a civic data product is choosing what the data can honestly support. Provenance, missingness, terminology and unknown states affect usability as much as the interface. AI assistance accelerated development, but did not replace product judgment, verification or responsibility for the final claims.

### What's next for LivingBlocks

The following are planned, not completed features or verified hackathon-period contributions:

1. Confirm UrbanForge eligibility and the permitted use of the October baseline; identify an original increment within the allowed period.
2. Rebrand the pilot consistently as LivingBlocks while preserving the historical case study and source attribution.
3. Add scheduled refresh checks and a reviewed source-change log so maintainers can see additions, changed rules and stale fields.
4. Evaluate a second vetted dataset and expand coverage only where identifiers, licensing and service-area evidence are adequate.
5. Pilot tasks with residents and community navigators; measure time to find an official application link, task success, missing-field rates and source freshness with consent and minimal personal data.
6. Reintroduce generative explanations only after shared atomic quotas, global spending/concurrency controls and evidence-grounding evaluations are implemented and verified.

### Built with

Active release: Next.js, React, TypeScript, Zod, Node.js, Vercel, NYC Open Data/Socrata, browser SpeechSynthesis, Lucide, CSS, SVG.

Prototype/history only: Clerk, Vercel AI SDK and AI Gateway. Do not list these as active public login or generative-answer capabilities.

### AI assistance and attribution

Significant AI assistance was used for research, planning, implementation, test generation, security analysis and documentation. Sean Joseph directed the concept, supplied iterative requirements, evaluated results and made product decisions. Public answers in the current release are source extracts, not generated by an LLM.

Program content originates from NYC Open Data's Benefits Platform dataset and remains subject to applicable source terms. Frameworks, packages and icons retain their respective licenses. The app is independent of NYC government. Neither sponsor endorsement nor official partnership is claimed.

### Try it out / supporting materials

- NYC pilot: https://livingnyc.vercel.app/
- Analytics Studio: https://livingnyc.vercel.app/?view=analytics
- Build-history case study: https://livingnyc.vercel.app/case-study/living-nyc-case-study.pdf
- Official source: https://data.cityofnewyork.us/d/kvhd-5fmu
- Source terms: https://data.cityofnewyork.us/stories/s/Terms-of-Use/k9k7-3cje/

The historical PDF uses the Living NYC identity and describes earlier prototype capabilities. Current release behavior and this entry's shipped/planned distinctions take precedence when describing the public demo.

## Technical specification summary

| Area | Implemented baseline | Acceptance / limit |
|---|---|---|
| Ingestion | Fixed government API, shape/count checks, raw snapshot and manifest | Preserve source ID and retrieval provenance; review/paginate if source reaches the 1,000-row guard |
| Canonical model | Stable IDs, plain-text fields, category/search rules, source links | No invented locations, eligibility determinations or capacity |
| Discovery | Need/category search, program cards and details | Citywide NYC context; no verified proximity matching |
| Conversation | Deterministic field selection and source-extract answers | Answer remains traceable; no paid model invocation in release |
| Voice | Browser speech playback controls | Text remains available; remote/browser processing may occur |
| Analytics | Three report pages, cross-filters, charts, detail blades, CSV | Counts reconcile; overlapping populations and source-edit recency labeled |
| Sharing | Public IDs/filter state, device-local bookmarks | No chats or private keyword query in shared reports |
| Security | Schema and byte bounds, CSP nonces, DENY framing, escaped text | No zero-risk claim; reevaluate before re-enabling model integration |
| Deployment | Public Vercel app and hosted PDF | No sign-in needed for discovery; source repository stays private |

## Proposed demo sequence

1. Introduce the problem and name: LivingBlocks — where city data comes to life.
2. State that the working NYC pilot is still hosted under its Living NYC name.
3. Find a food or healthcare program and open its published requirements.
4. Ask about documents/application steps; show the source-extract label and official link.
5. Demonstrate opt-in voice and a shareable program collection.
6. Open Analytics Studio, filter a category, inspect missing documents and open a record blade.
7. Show the provenance pipeline and security decisions; close with the specific new hackathon increment once implemented and documented.

Do not invent a video URL or upload fabricated screenshots. A short video is encouraged by UrbanForge but not required in its published overview.

## Hackathon-period development ledger — complete before submission

| Date | New work completed | Commit / evidence | Relation to prior baseline |
|---|---|---|---|
| Unverified | No eligible-period increment confirmed | Pending | October 2026 Living NYC is prior work |

## Organizer clarification draft — do not send without authorization

Hello UrbanForge team,

I am preparing LivingBlocks, a civic data-access project with an NYC pilot originally built in October 2026. Your rules require original work developed during the hackathon period. May an eligible student enter a clearly disclosed existing baseline if a substantial, documented increment is built during the permitted period? If so, what work dates and disclosure format do you require?

I will identify the pre-existing functionality separately from the new work and disclose significant AI assistance. Thank you for clarifying.

