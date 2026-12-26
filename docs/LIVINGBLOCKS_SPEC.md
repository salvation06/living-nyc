# LivingBlocks — Where city data comes to life.

The working NYC pilot remains deployed at https://livingnyc.vercel.app/. This specification records the implemented baseline; future enhancements remain planned.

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


