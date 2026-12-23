import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import foodDataset from "../data/indicators/food-affordability-2026.json" with { type: "json" };
import foodMetadata from "../data/indicators/food-affordability-metadata-2026.v1.json" with { type: "json" };
import macroDataset from "../data/indicators/ndeo-macro-2026.v1.json" with { type: "json" };
import electricityDataset from "../data/indicators/ndeo-electricity-2025-q4.v1.json" with { type: "json" };
import publicationRegister from "../data/evidence/publication-register.v1.json" with { type: "json" };
import canonicalSchema from "../contracts/evidence/canonical-evidence-record.v1.schema.json" with { type: "json" };
import {
  buildFoodRecords,
  buildMacroRecords,
  buildElectricityRecords,
  canonicalDatasets,
} from "../src/lib/ndeo/canonicalAdapters.js";
import {
  canTransition,
  nextLifecycleStage,
  selectPublishedRecords,
  validateApprovalEntry,
  validateCanonicalDataset,
  validateEvidenceRecord,
} from "../src/lib/ndeo/evidenceLifecycle.js";
import { createCanonicalHandler } from "../api/evidence/canonical-records.js";
import foodAffordabilityLegacy from "../api/evidence/food-affordability.js";
import sourceSnapshotsLegacy from "../api/evidence/source-snapshots.js";
import snapshotsLegacy from "../api/evidence/snapshots.js";

function request(handler, url = "/api/evidence/canonical-records", method = "GET") {
  const res = {
    statusCode: 200,
    headers: {},
    body: "",
    setHeader(name, value) { this.headers[name] = value; },
    end(body = "") { this.body = body; },
  };
  handler({ method, url }, res);
  return { statusCode: res.statusCode, headers: res.headers, body: res.body ? JSON.parse(res.body) : null, raw: res.body };
}

const approvedRegister = () => {
  const copy = JSON.parse(JSON.stringify(publicationRegister));
  const entry = copy.datasets.find((item) => item.datasetId === "ndeo-nbs-macro-2026");
  Object.assign(entry, {
    lifecycleStage: "PUBLISHED",
    publicationStatus: "published",
    reviewer: "test-reviewer",
    approver: "test-approver",
    reviewedAt: "2026-12-18T12:00:00Z",
    reviewDecision: "approved",
    approvalTimestamp: "2026-12-19T12:00:00Z",
    approvalDecision: "approved",
    evidenceVersion: entry.datasetVersion,
    publishedVersion: "2026-12-19-v1",
    correctionHistory: [{
      version: "2026-12-19-v1",
      reason: "Publication gate test fixture",
      recordedAt: "2026-12-19T12:00:00Z",
      recordedBy: "test-approver",
    }],
  });
  return copy;
};

