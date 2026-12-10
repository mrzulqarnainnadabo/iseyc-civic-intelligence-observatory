# National source readiness review — 10 December 2026

**Purpose:** Refresh the source-by-source acquisition decisions for the Observatory. This is a source audit, not a claim that the listed sources have been integrated.

## Executive decision

The existing Observatory source registry remains a discovery and assessment catalogue. The national source-snapshot API currently exposes 104 curated observations, 28 catalogue-only leads and 12 reconciliation notes, last checked 12 November 2026. These are dated transcriptions, not live publisher feeds. Refreshing the source inventory does not make those observations current.

No new NBS, Budget Office, Open Treasury, IDSP, labour-force or SDG numeric series was ingested in this review. The most useful near-term candidates are NBS CPI and the Budget Office Q2 2026 federal Budget Implementation Report, but both require extraction, methodology review and row-level validation before they become observations.

## Source-by-source status

| Publisher / source | Dataset or material found | Publication / reference period | Geography and method | Access and reuse | Decision |
|---|---|---|---|---|---|
| National Bureau of Statistics — CPI | Monthly CPI reports and spreadsheet tables; official catalogue describes 2024 price base, 2023 weight reference, 934 product varieties and 13 COICOP divisions | NBS search-index metadata surfaced an October 2026 report dated 16 Nov 2026; the directly opened catalogue page returned older visible materials through June 2026 | National, urban/rural and state profiles where included in each release; price-index methodology, not household-specific inflation | PDF/XLSX archive is listed, but direct October archive retrieval and extraction were not completed; catalogue and report-specific reuse conditions must be checked | **Public document / spreadsheet candidate; not integrated.** Resolve the discrepancy between indexed October listing and directly accessible catalogue content; download and validate workbook, table definitions, base/weights and state coverage |
| NBS — Nigeria Labour Force Survey | NBS microdata catalogue currently surfaces the combined NLFS Q2 2024–Q2 2025 study and Q1 2024 study | Latest featured study visible in the catalogue spans Q2 2024 to Q2 2025; no 2026 NLFS release was confirmed in this review | Survey designed for quarterly national estimates; NBS documentation cautions against deriving unsupported population totals from early weights. State presence in sample does not establish state-level precision | Catalogue provides study metadata and public-use data-file indicators; record-level terms and microdata conditions require review | **Public-use catalogue candidate; no new integration.** Keep national estimates separate from state estimates; inspect sample design, weights, questionnaire, non-response and comparability before extraction |
| Budget Office of the Federation — quarterly BIR | Second Quarter 2026 Budget Implementation Report; Q1 2026 report also listed | Q2 2026 report published 7 Nov 2026; Q1 report listed 2 Nov 2026 | Federal government budget implementation; quarterly fiscal report. It does not describe state or local spending | Public PDF listing; Q2 file is approximately 2.1 MB. No machine-readable API or licence for redistribution was confirmed | **Public document; not integrated.** Extract only with page/table references, budget version, MDA, economic/functional classification, accounting basis and period. Keep appropriation, release and cash expenditure separate |
| Office of the Accountant-General — Open Treasury | Portal sections list Daily Treasury Statements, Daily Payment Reports, Monthly Budget Performance (PDF and Excel), Monthly Fiscal Accounts, Quarterly Budget Performance, Quarterly Financial Statements and Annual General Purpose Financial Statements | Portal search result shows month-based reports; current completeness and latest available month could not be verified directly | Federal MDAs; payment and budget reporting, not state/LGA coverage | Portal was discoverable through search, but direct retrieval was unavailable in this review. Registry URL remains HTTP pending HTTPS confirmation; reuse terms and completeness are unconfirmed | **Access / integrity review.** Do not ingest until HTTPS, source integrity, data dictionary, reporting coverage, update cadence and reuse terms are confirmed |
| Integrated Data Sharing Portal (IDSP) | Official portal describes a data catalogue covering national accounts, prices and demographic indicators; landing page claims 18 MDAs and 5,000+ statistical resources | Portal landing page reviewed 10 Dec 2026; no dataset-specific vintage established | Multi-MDA macroeconomic data warehouse. The user manual describes dataset catalogue/resource access and role-based user permissions | Public catalogue and policy/manual documents are visible; dataset-level download/API route, access class and licence must be checked separately. Data management policy distinguishes unrestricted and restricted data | **Catalogue / authenticated-access assessment.** Do not scrape or ingest catalogue totals. Select a named dataset and verify its publisher, access class, metadata, licence and export route first |
| NBS Nigeria SDG data portal | Downloadable national SDG indicator bundle | Portal states data last updated 15 Dec 2025 | Nigeria indicator series; each indicator has its own custodian, period, definition and geographic coverage | 2.3 MB ZIP is advertised by the portal; dataset-specific metadata and reuse conditions must be retained | **Public structured candidate but stale.** Do not present as current 2026 evidence. Reconcile each series to the UN Global SDG database and indicator metadata before use |
| UN Global SDG Indicators Database | Global indicator database and metadata repository | Database page states latest data update 30 Sep 2026; metadata repository indicates 1 Oct 2026 metadata vintage | Country/region series compiled by the UN system and designated data compilers; indicator-specific methods and vintages | Public dissemination interface and metadata downloads; source-specific attribution and terms apply | **Metadata and cross-check source, not a substitute for Nigerian primary releases.** Preserve country, series, compiler, period and metadata version |

## What is implementable now

1. **Do not add a new numeric observation solely from a search result or portal landing page.** The NBS October 2026 CPI release and Budget Office Q2 2026 BIR are document candidates, not extracted datasets.
2. **Prioritise one NBS CPI workbook extraction.** Capture headline, food, core, urban/rural and state rows only where the workbook provides them. Preserve the 2024 base year and 2023 weight reference. Do not mix pre- and post-rebasing series without an official bridge.
3. **Prioritise one federal Q2 2026 BIR extraction.** Keep federal results separate from state budget evidence. Capture source page/table references and denominators. Do not call expenditure project delivery.
4. **Do not integrate IDSP as a single dataset.** Select individual datasets after access-class, metadata, publisher and reuse checks.
5. **Do not treat Open Treasury's portal inventory as proof of complete payment disclosure.** Establish actual months, MDA coverage, missing files, file hashes and reporting definitions first.
6. **Keep NLFS national-level by default.** Use only the precision and reporting domains supported by the survey design and the relevant release.
7. **Use Nigeria's SDG bundle as a dated source, not as a current 2026 feed.** The last stated update is 15 December 2025.

## Shared validation requirements

Every future import must retain:
- original publisher and exact source URL;
- dataset title and file/table/API identifier;
- publication date, retrieval timestamp and reference period;
- geography and the source's actual reporting domain;
- indicator definition, unit, numerator/denominator and method;
- source vintage, revisions and any transformation;
- licence/reuse conditions and access classification;
- missingness, exclusions, limitations and reconciliation notes;
- source file hash and parser/version where a file is transformed.

A national observation cannot populate a state, LGA, ward, facility or community view. A missing row is unknown, not zero. An official announcement is not implementation evidence. A budget allocation is not expenditure, and expenditure is not verified delivery.

## Review boundary

This review does not modify the evidence registry, import new observations, change public APIs, alter Civic Mandate privacy boundaries, or change production deployments. The next ingestion should be a separately reviewed, test-covered change after the original source file and licence are verified.
