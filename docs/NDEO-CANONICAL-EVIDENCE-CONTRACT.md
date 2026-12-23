# NDEO canonical evidence contract and publication gate

Status: implementation under review. No dataset is approved for publication by this branch.

## Institutional ownership

| Product | Responsibility |
| --- | --- |
| NDEO (this repository) | Sole canonical owner of public development evidence, source provenance, indicator records, validation and publication status. |
| Civic Mandate Nigeria | Community demands, reports, observations and reviewed submissions. It is not a national statistics registry. |
| Civic Brain | Reads published canonical NDEO records and explains them. It does not create or validate evidence. |
| IDCC | Private coordination, research tasks, reviews, approvals and departmental operations. It consumes NDEO public evidence and does not publish it independently. |

## Evidence flow

```text
Original publishers (NBS, CBN, WHO, World Bank, INEC, ministries, research)
        |
        v
NDEO canonical datasets (this repository)
  validation -> publication register -> canonical public API
        |
        +--> Civic Brain (interpretation, source display, limitations)
        +--> IDCC (internal research tasks, review status, read-only viewer)

Community submissions
        |
        v
Civic Mandate Nigeria (dual review, published-only community evidence)
        |
        +--> Civic Brain (clearly labelled community report, never statistical prevalence)
        +--> NDEO (only if separately adopted as verified evidence with its own approval record)
```

The two streams meet only when a community record is explicitly adopted through a separate
evidence record. Community submissions never become official statistics by being stored next
to them.

## Canonical evidence record

Schema: `contracts/evidence/canonical-evidence-record.v1.schema.json`.
Shared validation and lifecycle code: `src/lib/ndeo/evidenceLifecycle.js`.
Dataset adapters: `src/lib/ndeo/canonicalAdapters.js`.

Every record keeps:

- stable `recordId`, `datasetId`, `datasetVersion` and `indicatorId`;
- `publisher`, `sourceUrl`, `publicationDate` (explicit `null` if the source gives no day-level date), `referencePeriod`;
- `geography` level and label, with disaggregation scope where relevant;
- `unit`, `value` and `disaggregation` (null when no disaggregation applies);
- `methodology`, `retrievedAt`;
- `integrity` with an explicit status, SHA-256 values or null, and a note;
- `evidenceType`: `original_source`, `curated_transcription`, `derived_calculation`, `community_report` or `model_interpretation`;
- `validation` status and checks;
- `limitations`;
- `supersession` status and replacement link when corrected or superseded.

`review` and `publication` are added only by the publication gate. A dataset approval
evidence must include reviewer identity, approver identity, approval timestamp, approval
decision, evidence version, published version and correction history.

## Publication lifecycle (fail-closed)

`INGESTED -> VALIDATED -> REVIEWED -> APPROVED -> PUBLISHED`

- A merge, a branch or a successful CI run does not publish a dataset.
- `GET /api/evidence/canonical-records?dataset=<id>` returns records only when the
  publication register entry has `lifecycleStage: "PUBLISHED"`, `publicationStatus: "published"`,
  complete reviewer/approver evidence and every record passes validation.
- If approval evidence is missing, the endpoint returns `status: "not_published"` with
  `records: []`. It never returns unpublished values.
- If records fail validation, the register is malformed, or the record count does not match
  the register, the endpoint returns HTTP 500 `status: "invalid"` and no records.
- `GET /api/evidence/canonical-records?index=1` lists dataset identity and publication
  status only. It never returns values.
- Empty published datasets return `status: "empty"`. A service failure produces an error
  status, never an empty dataset.
- `correctionHistory` on a published dataset records versioned corrections without
  overwriting earlier versions.

Current state: all three canonical datasets are `VALIDATED` with `publicationStatus:
"not_published"`, `reviewer: null`, `approver: null` and `approvalDecision: "pending"`.
The founder approved the institutional architecture, not automatic publication of any
dataset. A named reviewer and approver must record an approval entry before the canonical
endpoint serves any values.

## Dataset reconciliation register

| Dataset | Source | Original repository/path | Canonical path | Periods | Records | Integrity | Validation | Publication |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Food affordability (CoHD + Selected Food Price Watch) | NBS | Observatory PR #61 `data/indicators/food-affordability-2026.json`; IDCC PR #96 `data/ndeo/food-prices-nbs-2026-05.json` | `data/indicators/food-affordability-2026.json` | 2026-04, 2026-05 | 80 canonical records (42 items, 37 state CoHD rows, 1 national CoHD row) | Archive + workbook SHA-256 recorded and independently recomputed on 2026-12-11 | passed | validated, not published |
| National macro (GDP Q2/Q3 2026, CPI Oct/Nov 2026) | NBS; CBN context separately attributed | Observatory PR #61 `national-source-snapshots.json`; IDCC PR #96 `data/ndeo/cpi-nbs-2026-11.json` | `data/indicators/ndeo-macro-2026.v1.json` | 2026-Q2, 2026-Q3, 2026-10, 2026-11 | 9 canonical records | Oct CPI and GDP: handoff hashes only, not independently recomputed. Nov CPI: not available. CBN context: not available. | passed | validated, not published |
| Electricity distribution operations Q4 2025 | NBS | IDCC PR #96 `data/ndeo/electricity-nbs-2025-q4.json` | `data/indicators/ndeo-electricity-2025-q4.v1.json` | 2025-Q4 | 12 canonical records (1 national, 11 DISCOs) | Not available (no hashes recorded) | passed | validated, not published |