describe("NDEO canonical dataset consolidation", () => {
  it("produces valid canonical records for every consolidated dataset", () => {
    expect(canonicalSchema.title).toContain("CanonicalEvidenceRecord");
    const counts = {
      "ndeo-nbs-food-affordability-2026": buildFoodRecords(),
      "ndeo-nbs-macro-2026": buildMacroRecords(),
      "ndeo-nbs-electricity-2025-q4": buildElectricityRecords(),
    };
    expect(Object.keys(counts)).toEqual([...publicationRegister.datasets.map((item) => item.datasetId)]);
    expect(counts["ndeo-nbs-food-affordability-2026"]).toHaveLength(80);
    expect(counts["ndeo-nbs-macro-2026"]).toHaveLength(9);
    expect(counts["ndeo-nbs-electricity-2025-q4"]).toHaveLength(12);
    for (const [datasetId, records] of Object.entries(counts)) {
      const entry = publicationRegister.datasets.find((item) => item.datasetId === datasetId);
      expect(entry.recordCount).toBe(records.length);
      expect(validateCanonicalDataset(datasetId, records, entry).ok).toBe(true);
      const ids = new Set(records.map((record) => record.recordId));
      expect(ids.size).toBe(records.length);
    }
  });

  it("keeps one canonical food dataset with IDCC metadata and explicit geography mapping", () => {
    const records = buildFoodRecords();
    const items = records.filter((record) => record.recordId.startsWith("nbs-food-price-"));
    expect(items).toHaveLength(42);
    expect(foodMetadata.datasetId).toBe("ndeo-nbs-food-affordability-2026");
    expect(foodMetadata.companionOf).toBe("data/indicators/food-affordability-2026.json");
    expect(foodMetadata.geographyMapping).toEqual([
      expect.objectContaining({ rawLabel: "Abuja", normalizedLabel: "FCT (Abuja)" }),
    ]);
    const rice = items.find((record) => record.recordId === "nbs-food-price-local-rice-broken-2026-05");
    expect(rice).toBeTruthy();
    expect(rice.disaggregation.category).toBeTruthy();
    expect(rice.disaggregation.itemId).toBe("local-rice-broken");
    expect(Object.keys(rice.disaggregation.zones)).toEqual([
      "North Central", "North East", "North West", "South East", "South South", "South West",
    ]);
    expect(Number.isFinite(rice.disaggregation.zones["North Central"])).toBe(true);
    expect(items.every((record) => record.disaggregation.zones &&
      Object.values(record.disaggregation.zones).every(Number.isFinite))).toBe(true);
    expect(rice.publisher).toBe("National Bureau of Statistics (NBS)");
    expect(rice.referencePeriod).toBe("2026-05");
    expect(rice.sourceUrl).toMatch(/^https:\/\/microdata\.nigerianstat\.gov\.ng\//);
    expect(rice.integrity.archiveSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(rice.integrity.workbookSha256).toMatch(/^[a-f0-9]{64}$/);
    // Raw NBS wording is retained; normalized label is separate.
    const crayfish = items.find((record) => record.disaggregation.highestStatePublished?.includes("Abuja"));
    expect(crayfish).toBeTruthy();
    expect(crayfish.disaggregation.highestStatePublished).toContain("Abuja");
    expect(crayfish.disaggregation.normalizedHighestState.state).toBe("FCT (Abuja)");
    expect(records.filter((record) => record.recordId.startsWith("nbs-cohd-state-"))).toHaveLength(37);
    expect(records.some((record) => record.recordId === "nbs-cohd-national-2026-04")).toBe(true);
  });

  it("keeps October and November CPI as distinct periods and preserves GDP values", () => {
    const records = buildMacroRecords();
    const october = records.find((record) => record.recordId === "nbs-cpi-all-items-yoy-2026-10");
    const november = records.find((record) => record.recordId === "nbs-cpi-all-items-yoy-2026-11");
    expect(october.referencePeriod).toBe("2026-10");
    expect(october.value).toBe(14.06);
    expect(november.referencePeriod).toBe("2026-11");
    expect(november.value).toBe(13.921);
    expect(november.integrity.status).toBe("not_available");
    expect(november.integrity.archiveSha256).toBeNull();
    expect(november.disaggregation.monthlySeries).toHaveLength(35);
    expect(november.disaggregation.stateRows).toHaveLength(37);
    expect(records.find((record) => record.recordId === "nbs-cpi-food-yoy-2026-11").value).toBe(17.9446);
    expect(records.find((record) => record.recordId === "nbs-cpi-core-yoy-2026-11").value).toBe(11.4852);
    expect(macroDataset.november2026Cpi.dataset.series[0].period).toBe("2024-jan");
    expect(records.find((record) => record.recordId === "nbs-real-gdp-growth-q2-2026").value).toBe(4.43);
    expect(records.find((record) => record.recordId === "nbs-real-gdp-growth-q3-2026").value).toBe(4.99);
    const cbn = records.find((record) => record.recordId === "cbn-oct-2026-food-inflation-yoy");
    expect(cbn.publisher).toContain("Central Bank of Nigeria");
    expect(cbn.value).toBe(19.13);
    expect(records.find((record) => record.recordId === "nbs-cpi-all-items-yoy-2026-10").publisher).toContain("National Bureau of Statistics");
  });

  it("migrates electricity distribution data without conflating it with access indicators", () => {
    const records = buildElectricityRecords();
    const headline = records[0];
    expect(headline.value).toBe(12163412);
    expect(headline.disaggregation.meteredCustomers).toBe(6966584);
    expect(headline.disaggregation.energyGwh).toBe(6627.56);
    expect(headline.disaggregation.revenueMillionNgn).toBe(630932.31);
    expect(headline.disaggregation.isAccessIndicator).toBe(false);
    expect(headline.disaggregation.measureClass).toBe("electricity_distribution_operations");
    expect(headline.integrity.status).toBe("not_available");
    expect(headline.publicationDate).toBeNull();
    expect(headline.limitations.join(" ")).toMatch(/Aba Power/);
    expect(headline.limitations.join(" ")).toMatch(/World Bank or ITU access-to-electricity/i);
    expect(records.filter((record) => record.recordId.startsWith("nbs-electricity-disco-"))).toHaveLength(11);
    expect(electricityDataset.measureDistinction.isAccessIndicator).toBe(false);
  });
});

describe("Fail-closed publication lifecycle", () => {
  it("advances one lifecycle step at a time and never leaves PUBLISHED", () => {
    expect(nextLifecycleStage("INGESTED")).toBe("VALIDATED");
    expect(nextLifecycleStage("VALIDATED")).toBe("REVIEWED");
    expect(nextLifecycleStage("REVIEWED")).toBe("APPROVED");
    expect(nextLifecycleStage("APPROVED")).toBe("PUBLISHED");
    expect(nextLifecycleStage("PUBLISHED")).toBeNull();
    expect(canTransition("INGESTED", "APPROVED")).toBe(false);
    expect(canTransition("REVIEWED", "APPROVED")).toBe(true);
    expect(canTransition("PUBLISHED", "REVIEWED")).toBe(false);
  });

  it("rejects malformed, unhashed, superseded and mis-scoped records", () => {
    const [record] = buildFoodRecords();
    expect(validateEvidenceRecord(record).ok).toBe(true);
    expect(validateEvidenceRecord({ ...record, value: "NaN" }).ok).toBe(false);
    expect(validateEvidenceRecord({ ...record, evidenceType: "model_output" }).ok).toBe(false);
    expect(validateEvidenceRecord({ ...record, integrity: { ...record.integrity, status: "not_available" } }).ok).toBe(false);
    expect(validateEvidenceRecord({ ...record, integrity: { ...record.integrity, workbookSha256: "abc" } }).ok).toBe(false);
    expect(validateEvidenceRecord({ ...record, validation: { status: "passed", checks: [{ id: "x", passed: false, detail: "failed" }] } }).ok).toBe(false);
    expect(validateEvidenceRecord({ ...record, supersession: { status: "superseded", supersededBy: null } }).ok).toBe(false);
    expect(validateEvidenceRecord({ ...record, sourceUrl: "http://example.com" }).ok).toBe(false);
    expect(validateEvidenceRecord({ ...record, datasetId: undefined }).ok).toBe(false);
  });

  it("keeps every unapproved dataset unpublished with no leaked record values", () => {
    for (const entry of publicationRegister.datasets) {
      expect(entry.lifecycleStage).toBe("VALIDATED");
      expect(entry.publicationStatus).toBe("not_published");
      expect(entry.reviewer).toBeNull();
      expect(entry.approver).toBeNull();
      expect(entry.approvalDecision).toBe("pending");
      expect(validateApprovalEntry(entry, entry.datasetId).ok).toBe(false);
    }
    const records = buildMacroRecords();
    const entry = publicationRegister.datasets.find((item) => item.datasetId === "ndeo-nbs-macro-2026");
    const selected = selectPublishedRecords("ndeo-nbs-macro-2026", records, entry);
    expect(selected.status).toBe("not_published");
    expect(selected.records).toEqual([]);
    expect(selected.publicationStatus).toBe("not_published");
    expect(JSON.stringify(selected)).not.toContain("13.921");
  });

  it("fails closed when approval evidence is incomplete or records fail validation", () => {
    const records = buildMacroRecords();
    const approved = approvedRegister().datasets.find((item) => item.datasetId === "ndeo-nbs-macro-2026");
    expect(validateApprovalEntry(approved, "ndeo-nbs-macro-2026").ok).toBe(true);
    for (const field of ["reviewer", "approver", "approvalTimestamp", "publishedVersion", "evidenceVersion"]) {
      const missing = { ...approved, [field]: field === "approvalTimestamp" ? null : "" };
      expect(validateApprovalEntry(missing, "ndeo-nbs-macro-2026").ok).toBe(false);
      expect(selectPublishedRecords("ndeo-nbs-macro-2026", records, missing).status).toBe("not_published");
    }
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", records, { ...approved, approvalDecision: "pending" }).status).toBe("not_published");
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", records, { ...approved, reviewer: " Test-Approver " }).status).toBe("not_published");
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", records, { ...approved, reviewDecision: "pending" }).status).toBe("not_published");
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", records, { ...approved, reviewedAt: null }).status).toBe("not_published");
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", records, approved).status).toBe("ok");
    const failedValidation = [{ ...records[0], validation: { status: "failed", checks: [{ id: "x", passed: false, detail: "failed" }] } }];
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", failedValidation, approved).status).toBe("invalid");
    const supersededOnly = [{ ...records[0], supersession: { status: "superseded", supersededBy: "replacement", correctedBy: null } }];
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", supersededOnly, approved).records).toEqual([]);
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", supersededOnly, approved).status).toBe("empty");
    const corrupt = [{ ...records[0], value: Number.NaN }];
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", corrupt, approved).status).toBe("invalid");
    const duplicate = [records[0], { ...records[0] }];
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", duplicate, approved).status).toBe("invalid");
    const wrongDataset = [{ ...records[0], datasetId: "other-dataset" }];
    expect(selectPublishedRecords("ndeo-nbs-macro-2026", wrongDataset, approved).status).toBe("invalid");
  });

  it("adds reviewer, approver, published version and correction history only after approval", () => {
    const records = buildMacroRecords();
    const approved = approvedRegister().datasets.find((item) => item.datasetId === "ndeo-nbs-macro-2026");
    const selected = selectPublishedRecords("ndeo-nbs-macro-2026", records, approved);
    expect(selected.status).toBe("ok");
    expect(selected.records).toHaveLength(9);
    expect(selected.records[0].review).toEqual({
      reviewer: "test-reviewer",
      approver: "test-approver",
      approvalTimestamp: "2026-12-19T12:00:00Z",
      approvalDecision: "approved",
    });
    expect(selected.records[0].publication).toEqual({
      status: "published",
      publishedVersion: "2026-12-19-v1",
      publishedAt: "2026-12-19T12:00:00Z",
    });
    expect(selected.correctionHistory).toHaveLength(1);
    const superseded = [{ ...records[0], supersession: { status: "superseded", supersededBy: "nbs-real-gdp-growth-q4-2026", correctedBy: null } }];
    expect(validateCanonicalDataset("ndeo-nbs-macro-2026", superseded, { datasetId: "ndeo-nbs-macro-2026", recordCount: 1 }).ok).toBe(true);
  });
});

describe("Canonical publication endpoint", () => {
  const handler = createCanonicalHandler();

  it("lists canonical dataset status without exposing unpublished values", () => {
    const response = request(handler, "/api/evidence/canonical-records?index=1");
    expect(response.statusCode).toBe(200);
    expect(response.body.contractVersion).toBe("2.0.0");
    expect(response.body.datasets).toHaveLength(3);
    expect(response.body.datasets.every((item) => item.publicationStatus === "not_published")).toBe(true);
    expect(response.raw).not.toContain("13.921");
  });

  it("returns not_published, never empty or unpublished values, for validated datasets", () => {
    const response = request(handler, "/api/evidence/canonical-records?dataset=ndeo-nbs-macro-2026");
    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("not_published");
    expect(response.body.publicationStatus).toBe("not_published");
    expect(response.body.recordCount).toBe(0);
    expect(response.body.records).toEqual([]);
    expect(response.body.note).toMatch(/no completed approval record/i);
    expect(response.headers["Cache-Control"]).toBe("no-store");
    expect(response.raw).not.toContain("13.921");
    expect(response.raw).not.toContain("4.43");
  });

  it("rejects missing, unknown and unsupported requests", () => {
    expect(request(handler).statusCode).toBe(400);
    expect(request(handler, "/api/evidence/canonical-records?dataset=unknown").statusCode).toBe(404);
    expect(request(handler, "/api/evidence/canonical-records?dataset=ndeo-nbs-macro-2026", "POST").statusCode).toBe(405);
    expect(request(handler, "/api/evidence/canonical-records", "OPTIONS").statusCode).toBe(204);
    const options = request(handler, "/api/evidence/canonical-records", "OPTIONS");
    expect(options.headers["Access-Control-Allow-Origin"]).toBe("*");
  });

  it("fails closed on a malformed publication register or record count mismatch", () => {
    const missingCount = JSON.parse(JSON.stringify(publicationRegister));
    delete missingCount.datasets[0].recordCount;
    const missingCountResponse = request(createCanonicalHandler(missingCount), "/api/evidence/canonical-records?dataset=ndeo-nbs-food-affordability-2026");
    expect(missingCountResponse.statusCode).toBe(500);
    expect(missingCountResponse.body.error).toBe("DATASET_VALIDATION_FAILED");
    expect(missingCountResponse.body.records).toEqual([]);
    expect(missingCountResponse.headers["Cache-Control"]).toBe("no-store");

    const malformed = JSON.parse(JSON.stringify(publicationRegister));
    malformed.datasets = null;
    const badRegister = request(createCanonicalHandler(malformed), "/api/evidence/canonical-records?index=1");
    expect(badRegister.statusCode).toBe(500);
    expect(badRegister.body.error).toBe("PUBLICATION_REGISTER_INVALID");

    const mismatch = JSON.parse(JSON.stringify(publicationRegister));
    mismatch.datasets[0].recordCount = 1;
    const mismatchResponse = request(createCanonicalHandler(mismatch), "/api/evidence/canonical-records?dataset=ndeo-nbs-food-affordability-2026");
    expect(mismatchResponse.statusCode).toBe(500);
    expect(mismatchResponse.body.error).toBe("DATASET_VALIDATION_FAILED");
    expect(mismatchResponse.body.records).toEqual([]);
  });

  it("serves records with approval evidence and supported schemas only", () => {
    const approved = request(createCanonicalHandler(approvedRegister()), "/api/evidence/canonical-records?dataset=ndeo-nbs-macro-2026");
    expect(approved.statusCode).toBe(200);
    expect(approved.body.status).toBe("ok");
    expect(approved.body.publicationStatus).toBe("published");
    expect(approved.body.recordCount).toBe(9);
    expect(approved.body.records).toHaveLength(9);
    expect(approved.body.records[0].publication.publishedVersion).toBe("2026-12-19-v1");
    expect(approved.headers["Cache-Control"]).toContain("public");
    expect(approved.body.approval.reviewer).toBe("test-reviewer");
    expect(approved.body.correctionHistory).toHaveLength(1);

    const incomplete = approvedRegister();
    delete incomplete.datasets.find((item) => item.datasetId === "ndeo-nbs-macro-2026").approver;
    const denied = request(createCanonicalHandler(incomplete), "/api/evidence/canonical-records?dataset=ndeo-nbs-macro-2026");
    expect(denied.statusCode).toBe(200);
    expect(denied.body.status).toBe("not_published");
    expect(denied.body.records).toEqual([]);
  });

  it("exposes no private operational or review-note fields in the public envelope", () => {
    const response = request(createCanonicalHandler(approvedRegister()), "/api/evidence/canonical-records?dataset=ndeo-nbs-macro-2026");
    const keys = Object.keys(response.body);
    expect(keys).not.toContain("reviewNotes");
    expect(keys).not.toContain("internalNotes");
    expect(response.raw).not.toMatch(/submitter|phone|e-mail|password|secret|token/i);
    expect(canonicalDatasets["ndeo-nbs-macro-2026"].buildRecords()).toHaveLength(9);
  });
});

describe("Legacy evidence endpoint retirement", () => {
  it("blocks all pre-canonical public evidence routes without returning values", () => {
    for (const handler of [foodAffordabilityLegacy, sourceSnapshotsLegacy, snapshotsLegacy]) {
      const response = request(handler);
      expect(response.statusCode).toBe(410);
      expect(response.body.status).toBe("deprecated");
      expect(response.body.error).toBe("LEGACY_EVIDENCE_ROUTE_RETIRED");
      expect(response.headers["Cache-Control"]).toBe("no-store");
      expect(response.raw).not.toMatch(/1589\.46|1560\.56|4\.43|14\.06/);
    }
  });

  it("keeps preflight available while rejecting writes on retired routes", () => {
    for (const handler of [foodAffordabilityLegacy, sourceSnapshotsLegacy, snapshotsLegacy]) {
      expect(request(handler, "/legacy", "OPTIONS").statusCode).toBe(204);
      expect(request(handler, "/legacy", "POST").statusCode).toBe(405);
    }
  });
});

describe("NDEO public product identity and canonical UI boundary", () => {
  it("uses the official NDEO name in page metadata and navigation", () => {
    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
    const layout = readFileSync(resolve(process.cwd(), "src/design/layout.tsx"), "utf8");
    const overview = readFileSync(resolve(process.cwd(), "src/pages/Overview.tsx"), "utf8");
    expect(html).toContain("Nigeria Development & Evidence Observatory");
    expect(layout).toContain("Nigeria Development &amp; Evidence Observatory");
    expect(layout).toContain(">NDEO</a>");
    expect(overview).toContain("ISEYC · Nigeria Development & Evidence Observatory");
  });

  it("renders national evidence from the canonical API and never from retired snapshot routes", () => {
    const component = readFileSync(resolve(process.cwd(), "src/components/NationalSnapshots.tsx"), "utf8");
    expect(component).toContain("/api/evidence/canonical-records?index=1");
    expect(component).toContain("/api/evidence/canonical-records?dataset=");
    expect(component).not.toContain("/api/evidence/source-snapshots");
    expect(component).not.toContain("/api/evidence/snapshots");
    expect(component).toContain("No canonical evidence is currently published");
  });
});

describe("NDEO publication register matches retired public endpoint behaviour", () => {
  it("does not describe retired public evidence endpoints as compatibility feeds", () => {
    const register = JSON.parse(readFileSync(new URL("../data/evidence/publication-register.v1.json", import.meta.url), "utf8"));
    const retired = register.legacyEndpoints.filter((entry) => entry.path !== "/api/evidence/observations");
    expect(retired).toHaveLength(3);
    expect(retired.every((entry) => entry.status === "retired")).toBe(true);
    expect(register.policy.currentStateNote).toContain("HTTP 410");
  });
});
