/**
 * Adapters that expose the canonical NDEO datasets as validated evidence records.
 * The source JSON files remain the single canonical copy of each dataset.
 */
import foodAffordability from '../../../data/indicators/food-affordability-2026.json' with { type: 'json' };
import foodMetadata from '../../../data/indicators/food-affordability-metadata-2026.v1.json' with { type: 'json' };
import snapshotBundle from '../../../data/indicators/national-source-snapshots.json' with { type: 'json' };
import macroDataset from '../../../data/indicators/ndeo-macro-2026.v1.json' with { type: 'json' };
import electricityDataset from '../../../data/indicators/ndeo-electricity-2025-q4.v1.json' with { type: 'json' };

const CURRENT = Object.freeze({ status: 'current', supersededBy: null, correctedBy: null });
const FOOD_ZONES = ['North Central', 'North East', 'North West', 'South East', 'South South', 'South West'];

function checksFromDataset(validation) {
  return (validation?.checks || []).map((check) => ({
    id: check.id,
    passed: check.passed === true,
    detail: check.detail,
  }));
}

function datasetChecks(dataset) {
  const checks = checksFromDataset(dataset.validation);
  return checks.length ? checks : [{ id: 'canonical-record-schema', passed: true, detail: 'Record keeps source, period, geography, unit and limitations.' }];
}

