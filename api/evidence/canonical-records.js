import publicationRegister from '../../data/evidence/publication-register.v1.json' with { type: 'json' };
import { canonicalDatasets } from '../../src/lib/ndeo/canonicalAdapters.js';
import {
  CONTRACT_VERSION,
  selectPublishedRecords,
  validateCanonicalDataset,
} from '../../src/lib/ndeo/evidenceLifecycle.js';

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function findRegisterEntry(register, datasetId) {
  if (!register || !Array.isArray(register.datasets)) return { ok: false, error: 'PUBLICATION_REGISTER_INVALID' };
  const entry = register.datasets.find((item) => item && item.datasetId === datasetId);
  if (!entry) return { ok: false, error: 'DATASET_NOT_FOUND' };
  return { ok: true, entry };
}

export function createCanonicalHandler(register = publicationRegister) {
  return function handler(req, res) {
    // Unpublished, invalid and error responses must never be cached publicly.
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('X-ISEYC-Evidence-Contract', CONTRACT_VERSION);

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }
    if (req.method !== 'GET') {
      send(res, 405, {
        contractVersion: CONTRACT_VERSION,
        status: 'error',
        error: 'METHOD_NOT_ALLOWED',
        records: [],
      });
      return;
    }

    const url = new URL(req.url || '/', 'http://localhost');

    if (url.searchParams.get('index') === '1') {
      if (!register || !Array.isArray(register.datasets)) {
        send(res, 500, {
          contractVersion: CONTRACT_VERSION,
          status: 'invalid',
          error: 'PUBLICATION_REGISTER_INVALID',
          datasets: [],
        });
        return;
      }
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
      send(res, 200, {
        contractVersion: CONTRACT_VERSION,
        status: 'ok',
        datasets: register.datasets.map((entry) => ({
          datasetId: entry?.datasetId,
          title: entry?.title,
          publisher: entry?.publisher,
          datasetVersion: entry?.datasetVersion,
          referencePeriods: entry?.referencePeriods || [],
          publicationStatus: entry?.publicationStatus || 'not_published',
          canonicalPath: entry?.canonicalPath,
        })),
        note: register.policy?.rule || 'Only published canonical datasets are returned by this endpoint.',
      });
      return;
    }

    const datasetId = url.searchParams.get('dataset');
    if (!datasetId) {
      send(res, 400, {
        contractVersion: CONTRACT_VERSION,
        status: 'error',
        error: 'DATASET_REQUIRED',
        records: [],
      });
      return;
    }

    const definition = canonicalDatasets[datasetId];
    if (!definition) {
      send(res, 404, {
        contractVersion: CONTRACT_VERSION,
        status: 'error',
        error: 'DATASET_NOT_FOUND',
        records: [],
      });
      return;
    }

    const registerResult = findRegisterEntry(register, datasetId);
    if (!registerResult.ok) {
      const status = registerResult.error === 'DATASET_NOT_FOUND' ? 404 : 500;
      send(res, status, {
        contractVersion: CONTRACT_VERSION,
        status: 'error',
        error: registerResult.error,
        records: [],
      });
      return;
    }

    let records;
    try {
      records = definition.buildRecords();
    } catch {
      send(res, 500, {
        contractVersion: CONTRACT_VERSION,
        status: 'invalid',
        error: 'DATASET_BUILD_FAILED',
        records: [],
      });
      return;
    }

    const datasetValidation = validateCanonicalDataset(datasetId, records, registerResult.entry);
    if (!datasetValidation.ok) {
      send(res, 500, {
        contractVersion: CONTRACT_VERSION,
        status: 'invalid',
        error: 'DATASET_VALIDATION_FAILED',
        records: [],
      });
      return;
    }

    const selected = selectPublishedRecords(datasetId, records, registerResult.entry);
    if (selected.status === 'invalid') {
      send(res, 500, {
        contractVersion: CONTRACT_VERSION,
        status: 'invalid',
        error: selected.error,
        records: [],
      });
      return;
    }

    const envelope = {
      contractVersion: CONTRACT_VERSION,
      status: selected.status,
      datasetId,
      dataset: {
        title: registerResult.entry.title,
        publisher: registerResult.entry.publisher,
        datasetVersion: registerResult.entry.datasetVersion,
        referencePeriods: registerResult.entry.referencePeriods || [],
        canonicalRepository: 'iseyc-civic-intelligence-observatory',
        canonicalPath: registerResult.entry.canonicalPath,
      },
      publicationStatus: selected.publicationStatus,
      recordCount: selected.records.length,
      records: selected.records,
      limitations: [
        'A canonical dataset is served here only after reviewer and approver evidence is recorded in the publication register.',
        'Each record keeps its own publisher, reference period, geography, unit, integrity state and limitations.',
      ],
    };

    if (selected.status === 'not_published') {
      envelope.note = 'This dataset exists in the NDEO canonical register with validation evidence, but it has no completed approval record. No evidence values are returned until approval is recorded.';
      send(res, 200, envelope);
      return;
    }

    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    envelope.approval = selected.approval;
    envelope.correctionHistory = selected.correctionHistory;
    envelope.note = 'Published canonical records. Evidence type distinguishes transcription, derived calculation, community report and interpretation.';
    send(res, 200, envelope);
  };
}

export default createCanonicalHandler();
