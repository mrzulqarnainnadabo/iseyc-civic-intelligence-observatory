# Nigeria Development & Evidence Observatory

The Nigeria Development & Evidence Observatory (NDEO) is ISEYC's public-interest evidence workspace for examining Nigeria's development, public institutions and communities. It connects published community records with public datasets, source provenance, geography and documented institutional accountability.

It is an early-stage national pilot. It is not a national statistics office, a representative survey, a government service-delivery monitor or a fully integrated national evidence system.

## Product responsibilities

| Product | Responsibility |
|---|---|
| Civic Mandate Nigeria | Community intake, human review, publication and the system of record for CommunityRecords |
| Nigeria Development & Evidence Observatory | Public evidence catalogue, observations, geographic exploration, source provenance and approved briefs |
| Civic Brain | Evidence-grounded analysis, related-record discovery, gap identification and draft briefs for human review |

The products share versioned contracts but retain clear data ownership. See [the product operating model](docs/PRODUCT-OPERATING-MODEL-v1.md) and [national source-readiness assessment](docs/NATIONAL-SOURCE-READINESS-2026-11.md).

## Current implementation

- Published Civic Mandate records are consumed through the versioned, published-only CommunityRecord v0.1 API. An unavailable or malformed v0.1 feed is shown as unavailable; the legacy `/api/pulse` endpoint is not used as a silent fallback.
- The Observatory adapter follows CommunityRecord pagination, preserves stable IDs and source metadata, and fails closed on malformed or truncated feeds; a valid empty v0.1 response remains empty.
- Community Observations are a separate published-only feed, not Civic Mandate demands. The Observatory uses a distinct v0.1 adapter with strict public-field allowlisting, pagination checks and no pulse/demo fallback.
- The observation feed exposes unavailable, invalid, incomplete, empty and ready states separately; a feed outage does not block the rest of the Observatory.
- The Observatory has a separate Evidence Vault v0.1 adapter and displays only published, dual-reviewed records. It validates source provenance, numeric values, geography and explicit observation relationships; it never substitutes the source registry for evidence.
- Three World Bank indicator pilots are defined for national-level observations.
- The Evidence page includes a sourced historical INEC voter-register/PVC snapshot for all 36 states and FCT, with searchable state rows and explicit source arithmetic warnings.
- Dataset-level source readiness is documented for INEC, UBEC, NBS, CBN, NPC, Budget Office, BPP/NOCOPO and health sources.
- The Evidence Gateway and shared civic evidence contracts are present in the repository.
- The source registry is metadata; a listed source is not proof that observations have been ingested.
- The Kaduna PHC pilot has a documented source-readiness assessment covering HFR API-key access, HEFA data-access gaps and the KSPHCB March 2025 workforce baseline; no facility-level PHC observations have been ingested yet.
- Nigeria's state boundaries support geographic navigation; boundary availability is not state-level evidence coverage.
- Institutional responsibility, response and delivery claims require documentary evidence and human review.
- Demonstration fixtures are selected only by an explicit `?demo=1|true|normal|empty|error|slow` query flag. The app displays a persistent `Demonstration data` warning while this adapter is active. Demo records are synthetic and are never the production default.


## Adapter selection and demonstration boundary

The adapter selection path is explicit:

- `src/main.tsx` reads the browser search and HashRouter hash query, then calls `selectAdapter`.
- `src/adapters/index.ts` selects the live adapter by default. Only a recognised `demo` query value selects synthetic fixtures.
- `src/adapters/mandatePulseAdapter.ts` consumes CommunityRecord v0.1 by default. A malformed, truncated or unavailable CommunityRecord feed fails closed; it does not silently fall back to the legacy pulse endpoint.
- `src/adapters/demoAdapter.ts` contains the synthetic records and simulated loading/error states.
- `src/design/layout.tsx` renders the persistent, visible demonstration warning whenever the demo adapter is selected.
- `tests/mandate-pulse-adapter.test.ts` and `tests/adapters.test.ts` cover live default selection, explicit demo selection, valid empty feeds and failure behaviour.

Examples for review only: `/#/?demo=1`, `/#/?demo=empty`, `/#/?demo=error`. Remove the query flag to return to the live adapter. Never present screenshots or records from a demo session as live national evidence.

## Evidence rules

- Published does not mean independently verified.
- Community reports do not establish prevalence or public opinion.
- National observations are not state or LGA observations.
- A budget allocation is not expenditure; expenditure is not verified delivery.
- A named office in a submission is not a verified legal responsibility.
- Empty, unavailable, stale, partial and failed retrieval are different states.
- A malformed or unsupported CommunityRecord contract response fails closed; it is not silently hidden by the pulse fallback.
- AI analysis is a draft, not an institutional finding or approved public brief.

## Development

Requires Node.js 22.22.2 or later and npm 10 or later.

```bash
npm install
npm run dev
npm run verify
npm run build && npm run preview
```

## Deployment boundary

The merged main branch contains the Evidence Gateway implementation, but the Observatory still requires a configured Vercel project and production verification. Do not describe the gateway as publicly operational until the deployed API has been tested against its upstream source.

## Related products

- [Civic Mandate Nigeria](https://2027-street-mandate.vercel.app)
- [Civic Brain](https://iseyc-civic-brain.vercel.app)


Evidence governance: [Community Observation contract](docs/COMMUNITY-OBSERVATION-CONTRACT.md) · [Evidence Vault contract](docs/EVIDENCE-VAULT-CONTRACT-V1.md) · [Kaduna HEFA access review](docs/HEFA-ACCESS-REVIEW-2026-11.md)


National evidence readiness: [Source readiness assessment](docs/NATIONAL-SOURCE-READINESS-2026-11.md) · [State budget source readiness](docs/STATE-BUDGET-SOURCE-READINESS-2026-11.md) · [Community Observation contract](docs/COMMUNITY-OBSERVATION-CONTRACT.md) · [Evidence Vault contract](docs/EVIDENCE-VAULT-CONTRACT-V1.md) · [Kaduna HEFA access review](docs/HEFA-ACCESS-REVIEW-2026-11.md)


## Curated source snapshots

The source snapshot pack contains dated observations, catalogue-only sources and explicit reconciliation notes. It is not a live feed. A source listed in the registry is not proof that its data have been ingested.


## Current evidence inventory

The coordinated NDEO evidence bundle contains 107 registered sources, 110 curated dated observations and 29 catalogue-only or partially integrated sources. The bundle was structurally reviewed on 10 December 2026; individual source publication/update dates vary. It is manually curated and source-attributed, not a live feed or a complete 36-state dataset.

The latest additions are:
- CBN Monetary Policy Communique No.165 (24 November 2026): October headline inflation 14.06%, core inflation 10.78%, food inflation 19.13%, composite PMI 53.2 index points, and gross reserves of US$54.02bn as of 17 November.
- Federal Ministry of Finance Nigeria Economic Update (7 December 2026): Q3 2026 real GDP growth of 4.99% year-on-year, attributed by the Ministry to NBS.

The NBS October CPI report is listed in its official catalogue, but the original PDF/XLSX tables have not yet been extracted. The inspected NBS GDP catalogue page still lists Q1 2026 as its latest report; the Q3 2026 GDP figure is therefore attributed to the Ministry of Finance update, not represented as a direct NBS table transcription. These are national observations and must not be projected into state or LGA values.

See [state budget source readiness](docs/STATE-BUDGET-SOURCE-READINESS-2026-11.md) for the existing state-by-state coverage and limitations.


## Automated quality gates

GitHub Actions validates the source registry, runs the complete test suite, and builds the production application for every pull request. A Vercel preview result is not a substitute for these checks.