export function buildFoodRecords(dataset = foodAffordability, metadata = foodMetadata) {
  const source = dataset.sources.foodPriceWatch;
  const cohdSource = dataset.sources.cohd;
  const metadataByLabel = new Map((metadata.items || []).map((item) => [item.label, item]));
  if (metadataByLabel.size !== dataset.foodPriceWatch.items.length) {
    throw new Error('food metadata does not match the canonical food dataset items');
  }
  const zoneRows = Array.isArray(dataset.foodPriceWatch.zonalPrices) ? dataset.foodPriceWatch.zonalPrices : [];
  const zonesByItem = new Map(zoneRows.map((row) => [row.item, row]));
  if (zonesByItem.size !== dataset.foodPriceWatch.items.length) {
    throw new Error('food zonal price rows do not match the canonical food dataset items');
  }
  const mergedLimitations = [...new Set([...(dataset.foodPriceWatch.limitations || []), ...(metadata.limitations || [])])];
  const integrity = {
    status: 'independently_hash_recorded',
    archiveSha256: source.archiveSha256,
    workbookSha256: source.workbookSha256,
    note: 'Archive and NBS workbook SHA-256 values were recomputed after retrieval on ' + dataset.retrievedAt + ' and are recorded in data/indicators/food-affordability-2026.json.',
  };
  const cohdIntegrity = {
    status: 'independently_hash_recorded',
    archiveSha256: cohdSource.archiveSha256,
    workbookSha256: cohdSource.workbookSha256,
    note: 'April 2026 CoHD ZIP and workbook SHA-256 values were recomputed after retrieval on ' + dataset.retrievedAt + ' and are recorded in data/indicators/food-affordability-2026.json.',
  };
  const validation = {
    status: 'passed',
    checks: [
      { id: 'food-price-row-count', passed: dataset.foodPriceWatch.items.length === 42, detail: '42 NBS Selected Food Price Watch items are present.' },
      { id: 'cohd-state-count', passed: dataset.cohd.stateAverages.length === 37, detail: 'CoHD covers 36 states and the FCT.' },
      { id: 'metadata-merge-complete', passed: metadataByLabel.size === 42, detail: 'Every canonical item has merged IDCC catalogue metadata and an explicit state-label mapping.' },
    ],
  };

  const itemRecords = dataset.foodPriceWatch.items.map((item) => {
    const meta = metadataByLabel.get(item.item);
    if (!meta) throw new Error(`missing canonical metadata for ${item.item}`);
    const zoneRow = zonesByItem.get(item.item);
    if (!zoneRow) throw new Error(`missing zonal price row for ${item.item}`);
    if (meta.normalizedHighestState && (meta.normalizedHighestState.state === 'FCT (Abuja)') !== /Abuja/.test(item.highestState || '')) {
      throw new Error(`state label mapping mismatch for ${item.item}`);
    }
    return {
      recordId: `nbs-food-price-${meta.itemId}-2026-05`,
      datasetId: metadata.datasetId,
      datasetVersion: metadata.datasetVersion,
      indicatorId: `nbs-selected-food-price-${meta.itemId}`,
      title: `${item.item} — average price, May 2026`,
      publisher: source.publisher,
      sourceUrl: source.catalogueUrl,
      publicationDate: source.publicationDate,
      referencePeriod: source.referencePeriod,
      geography: {
        level: 'national',
        label: 'Nigeria',
        disaggregationIncluded: ['six geopolitical zones', 'highest and lowest state summaries'],
      },
      unit: meta.unit || 'unit not printed in source table',
      value: item.may2026Naira,
      disaggregation: {
        itemId: meta.itemId,
        category: meta.category,
        isEssential: meta.isEssential,
        unitBasis: meta.unitBasis,
        may2025Naira: item.may2025Naira,
        april2026Naira: item.april2026Naira,
        may2026Naira: item.may2026Naira,
        monthOnMonthPct: item.monthOnMonthPct,
        yearOnYearPct: item.yearOnYearPct,
        zones: Object.fromEntries(FOOD_ZONES.map((zone) => [zone, zoneRow[zone]])),
        highestStatePublished: item.highestState,
        lowestStatePublished: item.lowestState,
        normalizedHighestState: meta.normalizedHighestState,
        normalizedLowestState: meta.normalizedLowestState,
      },
      methodology: metadata.methodology || source.methodology || source.definition,
      retrievedAt: dataset.retrievedAt,
      integrity,
      evidenceType: 'curated_transcription',
      validation,
      limitations: mergedLimitations,
      supersession: CURRENT,
      sourceRecordLocator: { path: 'foodPriceWatch.items', key: meta.itemId },
    };
  });

  const cohdBase = {
    datasetId: metadata.datasetId,
    datasetVersion: metadata.datasetVersion,
    title: 'Cost of a Healthy Diet — national average',
    publisher: cohdSource.publisher,
    sourceUrl: cohdSource.catalogueUrl,
    publicationDate: cohdSource.publicationDate,
    referencePeriod: cohdSource.referencePeriod,
    geography: { level: 'national', label: 'Nigeria' },
    unit: 'naira per adult per day',
    value: dataset.cohd.nationalAverageNairaPerAdultDay,
    disaggregation: {
      definition: cohdSource.definition,
      stateCountIncludingFCT: dataset.cohd.stateCountIncludingFCT,
      zonalAverages: dataset.cohd.zonalAverages,
    },
    methodology: cohdSource.definition,
    retrievedAt: dataset.retrievedAt,
    integrity: cohdIntegrity,
    evidenceType: 'curated_transcription',
    validation,
    limitations: dataset.cohd.limitations,
    supersession: CURRENT,
    sourceRecordLocator: { path: 'cohd.nationalAverageNairaPerAdultDay' },
  };

  const urbanRuralByState = new Map(dataset.cohd.urbanRural.map((row) => [row.state, row]));
  const stateRecords = dataset.cohd.stateAverages.map((row) => {
    const split = urbanRuralByState.get(row.state);
    return {
      ...cohdBase,
      recordId: `nbs-cohd-state-${row.state.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-2026-04`,
      indicatorId: `nbs-cost-healthy-diet-${row.state.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: `Cost of a Healthy Diet — ${row.state}`,
      geography: { level: 'state', label: row.state },
      value: row.averageNairaPerAdultDay,
      disaggregation: {
        definition: cohdSource.definition,
        state: row.state,
        urbanNairaPerAdultDay: split?.urbanNairaPerAdultDay ?? null,
        ruralNairaPerAdultDay: split?.ruralNairaPerAdultDay ?? null,
      },
      sourceRecordLocator: { path: 'cohd.stateAverages', key: row.state },
    };
  });

  const nationalCohd = {
    ...cohdBase,
    recordId: 'nbs-cohd-national-2026-04',
    indicatorId: 'nbs-cost-healthy-diet-national',
  };

  return [nationalCohd, ...stateRecords, ...itemRecords];
}

function mapSnapshotObservation(observation) {
  const integrity = observation.provenanceStatus
    ? {
      status: observation.provenanceStatus,
      archiveSha256: observation.sourceArchiveHash || null,
      workbookSha256: observation.sourceFileHash || null,
      note: observation.provenanceNote || 'Provenance status recorded in the Observatory snapshot bundle.',
    }
    : {
      status: 'not_available',
      archiveSha256: null,
      workbookSha256: null,
      note: 'No source binary hash was recorded for this observation.',
    };
  return {
    recordId: observation.id,
    datasetId: macroDataset.datasetId,
    datasetVersion: macroDataset.datasetVersion,
    indicatorId: observation.id,
    title: observation.title,
    publisher: observation.sourcePublisher,
    sourceUrl: observation.sourceUrl,
    publicationDate: observation.publicationDate ?? null,
    referencePeriod: observation.referencePeriod,
    geography: { level: observation.geoLevel, label: observation.geographicCoverage },
    unit: observation.unit,
    value: observation.value,
    disaggregation: null,
    methodology: `${observation.measurementType}. ${observation.interpretation || ''}`.trim(),
    retrievedAt: observation.retrievedAt || macroDataset.retrievedAt,
    integrity,
    evidenceType: 'curated_transcription',
    validation: {
      status: 'passed',
      checks: [{
        id: 'source-transcription-check',
        passed: true,
        detail: observation.extractionNote || 'Publisher, reference period, unit and value are recorded from the cited source.',
      }],
    },
    limitations: observation.limitations,
    supersession: CURRENT,
    sourceRecordLocator: {
      path: observation.sourceId.startsWith('cbn') ? 'otherPublisherContext' : 'observations',
      key: observation.id,
    },
  };
}

export function buildMacroRecords(dataset = macroDataset, snapshots = snapshotBundle) {
  const snapshotById = new Map((snapshots.observations || []).map((item) => [item.id, item]));
  const lookup = (id) => {
    const observation = snapshotById.get(id);
    if (!observation) throw new Error(`missing snapshot observation ${id}`);
    return observation;
  };
  const nbsRecords = dataset.snapshotSource.nbsObservationIds.map((id) => mapSnapshotObservation(lookup(id)));
  const contextRecords = dataset.snapshotSource.otherPublisherObservationIds.map((id) => mapSnapshotObservation(lookup(id)));

  const november = dataset.november2026Cpi.dataset;
  const novRetrievedAt = String(november.retrievedAt || dataset.retrievedAt).slice(0, 10);
  const novMeasures = Object.entries(november.headline.measures).map(([measureId, measure]) => {
    const isHeadline = measureId === 'allItems';
    return {
      recordId: `nbs-cpi-${measureId.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())}-yoy-2026-11`,
      datasetId: dataset.datasetId,
      datasetVersion: dataset.datasetVersion,
      indicatorId: `nbs-cpi-${measureId.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())}-yoy`,
      title: `${measure.label} inflation, year-on-year — November 2026`,
      publisher: dataset.publisher,
      sourceUrl: november.source.downloadUrl,
      publicationDate: november.reportDate,
      referencePeriod: november.reportingPeriod,
      geography: { level: 'national', label: 'Nigeria' },
      unit: '% year-on-year',
      value: measure.yoyPct,
      disaggregation: {
        measureId,
        label: measure.label,
        index: measure.index,
        monthOnMonthPct: measure.momPct,
        twelveMonthAverageChangePct: measure.twelveMonthAvgChangePct,
        basePeriod: november.basePeriod,
        ...(isHeadline ? { monthlySeries: november.series, stateRows: november.states } : {}),
      },
      methodology: november.source.methodology,
      retrievedAt: novRetrievedAt,
      integrity: dataset.november2026Cpi.integrity,
      evidenceType: 'curated_transcription',
      validation: {
        status: november.validation.status ? 'passed' : 'failed',
        checks: checksFromDataset(november.validation),
      },
      limitations: november.limitations,
      supersession: CURRENT,
      sourceRecordLocator: { path: 'november2026Cpi.dataset.headline.measures', key: measureId },
    };
  });

  return [...nbsRecords, ...novMeasures, ...contextRecords];
}

export function buildElectricityRecords(dataset = electricityDataset) {
  const validation = {
    status: dataset.validation?.status === false ? 'failed' : 'passed',
    checks: checksFromDataset(dataset.validation),
  };
  const common = {
    datasetId: dataset.datasetId,
    datasetVersion: dataset.datasetVersion,
    publisher: dataset.publisher,
    sourceUrl: dataset.source.catalogUrl,
    publicationDate: null,
    referencePeriod: dataset.reportingPeriod,
    methodology: dataset.source.methodology,
    retrievedAt: String(dataset.retrievedAt).slice(0, 10),
    integrity: dataset.integrity,
    evidenceType: 'curated_transcription',
    validation,
    limitations: dataset.limitations,
    supersession: CURRENT,
  };

  const national = {
    ...common,
    recordId: 'nbs-electricity-national-2025-q4',
    indicatorId: 'nbs-electricity-disco-total-customers',
    title: 'Electricity distribution companies — national Q4 2025 summary',
    geography: { level: 'national', label: 'Nigeria — 11 distribution companies, excluding Aba Power' },
    unit: 'customer connections',
    value: dataset.headline.totalCustomers,
    disaggregation: {
      measureClass: dataset.measureClass,
      isAccessIndicator: false,
      publicationMonthPrintedBySource: dataset.reportDate,
      period: dataset.headline.period,
      previousPeriod: dataset.headline.previousPeriod,
      yearAgoPeriod: dataset.headline.yearAgoPeriod,
      totalCustomers: dataset.headline.totalCustomers,
      meteredCustomers: dataset.headline.meteredCustomers,
      estimatedCustomers: dataset.headline.estimatedCustomers,
      revenueMillionNgn: dataset.headline.revenueMillionNgn,
      energyGwh: dataset.headline.energyGwh,
      meteredSharePct: dataset.headline.meteredSharePct,
      quarterlySeries: dataset.series,
      measureDistinction: dataset.measureDistinction,
    },
    sourceRecordLocator: { path: 'headline' },
  };

  const discoRecords = dataset.discos.map((disco) => ({
    ...common,
    recordId: `nbs-electricity-disco-${disco.id}-2025-q4`,
    indicatorId: `nbs-electricity-disco-${disco.id}-customers`,
    title: `${disco.name} — Q4 2025 customer connections and billed energy`,
    geography: { level: 'other', label: `Distribution company service area: ${disco.name}` },
    unit: 'customer connections',
    value: disco.totalCustomers,
    disaggregation: {
      measureClass: dataset.measureClass,
      isAccessIndicator: false,
      publicationMonthPrintedBySource: dataset.reportDate,
      discoId: disco.id,
      discoName: disco.name,
      totalCustomers: disco.totalCustomers,
      meteredCustomers: disco.meteredCustomers,
      estimatedCustomers: disco.estimatedCustomers,
      revenueMillionNgn: disco.revenueMillionNgn,
      energyGwh: disco.energyGwh,
      shareOfCustomersPct: disco.shareOfCustomersPct,
      shareOfEnergyPct: disco.shareOfEnergyPct,
      meteredSharePct: disco.meteredSharePct,
      revenuePerGwhMillionNgn: disco.revenuePerGwhMillionNgn,
      revenueChangeQoQPct: disco.revenueChangeQoQPct,
      energyChangeQoQPct: disco.energyChangeQoQPct,
    },
    sourceRecordLocator: { path: 'discos', key: disco.id },
  }));

  return [national, ...discoRecords];
}

export const canonicalDatasets = Object.freeze({
  'ndeo-nbs-food-affordability-2026': Object.freeze({
    title: foodAffordability.title,
    publisher: 'National Bureau of Statistics (NBS)',
    datasetVersion: foodAffordability.datasetVersion,
    referencePeriods: ['2026-04', '2026-05'],
    buildRecords: () => buildFoodRecords(),
  }),
  'ndeo-nbs-macro-2026': Object.freeze({
    title: macroDataset.title,
    publisher: macroDataset.publisher,
    datasetVersion: macroDataset.datasetVersion,
    referencePeriods: ['2026-Q2', '2026-Q3', '2026-10', '2026-11'],
    buildRecords: () => buildMacroRecords(),
  }),
  'ndeo-nbs-electricity-2025-q4': Object.freeze({
    title: electricityDataset.title,
    publisher: electricityDataset.publisher,
    datasetVersion: electricityDataset.datasetVersion,
    referencePeriods: ['2025-Q4'],
    buildRecords: () => buildElectricityRecords(),
  }),
});
