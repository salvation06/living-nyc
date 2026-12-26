# Medium-priority security remediation

## Dependency findings

- Next.js upgraded from 16.4.3 to 16.5.3.
- The resolved image dependency tree now uses Sharp 0.35.6 and semver 7.8.6.
- Registry audit after the update: zero known vulnerabilities across the audited dependency tree. This is an advisory check, not a guarantee against undiscovered defects.
- The existing 18 tests, TypeScript check and production build passed with the patched versions.
- CI now runs a moderate-or-higher advisory gate and an explicit type check, in addition to tests/build.

## Branch consistency

The hardened application previously lived on `codex/analytics-studio`, while `main` still pointed to `5577a69`. The release process fast-forwards `main` to the reviewed branch after validation; no history rewriting is required. Verify the actual remote refs and Vercel configuration when publishing.

## Public chat service

`POST /api/chat` is a first-party Next.js route hosted on Vercel. It selects fields from the official NYC snapshot and returns labeled source extracts with citations. It does not invoke an external LLM, even when model credentials exist. Browser SpeechSynthesis handles optional spoken playback. Shared per-client throttling remains a separate low-priority finding; model-cost exposure is absent in this release.

## Remaining lower-priority items

This release addresses dependency and branch-drift findings. It does not claim to close the separate low-priority CSV-prefix, public API throttling, source-domain review, mutable CI-action references or inline-style compatibility findings.