### Food dataset decisions

- The two copies contain the same 42 item labels and values. Observatory keeps the
  canonical copy.
- IDCC metadata is preserved on each item: `itemId`, `category`, `isEssential`, `unit`,
  `unitBasis` and normalised state extremes.
- Raw NBS wording is retained. `Abuja` is mapped explicitly to `FCT (Abuja)` in
  `geographyMapping`. No raw label is overwritten.
- Both sets of limitations are merged. Archive and workbook hashes stay attached to each
  release.

### CPI and GDP decisions

- October 2026 CPI headline (14.06%) and November 2026 CPI headline (13.921%) are
  distinct reference periods. They are not conflicting values and neither overwrites the
  other.
- November 2026 CPI keeps the full 35-month series, 37 state rows, food/core/less-farm
  measures and original precision.
- Q2 2026 GDP (4.43%) and Q3 2026 GDP (4.99%) keep their extraction notes and handoff
  hashes.
- CBN food inflation (19.13%) and core inflation (10.78%) stay CBN-attributed context.

### Overlapping PR path

Observatory PR #51 and PR #59 contain overlapping economic indicators with mixed
publisher attribution. This branch does not merge them and does not rewrite them. The
canonical macro dataset uses the primary publisher (NBS) for direct workbook values and
keeps CBN context separately attributed. PR #61 remains the base for this stacked branch;
it is not retargeted or merged by this work.

### Electricity decisions

- DISCO identities, exclusions (Aba Power excluded by the source), periods, units and
  validation checks are preserved.
- The dataset is labelled `measureClass: "electricity_distribution_operations"` and
  `isAccessIndicator: false`. It must not be presented as a World Bank or ITU
  access-to-electricity indicator.

## Versioned public interface

- New canonical interface: `GET /api/evidence/canonical-records?dataset=<id>&index=1`.
  Contract version `2.0.0`.
- Legacy endpoints stay unchanged for compatibility:
  - `/api/evidence/snapshots` (9 curated records) — legacy compatibility, not the
    publication gate.
  - `/api/evidence/source-snapshots` (109 curated observations) — legacy compatibility.
  - `/api/evidence/food-affordability` — returns the consolidated food dataset for the
    existing UI; canonical publication status is read from the canonical endpoint.
  - `/api/evidence/observations` — World Bank WDI pilot gateway, unchanged.
- Consumers migrate to the canonical endpoint. They must not read repository JSON files or
  the legacy snapshot endpoints as canonical national evidence.
- Deprecation: the legacy snapshot contracts are documented as compatibility interfaces.
  They remain until Civic Brain and IDCC finish migration and the founder approves
  retirement.

## Consumer contract

- Civic Brain: canonical records only; preserve publisher, reference period, geography,
  limitations and evidence type; show unknown/missing evidence; fail closed on malformed
  or untrusted responses. Generated model text is interpretation, never evidence.
- IDCC: read-only public view of canonical NDEO records plus private research/review
  workflows. Local `data/ndeo/*` copies are archived migration inputs, not a second
  authority. `/ops/ndeo` stays behind the existing staff-session gate.
- Civic Mandate Nigeria: keep community submissions and institutional evidence separate.
  Evidence Vault remains limited to community-linked review evidence. No change is needed
  in this migration.

## Known limitations and operational dependencies

1. Publication approval: no reviewer or approver record exists for any canonical dataset.
   The canonical endpoint returns `not_published` until a named human records approval.
2. Source integrity: November 2026 CPI and Q4 2025 electricity have no recorded hashes;
   October 2026 CPI and Q2/Q3 2026 GDP hashes are handoff provenance only. Re-retrieval and
   independent hashing are required before stronger integrity claims.
3. Observatory legacy endpoints still serve previously published values under their old
   contracts. Retiring them requires consumer migration and founder approval.
4. Vercel preview/runtime verification is separate from GitHub Actions. A passing build
   does not prove a deployment exists.
5. Production smoke tests on Observatory remain gated by founder confirmation of the
   current production SHA. Live production status is NOT VERIFIED.
