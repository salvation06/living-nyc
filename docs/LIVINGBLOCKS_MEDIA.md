# LivingBlocks — Devpost showcase

The thumbnail and five gallery boards are saved on the Devpost draft at https://devpost.com/software/betterblocks. The entry has not been finally submitted.

The presentation follows the ordered product-walkthrough approach used in the GhostPost Reddit showcase. All UI images here were captured from the actual NYC pilot. The pipeline board is an architecture illustration. The screenshot branding remains Living NYC; LivingBlocks is the broader entry identity.

## Thumbnail

![LivingBlocks — Where city data comes to life](media/00-livingblocks-thumbnail.png)

## Gallery sequence

| Order | Image | Caption |
|---|---|---|
| 1 | [Discovery](media/01-discover.png) | Discover — real NYC pilot. Search public programs beyond the storefront. |
| 2 | [Program guide](media/02-ask-the-source.png) | Understand — source-extract application guidance for NYC Care, with official citations. |
| 3 | [Analytics](media/03-explore-the-data.png) | Explore — interactive category mix, population breakdowns and report slicers. |
| 4 | [Data health](media/04-data-health.png) | Inspect — completeness and missing-field analysis. Presence is not verification. |
| 5 | [Pipeline](media/05-data-to-decisions.png) | Engineering — illustrated API-to-interface pipeline and security controls. |

All upload images are 1800 × 1200 PNG (3:2), each under 0.5 MB. Browser captures are preserved separately as JPEGs. Boards use original vector typography/layout and unaltered UI captures, without fabricated product features or outcomes.

Rebuild the boards with `scripts/build-devpost-media.py` using ReportLab, Pillow and pypdfium2. This is documentation tooling, not an application runtime dependency.

The saved project story includes a four-step “Try the prototype in 60 seconds” section; its local copy is [LIVINGBLOCKS_PROJECT_STORY.md](LIVINGBLOCKS_PROJECT_STORY.md).
