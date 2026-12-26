# Third-party materials and attribution

## NYC program data

Program descriptions and source records originate from **NYC Open Data — NYC Benefits Platform**, dataset `kvhd-5fmu`.

- Dataset: https://data.cityofnewyork.us/d/kvhd-5fmu
- API: https://data.cityofnewyork.us/resource/kvhd-5fmu.json
- NYC Open Data terms: https://data.cityofnewyork.us/stories/s/Terms-of-Use/k9k7-3cje/
- Snapshot provenance: [data/manifest.json](data/manifest.json)

The repository's reserved-rights notice does not relicense these records or create exclusive rights over government content. Source availability does not guarantee accuracy, current eligibility rules, enrollment or capacity. This project is independent of NYC government.

## Direct runtime packages

The following license identifiers were read from installed package metadata. Preserve the applicable upstream license and notice files when distributing dependencies. This inventory is not a substitute for those complete texts or a complete transitive-dependency license audit.

| Package | Installed version | Upstream license |
|---|---|---|
| Next.js (`next`) | 16.4.3 | MIT |
| React (`react`) | 19.3.1 | MIT |
| React DOM (`react-dom`) | 19.3.1 | MIT |
| Zod (`zod`) | 4.6.7 | MIT |
| Lucide React (`lucide-react`) | 0.577.0 | ISC |
| Clerk Next.js (`@clerk/nextjs`) | 7.9.21 | MIT |
| Vercel AI SDK (`ai`) | 7.0.154 | Apache-2.0 |
| AI Gateway adapter (`@ai-sdk/gateway`) | 4.0.127 | Apache-2.0 |

Clerk and AI SDK packages remain part of prototype history/dependencies; their presence does not mean public sign-in or generative answers are enabled. Hosted-service terms are separate from SDK licenses.

## AI assistance and project visuals

Significant AI assistance supported research, planning, implementation, test creation, security analysis, documentation and showcase layout. Sean Joseph directed requirements and product decisions. The public guide currently returns labeled source extracts rather than generated model answers.

The showcase contains live captures of the project's own NYC pilot and an original pipeline illustration. It follows the presentation approach of the earlier GhostPost project without copying its artwork. Documentation rendering tools use locally installed fonts; no font binaries are distributed here. Any embedded or rendered third-party material remains subject to its applicable terms.

## UrbanForge requirement mapping

The published [UrbanForge rules](https://urbanforge.devpost.com/rules) require credit for external libraries, APIs, datasets and AI tools, disclosure of significant AI-generated content, and accurate descriptions of contributions. They do not specify a required source-code license. The [overview](https://urbanforge.devpost.com/) permits accessible project materials such as a live website; it does not expressly require a public source repository.

This repository therefore retains reserved rights for original materials. `package.json` uses `UNLICENSED` and `private: true`; neither is a claim that the hackathon mandates a proprietary license. GitHub repository visibility is a separate setting and remains private. If organizers later provide an explicit licensing requirement, review that requirement before changing permissions or granting new rights.
