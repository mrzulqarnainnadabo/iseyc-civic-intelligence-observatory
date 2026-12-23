import foodAffordability from '../../data/indicators/food-affordability-2026.json' with { type: 'json' };

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function validDataset() {
  const cohd = foodAffordability.cohd;
  const food = foodAffordability.foodPriceWatch;
  const hash = /^[a-f0-9]{64}$/i;
  return foodAffordability.schemaVersion === '1.0.0' &&
    hash.test(foodAffordability.sources?.cohd?.archiveSha256 || '') &&
    hash.test(foodAffordability.sources?.cohd?.workbookSha256 || '') &&
    hash.test(foodAffordability.sources?.foodPriceWatch?.archiveSha256 || '') &&
    hash.test(foodAffordability.sources?.foodPriceWatch?.workbookSha256 || '') &&
    cohd?.stateAverages?.length === 37 &&
    cohd?.urbanRural?.length === 37 &&
    cohd?.zonalAverages?.length === 6 &&
    Number.isFinite(cohd?.nationalAverageNairaPerAdultDay) &&
    food?.items?.length === 42 &&
    food?.zonalPrices?.length === 42 &&
    food.items.every((item) => Number.isFinite(item.may2026Naira) && Number.isFinite(item.monthOnMonthPct) && Number.isFinite(item.yearOnYearPct)) &&
    food.items.every((item) => food.zonalPrices.some((zone) => zone.item === item.item && ['North Central', 'North East', 'North West', 'South East', 'South South', 'South West'].every((key) => Number.isFinite(zone[key]))));
}

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'GET') {
    send(res, 405, { contractVersion: '1.0.0', status: 'error', error: 'METHOD_NOT_ALLOWED' });
    return;
  }
  if (!validDataset()) {
    send(res, 500, { contractVersion: '1.0.0', status: 'invalid', error: 'FOOD_AFFORDABILITY_DATA_INVALID' });
    return;
  }
  send(res, 200, {
    contractVersion: '1.0.0',
    status: 'curated',
    source: 'iseyc-observatory-nbs-food-affordability-v1',
    retrievedAt: foodAffordability.retrievedAt,
    data: foodAffordability
  });
}
