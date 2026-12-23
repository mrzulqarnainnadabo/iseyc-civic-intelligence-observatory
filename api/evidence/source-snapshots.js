/**
 * Retired compatibility route.
 * Source catalogue and observation values are no longer served outside the
 * NDEO canonical publication lifecycle.
 */
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-ISEYC-NDEO-Contract', '2.0.0');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ contractVersion: '2.0.0', status: 'error', error: 'METHOD_NOT_ALLOWED', observations: [] }));
    return;
  }
  res.statusCode = 410;
  res.end(JSON.stringify({
    contractVersion: '2.0.0',
    status: 'deprecated',
    error: 'LEGACY_EVIDENCE_ROUTE_RETIRED',
    observations: [],
    catalogOnlySources: [],
    reconciliationNotes: [],
    note: 'Use /api/evidence/canonical-records?index=1 and the dataset-specific canonical endpoint. Only published records are returned.',
  }));
}
