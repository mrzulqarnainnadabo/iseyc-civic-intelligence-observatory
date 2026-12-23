/**
 * Shared NDEO canonical evidence lifecycle and fail-closed publication gate.
 *
 * Pure ESM so the same rules run in Vitest and in the Vercel API functions.
 * No record is publicly authoritative until its dataset has a complete approval
 * entry and every record passes canonical validation.
 */

export const CONTRACT_VERSION = '2.0.0';

export const LIFECYCLE_STAGES = Object.freeze([
  'INGESTED',
  'VALIDATED',
  'REVIEWED',
  'APPROVED',
  'PUBLISHED',
]);

export const EVIDENCE_TYPES = Object.freeze([
  'original_source',
  'curated_transcription',
  'derived_calculation',
  'community_report',
  'model_interpretation',
]);

export const INTEGRITY_STATUSES = Object.freeze([
  'verified_independently_recomputed',
  'independently_hash_recorded',
  'verified_hash_recorded',
  'handoff_recorded_not_independently_recomputed',
  'not_available',
]);

export const SUPERSESSION_STATUSES = Object.freeze(['current', 'superseded', 'corrected']);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const SHA256 = /^[a-f0-9]{64}$/i;

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function nonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validHttpsUrl(value) {
  if (!nonEmpty(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validDateTime(value) {
  if (typeof value !== 'string' || !ISO_DATE_TIME.test(value)) return false;
  return Number.isFinite(new Date(value).getTime());
}

function normalizeIdentity(value) {
  return typeof value === 'string' ? value.trim().toLowerCase().replace(/\s+/g, ' ') : '';
}

export function nextLifecycleStage(current) {
  const index = LIFECYCLE_STAGES.indexOf(current);
  if (index < 0 || index === LIFECYCLE_STAGES.length - 1) return null;
  return LIFECYCLE_STAGES[index + 1];
}

/**
 * Check whether moving from one lifecycle stage to another is permitted.
 * Stages advance one at a time; a PUBLISHED dataset cannot be moved backwards.
 */
export function canTransition(from, to) {
  if (from === to) return true;
  return nextLifecycleStage(from) === to;
}

/**
 * Validate a single canonical evidence record.
 * Returns { ok, errors }. Unknown or unsupported states are rejected.
 */
export function validateEvidenceRecord(record) {
  const errors = [];
  if (!isObject(record)) return { ok: false, errors: ['record must be an object'] };

  for (const key of [
    'recordId', 'datasetId', 'datasetVersion', 'indicatorId', 'title', 'publisher',
    'referencePeriod', 'unit', 'methodology', 'retrievedAt',
  ]) {
    if (!nonEmpty(record[key])) errors.push(`${key} must be a non-empty string`);
  }
  if (!validHttpsUrl(record.sourceUrl)) errors.push('sourceUrl must be a valid https URL');
  if (record.publicationDate !== null && !validDate(record.publicationDate)) {
    errors.push('publicationDate must be an ISO date or explicit null');
  }
  if (!validDate(record.retrievedAt)) errors.push('retrievedAt must be an ISO date');
  if (typeof record.value !== 'number' || !Number.isFinite(record.value)) {
    errors.push('value must be a finite number');
  }
  if (typeof record.valueDisplay === 'string' && !record.valueDisplay.trim()) {
    errors.push('valueDisplay must not be blank when supplied');
  }
  if (!EVIDENCE_TYPES.includes(record.evidenceType)) {
    errors.push('evidenceType is not an approved evidence type');
  }
  if (!isObject(record.geography) || !nonEmpty(record.geography.level) || !nonEmpty(record.geography.label)) {
    errors.push('geography must state level and label');
  }
  if (!isObject(record.integrity) || !INTEGRITY_STATUSES.includes(record.integrity.status)) {
    errors.push('integrity.status is missing or unsupported');
  } else {
    for (const hashKey of ['archiveSha256', 'workbookSha256']) {
      if (record.integrity[hashKey] !== null && !SHA256.test(String(record.integrity[hashKey] || ''))) {
        errors.push(`integrity.${hashKey} must be a 64-hex SHA-256 or explicit null`);
      }
    }
    if (record.integrity.status === 'not_available' &&
        (record.integrity.archiveSha256 !== null || record.integrity.workbookSha256 !== null)) {
      errors.push('integrity.status not_available must not carry hashes');
    }
    if (!nonEmpty(record.integrity.note)) errors.push('integrity.note must explain the integrity state');
  }
  if (!isObject(record.validation) || !['passed', 'failed', 'not_validated'].includes(record.validation.status)) {
    errors.push('validation.status is missing or unsupported');
  } else {
    const checks = record.validation.checks;
    if (!Array.isArray(checks) || checks.length < 1) {
      errors.push('validation.checks must record at least one check');
    } else if (checks.some((check) =>
      !isObject(check) || !nonEmpty(check.id) || typeof check.passed !== 'boolean' || !nonEmpty(check.detail))) {
      errors.push('validation.checks are malformed');
    } else if (record.validation.status === 'passed' && checks.some((check) => check.passed !== true)) {
      errors.push('a passed validation status cannot contain a failed check');
    } else if (record.validation.status === 'failed' && checks.every((check) => check.passed === true)) {
      errors.push('a failed validation status must record at least one failed check');
    }
  }
  if (!Array.isArray(record.limitations) || record.limitations.length < 1 ||
      record.limitations.some((item) => !nonEmpty(item) || item.length > 2000)) {
    errors.push('limitations must be a non-empty array of short strings');
  }
  if (!isObject(record.supersession) || !SUPERSESSION_STATUSES.includes(record.supersession.status)) {
    errors.push('supersession.status is missing or unsupported');
  } else if (record.supersession.status !== 'current' && !nonEmpty(record.supersession.supersededBy)) {
    errors.push('superseded or corrected records must name the replacement record');
  }
  if (record.disaggregation !== null && record.disaggregation !== undefined && !isObject(record.disaggregation)) {
    errors.push('disaggregation must be an object or explicit null');
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Validate an approval entry. Missing reviewer, approver, timestamp, decision or
 * published version fails closed.
 */
export function validateApprovalEntry(entry, datasetId) {
  const errors = [];
  if (!isObject(entry)) return { ok: false, errors: ['approval entry missing'] };
  if (!nonEmpty(datasetId) || entry.datasetId !== datasetId) errors.push('approval entry dataset mismatch');
  if (!LIFECYCLE_STAGES.includes(entry.lifecycleStage)) errors.push('lifecycleStage is invalid');
  if (entry.publicationStatus !== 'published') errors.push('publicationStatus must be published');
  if (entry.lifecycleStage !== 'PUBLISHED') errors.push('lifecycleStage must be PUBLISHED');
  if (!nonEmpty(entry.evidenceVersion)) errors.push('evidenceVersion is required');
  if (!nonEmpty(entry.publishedVersion)) errors.push('publishedVersion is required');
  if (!nonEmpty(entry.reviewer)) errors.push('reviewer identity is required');
  if (!nonEmpty(entry.approver)) errors.push('approver identity is required');
  if (nonEmpty(entry.reviewer) && nonEmpty(entry.approver) &&
      normalizeIdentity(entry.reviewer) === normalizeIdentity(entry.approver)) {
    errors.push('reviewer and approver must be different people');
  }
  if (!validDateTime(entry.approvalTimestamp)) errors.push('approvalTimestamp must be an ISO date-time');
  if (!validDateTime(entry.reviewedAt)) {
    errors.push('reviewedAt must be an ISO date-time');
  } else if (validDateTime(entry.approvalTimestamp) &&
      new Date(entry.reviewedAt).getTime() > new Date(entry.approvalTimestamp).getTime()) {
    errors.push('reviewedAt must not be after approvalTimestamp');
  }
  if (entry.reviewDecision !== 'approved') errors.push('reviewDecision must be approved');
  if (entry.approvalDecision !== 'approved') errors.push('approvalDecision must be approved');
  if (!Array.isArray(entry.correctionHistory)) {
    errors.push('correctionHistory must be an array');
  } else {
    entry.correctionHistory.forEach((item, index) => {
      if (!isObject(item) || !nonEmpty(item.version) || !nonEmpty(item.reason) ||
          !validDateTime(item.recordedAt) || !nonEmpty(item.recordedBy)) {
        errors.push(`correctionHistory[${index}] is malformed`);
      }
    });
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Fail-closed publication selection.
 *
 * - `ok` / `empty`: dataset has complete approval evidence and every record is valid.
 * - `not_published`: approval evidence is absent or incomplete; no records are returned.
 * - `invalid`: records failed validation; no records are returned.
 */
export function selectPublishedRecords(datasetId, records, approvalEntry) {
  if (!Array.isArray(records)) {
    return { status: 'invalid', error: 'DATASET_RECORDS_INVALID', records: [] };
  }
  const seen = new Set();
  for (const record of records) {
    const result = validateEvidenceRecord(record);
    if (!result.ok) {
      return { status: 'invalid', error: 'RECORD_VALIDATION_FAILED', records: [] };
    }
    if (record.datasetId !== datasetId) {
      return { status: 'invalid', error: 'RECORD_DATASET_MISMATCH', records: [] };
    }
    if (seen.has(record.recordId)) {
      return { status: 'invalid', error: 'DUPLICATE_RECORD_ID', records: [] };
    }
    seen.add(record.recordId);
  }

  if (records.some((record) => record.validation?.status !== 'passed')) {
    return { status: 'invalid', error: 'RECORD_VALIDATION_NOT_PASSED', records: [] };
  }

  const approval = validateApprovalEntry(approvalEntry, datasetId);
  if (!approval.ok) {
    return {
      status: 'not_published',
      publicationStatus: 'not_published',
      error: 'APPROVAL_EVIDENCE_INCOMPLETE',
      records: [],
    };
  }

  // Superseded or corrected records stay in the register for history, but are
  // never served as current published values.
  const currentRecords = records.filter((record) => record.supersession.status === 'current');
  const published = currentRecords.map((record) => ({
    ...record,
    publication: {
      status: 'published',
      publishedVersion: approvalEntry.publishedVersion,
      publishedAt: approvalEntry.approvalTimestamp,
    },
    review: {
      reviewer: approvalEntry.reviewer,
      approver: approvalEntry.approver,
      approvalTimestamp: approvalEntry.approvalTimestamp,
      approvalDecision: approvalEntry.approvalDecision,
    },
  }));

  return {
    status: published.length ? 'ok' : 'empty',
    publicationStatus: 'published',
    records: published,
    approval: {
      evidenceVersion: approvalEntry.evidenceVersion,
      publishedVersion: approvalEntry.publishedVersion,
      reviewer: approvalEntry.reviewer,
      approver: approvalEntry.approver,
      approvalTimestamp: approvalEntry.approvalTimestamp,
      approvalDecision: approvalEntry.approvalDecision,
    },
    correctionHistory: approvalEntry.correctionHistory,
  };
}

/**
 * Validate the whole canonical dataset before any publication decision.
 */
export function validateCanonicalDataset(datasetId, records, registerEntry) {
  if (!Array.isArray(records) || !isObject(registerEntry)) {
    return { ok: false, errors: ['dataset or register entry missing'] };
  }
  if (registerEntry.datasetId !== datasetId) return { ok: false, errors: ['register dataset mismatch'] };
  const unique = new Set();
  for (const record of records) {
    const result = validateEvidenceRecord(record);
    if (!result.ok) {
      return { ok: false, errors: result.errors.map((error) => `${record?.recordId || 'record'}: ${error}`) };
    }
    if (record.datasetId !== datasetId) {
      return { ok: false, errors: [`${record.recordId}: datasetId mismatch`] };
    }
    if (unique.has(record.recordId)) {
      return { ok: false, errors: [`${record.recordId}: duplicate recordId`] };
    }
    unique.add(record.recordId);
  }
  if (!Number.isInteger(registerEntry.recordCount) || registerEntry.recordCount < 0) {
    return { ok: false, errors: ['register recordCount is required and must be a non-negative integer'] };
  }
  if (registerEntry.recordCount !== records.length) {
    return { ok: false, errors: [`record count mismatch: register ${registerEntry.recordCount}, data ${records.length}`] };
  }
  return { ok: true, errors: [] };
}
