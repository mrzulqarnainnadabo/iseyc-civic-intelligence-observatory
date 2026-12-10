# Three-product execution ledger — 10 December 2026

**Continuation baseline:** execution ledger dated 10 December 2026.  
**Scope:** Nigeria Development & Evidence Observatory (NDEO), Civic Mandate Nigeria and Civic Brain.  
**Protected boundary:** IDCC was not accessed or modified. No production merge, database change or production deployment was made.

## Current repository baselines

| Product | Repository | Main baseline |
|---|---|---|
| NDEO / Observatory | `mrzulqarnainnadabo/iseyc-civic-intelligence-observatory` | `e6bde2993ce0c39d1d70b82b78335d5794e153e9` |
| Civic Mandate | `mrzulqarnainnadabo/2027-street-mandate` | `87f452bb6de036f07a1ae9f8f172695d34275059` |
| Civic Brain | `mrzulqarnainnadabo/iseyc-civic-brain` | `ae22f27a48ff80bc980897fd72ac5648f1842f8f` |

## Active draft pull requests

| Product | PR / branch | Current head | State | Verified checks |
|---|---|---|---|---|
| Observatory identity | [PR #50](https://github.com/mrzulqarnainnadabo/iseyc-civic-intelligence-observatory/pull/50) · `feat/ndeo-product-positioning` | `8044b3fb0d880931d5b842087bb9df7acd3fc5ca` | Draft / open | Registry, typecheck, tests and build passed; latest Vercel preview is blocked by account build-rate limit (earlier preview passed) |
| Civic Mandate learning-first | [PR #91](https://github.com/mrzulqarnainnadabo/2027-street-mandate/pull/91) · `feat/civic-literacy-first-experience` | `c052055371f456cec21577779562873a402f27a9` | Draft / open | Test/build, verification and Vercel preview passed |
| Civic Brain identity | [PR #48](https://github.com/mrzulqarnainnadabo/iseyc-civic-brain/pull/48) · `feat/brain-ndeo-branding` | `49d46e7b2dd2e60ec03ce7f6653b58680b7a346b` | Draft / open | Verification and Vercel preview passed |
| Civic Brain narrower Observatory consumer | [PR #50](https://github.com/mrzulqarnainnadabo/iseyc-civic-brain/pull/50) · `feat/brain-observatory-source-snapshots` | `efd154cb5bcf3fc6a50ec89b4c8fb316d63844cc` | Closed / superseded by PR #49 | Its source consumer and fail-safe test coverage were incorporated into the broader PR #49; no code was merged |
| Civic Brain integrated source consumer | [PR #49](https://github.com/mrzulqarnainnadabo/iseyc-civic-brain/pull/49) · `feat/observatory-source-snapshot-consumer-2026-12` | `211f0752af19549ce38afd62af8beddde0d26000` | Preferred draft / open | CI passed; latest Vercel preview is rate-limited. Structured brief, source/verification labels and evidence overview retained; CBN candidate and PR #48 shell overlap remain under review |
| Observatory source audit + release ledger | [PR #52](https://github.com/mrzulqarnainnadabo/iseyc-civic-intelligence-observatory/pull/52) · `docs/national-source-audit-2026-12-10` | `4bfbeedbb9c54f8f2763dbdb485dbfe6f1420c3b` (verified code head) | Draft / open | Source registry, typecheck, tests and build passed at verified code head `4bfbeedbb9c54f8f2763dbdb485dbfe6f1420c3b`; Vercel preview is rate-limited |
| Observatory economic update | [PR #59](https://github.com/mrzulqarnainnadabo/iseyc-civic-intelligence-observatory/pull/59) · `feat/national-economic-update-2026-12` (based on PR #52) | `57481c89407a10fc2e4647814a1ba13812416f6b` (verified code head) | Draft / open | Registry validation, typecheck, tests and production build passed at `57481c89407a10fc2e4647814a1ba13812416f6b`; Vercel preview is rate-limited |

PR numbers are repository-specific. The Observatory and Brain each have a PR #50.

## Milestone 1 — cross-product contracts

**Implemented / statically verified**
- Observatory source snapshot API uses a versioned `1.0.0` contract, curated source metadata and separate catalogue-only leads.
- Civic Mandate public CommunityRecord route is GET-only and reads the published pulse; failures return a safe 503 response. Private intake is not part of the public records route.
- Civic Brain now has a read-only consumer for Observatory `/api/evidence/source-snapshots`, with endpoint host/path checks, source-ID and publisher-host allowlists, contract validation, geographic coverage validation and no substitute values on failure.
- Brain's trusted brief assembly admits all 104 current Observatory observations: 104/104 passed the consumer source allowlist and 104/104 passed the trusted-brief publisher-host check.
- Catalogue-only source leads are kept separate from numeric observations. Official reporting is not described as independent corroboration. Missing/unreviewed values remain unknown, not zero.
- Brain's new focused CI tests passed at commit `345d78b1843f9655614e57544d50ffff4c563bfc`.

**Not yet verified**
- Live production HTTP calls across all three public services were not completed in this execution environment; public-host DNS/network resolution failed. The contract code and CI mocks are not a substitute for a live success/empty/partial/unavailable smoke test.
- Cross-product mobile/tablet/desktop user journeys remain to be tested against deployed previews.

## Milestone 2 — evidence inventory and national source audit

**Current Observatory inventory, main**
- 104 curated observations.
- 105 registered sources on `main`; the source-audit branch adds the NASCP catalogue entry (106), and the dependent economic-update branch adds one Ministry source entry (107).
- 28 catalogue-only leads.
- 12 reconciliation notes.
- Source snapshot review date: 12 November 2026; this is not a current-live-feed claim.
- Static validation confirmed all 104 observations resolve to registry sources and the Brain consumer/trusted-source allowlists accept all 104.
- State budget discovery: 15 official state portals located, 3 additional official budget documents located, 18 states not reviewed in that discovery pass; Agora 2025 coverage is 35 states, with Rivers excluded. FCT is separate.

**Source audit added in PR #52**
- NBS CPI: October 2026 archive metadata surfaced, but direct archive retrieval and workbook extraction remain unverified. The NBS catalogue documents 2024 base year, 2023 weight reference and 934 varieties across 13 COICOP divisions.
- NBS NLFS: catalogue surfaces Q2 2024–Q2 2025 and Q1 2024 studies; no 2026 release confirmed in this review. Do not infer state-level precision from national estimates.
- Budget Office Q2 2026 BIR: public PDF listing published 7 November 2026; no extracted observations yet.
- Open Treasury: report categories are discoverable, but HTTPS, completeness, current coverage and reuse terms remain unresolved.
- IDSP: multi-MDA catalogue and role-based sharing portal; dataset-level access class, export/API and licence must be checked individually.
- Nigeria SDG portal: bundle states last updated 15 December 2025; stale for current 2026 claims.
- Three national economic observations from the Federal Ministry of Finance's 7 December 2026 update are added in dependent branch `feat/national-economic-update-2026-12` (PR #59): Q3 2026 official national-accounts GDP growth estimate 4.99%, October headline inflation 14.06%, and October food inflation 19.13%. They are explicitly attributed to the Ministry report, which cites NBS; the primary NBS tables were not extracted. In that branch, both Brain candidate consumers accept all 107 observations through their source and trusted-publisher allowlists; their focused CI checks passed after the Ministry host/source was added. Health-source review also confirmed that the HFR API is read-only but requires an approved API key; MSDAT/NHMIS data exports require dataset-level access review; NASCP public aggregate dashboards must remain separate from restricted internal patient-level systems.

## Milestone 3 — Civic Mandate learning-first completion

PR #91 retains the human-review and published-only boundaries and adds the learning-first route. The current branch contains nine learning subjects, including rights, responsibilities, government structure, participation, public information, public institutions, community development and responsible institutional engagement. The final three sections were added in commit `2d5bc35b0c718f604d7be7a7eb2dfd9dba8f381d`; subsequent README methodology-link updates are in `c052055371f456cec21577779562873a402f27a9`. Current CI and Vercel preview passed.

The live production product has not been changed because PR #91 remains draft and unmerged.

## Milestone 4 — Civic Brain overlap reconciliation

- Original PRs #41 and #44 are closed and unmerged.
- PR #49 (`feat/observatory-source-snapshot-consumer-2026-12`) is the preferred integrated draft. It adds the read-only consumer, structured Civic Brief, evidence overview, source/verification labels and fail-safe tests. Its CI passed at head `211f0752af19549ce38afd62af8beddde0d26000`.
- The CBN source remains a catalogue lead only. The Ministry's three observations are proposed in dependent Observatory PR #59 and are not in current `main`; do not treat them as live until PR #59 is accepted and deployed.
- PR #49 also touches Civic Brain header/footer/pilot-note components, overlapping branding PR #48. Preserve the approved official wordmark and reconcile the shell changes before merging PR #49.
- The narrower Brain PR #50 was closed as superseded after its source consumer and fail-safe test coverage were incorporated into PR #49. No code was merged from the narrower PR. The original PRs #41 and #44 are also closed and unmerged. No duplicate evidence registry was introduced.

## Milestone 5 — public methodology

PR #50 in the Observatory repository now carries the in-app `/methodology` page and navigation entry. It explains source assessment, evidence classes, geography, indicator interpretation, public finance, community-record boundaries, corrections and limitations. PR #52 is now limited to the December source-readiness audit, source-registry review metadata and this execution ledger; it does not duplicate the route or page. After release review, merge PR #52 before PR #50 so the updated source-readiness link in the Observatory foundation document resolves.

## Blockers / not yet implemented

1. Live cross-product production smoke tests and end-to-end journeys across mobile, tablet and desktop; the current network environment cannot resolve the production API hosts.
2. Direct acquisition and validation of the NBS October 2026 CPI workbook. Search-index metadata surfaces an October ZIP, but the opened catalogue page still shows older material through June 2026 and the direct archive URL could not be retrieved.
3. Extraction and validation of the Budget Office Q2 2026 BIR PDF.
4. HFR API key approval or guest-form download, plus written data-use terms; MSDAT/NHMIS export and methodology review; NASCP public aggregate-series vintage and reuse review.
5. Open Treasury HTTPS, completeness, access and reuse review.
6. IDSP dataset-specific access and licensing review.
7. Fresh national SDG source bundle and metadata reconciliation.
8. Final public-methodology review and release acceptance. Updated Vercel previews are also rate-limited, preventing current-head visual review for several draft PRs.

## Dependency-aware release order (not an approval to merge)

After the source, privacy, runtime and UX acceptance gates are met:

1. PR #52 — source audit, registry review and execution ledger.
2. PR #59 — dependent Ministry economic observations; retarget to `main` after PR #52 is merged.
3. Observatory PR #50 — identity and methodology page; its foundation-document link depends on the PR #52 source-readiness document.
4. Civic Mandate PR #91 — independent learning-first product update.
5. Civic Brain PR #48 — approved wordmark and NDEO identity.
6. Civic Brain PR #49 — integrated source consumer and structured brief; release only after Observatory PR #59 and after reconciling its shell changes with PR #48.

Do not merge PR #49 before its Observatory data dependency. Do not merge the closed narrower Brain PR #50. No item in this sequence is currently approved for production.

## Release boundary

All product changes remain on draft PRs. CI success means a change passed its configured checks; preview success is not live cross-product runtime verification. The current Vercel account build-rate limit blocks fresh previews for Brain PR #50 and Observatory PR #52. These checks do not establish source freshness, live runtime correctness or public-launch readiness. No draft PR was merged and no production deployment was initiated.
