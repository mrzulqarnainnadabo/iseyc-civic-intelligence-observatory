# Three-product execution ledger — 10 December 2026

**Continuation baseline:** execution ledger dated 10 December 2026.  
**Scope:** Nigeria Development & Evidence Observatory (NDEO), Civic Mandate Nigeria and Civic Brain.  
**Protected boundary:** IDCC was not accessed or modified. No draft PR was merged and no production deployment was initiated.

## Current repository baselines

| Product | Repository | Main baseline |
|---|---|---|
| NDEO / Observatory | `mrzulqarnainnadabo/iseyc-civic-intelligence-observatory` | `e6bde2993ce0c39d1d70b82b78335d5794e153e9` |
| Civic Mandate | `mrzulqarnainnadabo/2027-street-mandate` | `87f452bb6de036f07a1ae9f8f172695d34275059` |
| Civic Brain | `mrzulqarnainnadabo/iseyc-civic-brain` | `ae22f27a48ff80bc980897fd72ac5648f1842f8f` |

## Active draft pull requests

| Product | PR / branch | Verified head checkpoint | State and checks |
|---|---|---|---|
| Observatory identity and public methodology | [PR #50](https://github.com/mrzulqarnainnadabo/iseyc-civic-intelligence-observatory/pull/50) · `feat/ndeo-product-positioning` | `8044b3fb0d880931d5b842087bb9df7acd3fc5ca` | Draft/open; GitHub CI and quality gates passed. Latest Vercel check is blocked by account build-rate limit. |
| Observatory source readiness and ledger | [PR #52](https://github.com/mrzulqarnainnadabo/iseyc-civic-intelligence-observatory/pull/52) · `docs/national-source-audit-2026-12-10` | `4bfbeedbb9c54f8f2763dbdb485dbfe6f1420c3b` | Draft/open; GitHub CI and quality gates passed. Latest Vercel check is rate-limited. |
| Observatory live findings continuation | [PR #60](https://github.com/mrzulqarnainnadabo/iseyc-civic-intelligence-observatory/pull/60) · `docs/national-source-audit-live-findings` | Initial checkpoint `aae3f48c8374569145c659a3cad3d95a96327609`; ledger update follows | Draft/open, stacked on PR #52; final quality gates pending. Merge PR #52 before PR #60. |
| Civic Mandate learning-first | [PR #91](https://github.com/mrzulqarnainnadabo/2027-street-mandate/pull/91) · `feat/civic-literacy-first-experience` | `c052055371f456cec21577779562873a402f27a9` | Draft/open; Civic Mandate CI and Civic Record verification passed; Vercel preview READY. |
| Civic Brain institutional branding | [PR #48](https://github.com/mrzulqarnainnadabo/iseyc-civic-brain/pull/48) · `feat/brain-ndeo-branding` | `49d46e7b2dd2e60ec03ce7f6653b58680b7a346b` | Draft/open; Civic Brain CI passed; earlier preview passed. |
| Civic Brain Observatory evidence consumer | [PR #51](https://github.com/mrzulqarnainnadabo/iseyc-civic-brain/pull/51) · `feat/brain-observatory-snapshots-stacked` | `0b735449bde3aa2c9b4e96f8658c2138bdb27d09` | Draft/open, stacked on PR #48; combined branding + evidence CI and production bundle build passed through validation PR #52 in the Brain repository. Latest Vercel preview is rate-limited. Merge PR #48 before PR #51. |

PR numbers are repository-specific. The Observatory and Civic Brain each have a PR #50 and PR #52.

## Closed or superseded drafts

- Civic Brain PRs #41 and #44 were closed unmerged after code and source-contract comparison.
- Civic Brain PR #49 and the earlier unstacked evidence-consumer PR #50 were closed unmerged. The narrower consumer is now PR #51, stacked on branding PR #48.
- Civic Brain PR #52 was a temporary validation-only PR. The combined branding/evidence branch passed security and acceptance checks plus production build; the validation PR was then closed unmerged.
- Observatory PR #53 was closed because the fuller methodology page already exists in PR #50.
- Observatory PRs #54–58 and the short-lived source-audit PRs #55–57 were closed unmerged and consolidated into the existing source-readiness PR #52 plus its live-findings continuation PR #60. No parallel registry edits are left active.

## Milestone 1 — cross-product contracts and live runtime checks

**Verified against production endpoints**

- Observatory `GET /api/evidence/source-snapshots`: HTTP 200; 104 curated observations, 28 catalogue-only leads and 12 reconciliation notes. The feed's `checkedAt` is 12 November 2026; these are dated transcriptions, not live publisher feeds.
- The live Observatory coverage object contains 36 state rows plus a separately tracked FCT entry. State-budget discovery records 15 official portals and 3 additional official documents; 18 states remained unreviewed in that discovery pass.
- Brain's read-only consumer source-ID, publisher-host and source-type allowlists accept all 104 live observations after correcting the IMF Article IV and World Bank/ITU WDI source classification to match the Observatory registry. The live 36-state/FCT coverage contract also passes.
- Civic Mandate `GET /api/v1/community-records`: HTTP 200; 24 records returned, all `publicationStatus: published` and `verificationStatus: unverified`. The response contains no reporter contact, device, private submission or internal-review fields.
- Civic Mandate `GET /api/v1/community-observations`: production HTTP 503, `NOTION_DATA_SOURCE_NOT_FOUND_OR_NOT_SHARED`. The configured data source exists in the connected Notion workspace, but the Street Mandate integration does not have access. No alternate feed or private-data bypass is used; Brain must continue to fail closed for this stream.
- Civic Brain `GET /api/intelligence-overview`: HTTP 200. This does not replace a live chat POST test.

**Still not verified**

- A live Civic Brain chat POST that exercises the new snapshot consumer end-to-end has not been completed. The consumer's mock/runtime-contract checks and combined GitHub CI pass, but this is not a substitute for a production chat smoke test.
- Complete search → geography → evidence detail → original source journeys across all three products have not been exercised on mobile, tablet and desktop.
- Observatory SPA route requests returned HTTP 200 shells; that does not establish that every client-side interaction and data state is correct.

## Milestone 2 — evidence inventory and national source audit

**Current production main versus draft source-readiness branches**

- Production main source registry remains at its previous baseline; it has not been changed by these draft PRs.
- PR #52's source-audit branch contains 106 registry entries, including the public NASCP aggregate-dashboard source.
- PR #60's continuation branch contains 108 registry entries after adding IDSP and the NBS SDG portal and refreshing Open Treasury and NBS GDP source metadata.
- The production snapshot API remains at 104 observations, 28 catalogue-only leads and 12 reconciliation notes, last checked 12 November 2026. No new numeric observation or new dataset integration was added.
- The Brain source consumer accepts all 104 live observations; no source is promoted from catalogue-only status into numeric evidence.

**Source-by-source decisions recorded in PR #52 and PR #60**

- **NBS GDP:** Q3 2026 report listed in the official NBS catalogue as published 30 November 2026, in a ZIP containing PDF and Excel workbook. Direct workbook retrieval and extraction remain incomplete; no 4.99% figure from a secondary government release is substituted for the original NBS observation.
- **NBS CPI:** October 2026 report surfaced in NBS catalogue search metadata, dated 16 November; direct archive retrieval and workbook extraction remain unverified. Preserve the 2024 base year and 2023 weight reference.
- **NBS NLFS:** latest study located covers Q2 2024–Q2 2025; no 2026 release confirmed. Keep national estimates separate from unsupported state-level precision.
- **Budget Office Q2 2026 BIR:** public report listing dated 7 November 2026; PDF extraction, table validation and reuse conditions remain outstanding. Federal figures do not establish state or local spending.
- **Open Treasury:** official HTTPS portal and PDF/Excel report formats are now located. The 2026 daily-payment page lists January–October reports, but direct file retrieval, actual completeness, missing months and reuse terms remain unverified.
- **IDSP:** official portal states 18 MDAs are onboarded and describes role/classification-based access. No public API or anonymous bulk-download contract was confirmed; choose and validate individual datasets rather than ingesting the portal as one dataset.
- **Nigeria SDG portal:** downloadable bundle is listed at 2.3 MB and states a last update of 15 December 2025. It is not a current 2026 feed; reconcile indicator-level vintages and metadata.
- **MSDAT / NHMIS:** MSDAT combines routine, survey and global-estimate sources and describes national, zonal, state and LGA views. Metric-level source, method, period and geography must remain distinct; no public API or bulk-export contract was confirmed.
- **HFR:** read-only REST/FHIR documentation exists, but an approved API key or authorised download and written data-use conditions are required.
- **NASCP:** use only public non-identifiable aggregates; keep restricted NDR/NDARS and patient-level information outside the public Observatory.
- **No new numeric dataset has been integrated in this milestone.** Catalogue and source-readiness records are not numeric observations.

## Milestone 3 — Civic Mandate learning-first completion

PR #91 contains nine learning subjects covering citizenship, rights and responsibilities, government structure, public institutions, democratic participation, public information, community development and responsible institutional engagement. The branch preview's `/learn` and `/methodology` routes return HTTP 200. Production `/learn` remains 404 until PR #91 is accepted and released; no production change has been made.

The published-record boundary is live and verified: 24 published-only records, explicitly unverified, with no reporter contact or internal-review fields in the public response. The community-observation endpoint remains blocked by the Notion integration permission issue above.

## Milestone 4 — Civic Brain source quality and overlap resolution

- PRs #41 and #44 are closed unmerged; neither proposal was merged wholesale.
- The earlier broad PR #49 and unstacked consumer PR #50 are closed unmerged.
- PR #51 is the selected narrow read-only Observatory consumer, stacked on PR #48. It validates the source contract, source IDs, publisher hosts, classifications, geography, limitations and coverage; catalogue leads never become numeric evidence.
- A live audit found that IMF Article IV and World Bank/ITU WDI observations are classified as `official_source` by the Observatory registry. The Brain client was corrected to match. All 104 live observations now pass the client and trusted-brief publisher-host checks.
- The combined PR #48 + PR #51 code passed Civic Brain security/acceptance checks and production bundle build at `0b735449bde3aa2c9b4e96f8658c2138bdb27d09`. The temporary validation PR was closed without merge.
- The Observatory remains the sole evidence registry owner. No duplicate database or source registry was introduced.

## Milestone 5 — public methodology and release boundaries

The fuller NDEO in-app `/methodology` page and navigation are already part of Observatory PR #50. It covers source assessment, provenance, evidence classes, geography, indicator interpretation, public-finance stages, community-record boundaries, privacy, corrections and limitations. The duplicate shorter methodology PR #53 was closed to avoid overwriting the fuller page.

The source-readiness review and three-product ledger are maintained in Observatory PR #52 and its stacked continuation PR #60. No public API logic or numeric observation set is changed by those documentation/source-registry updates.

## Blockers / not yet implemented

1. **Notion permission:** connect the Street Mandate integration to the ISEYC Community Observations data source. Do not make the database public. Retest the production observations endpoint after access is granted.
2. **Primary-source extraction:** retrieve and validate NBS Q3 2026 GDP and October 2026 CPI workbooks and the Budget Office Q2 2026 BIR PDF; preserve table references, definitions, periods and licensing.
3. **Authenticated data access:** obtain approved HFR API access or download; validate MSDAT/NHMIS extracts and NASCP aggregate series and terms.
4. **Open Treasury and IDSP:** verify direct file/API access, completeness, dataset-level access classes, metadata and reuse conditions.
5. **SDG freshness:** obtain a newer official SDG bundle or keep the December 2025 vintage explicitly dated.
6. **Live chat and journey QA:** run a real Civic Brain chat POST and complete cross-product journeys on mobile, tablet and desktop.
7. **Preview access:** the Vercel account build-rate limit currently blocks fresh previews for several latest draft heads. GitHub CI success does not prove a current Vercel preview or live runtime.
8. **Release acceptance:** review all draft PRs, verify exact-head CI and preview status, resolve blockers and obtain explicit release approval before any merge or production deployment.

## Release boundary

All product changes remain on draft PRs. CI success means a change passed its configured checks; a preview success is not live cross-product runtime verification. Source freshness remains distinct from catalogue review. No draft PR has been merged, no production deployment has been initiated, and IDCC has not been accessed or modified.
