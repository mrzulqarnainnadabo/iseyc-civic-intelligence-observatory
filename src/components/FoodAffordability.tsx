import '../styles/food-affordability.css';
import { useEffect, useMemo, useState } from 'react';

type Source = { publisher: string; title: string; referencePeriod: string; publicationDate: string; catalogueUrl: string; archiveUrl: string; workbookName: string; archiveSha256: string; workbookSha256: string; definition: string };
type FoodData = {
  schemaVersion: string; retrievedAt: string; methodology: string;
  sources: { cohd: Source; foodPriceWatch: Source };
  cohd: {
    nationalAverageNairaPerAdultDay: number;
    stateAverages: { state: string; averageNairaPerAdultDay: number }[];
    urbanRural: { state: string; urbanNairaPerAdultDay: number; ruralNairaPerAdultDay: number }[];
    zonalAverages: { zone: string; averageNairaPerAdultDay: number }[];
    limitations: string[];
  };
  foodPriceWatch: {
    items: { item: string; may2025Naira: number; april2026Naira: number; may2026Naira: number; monthOnMonthPct: number; yearOnYearPct: number; highestState: string; lowestState: string }[];
    zonalPrices: { item: string; [zone: string]: string | number }[];
    limitations: string[];
  };
};
type ApiResponse = { contractVersion: string; status: string; data: FoodData };
const ZONES = ['North Central', 'North East', 'North West', 'South East', 'South South', 'South West'];

function naira(value: number) {
  return value.toLocaleString('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 });
}
function signed(value: number) {
  return (value > 0 ? '+' : '') + value.toFixed(2) + '%';
}

export default function FoodAffordability() {
  const [data, setData] = useState<FoodData | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [stateQuery, setStateQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState('Tomatoes, fresh');

  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    const timeout = setTimeout(() => controller.abort(), 10000);
    fetch('/api/evidence/food-affordability', { headers: { Accept: 'application/json' }, signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json() as ApiResponse;
        if (!response.ok || payload?.contractVersion !== '1.0.0' || payload?.status !== 'curated' ||
            payload.data?.cohd?.stateAverages?.length !== 37 || payload.data?.foodPriceWatch?.items?.length !== 42) {
          throw new Error('Food affordability source unavailable');
        }
        if (alive) {
          setData(payload.data);
          if (!payload.data.foodPriceWatch.items.some((item) => item.item === selectedItem)) {
            setSelectedItem(payload.data.foodPriceWatch.items[0]?.item || '');
          }
          setStatus('ready');
        }
      })
      .catch(() => { if (alive) setStatus('unavailable'); })
      .finally(() => clearTimeout(timeout));
    return () => { alive = false; controller.abort(); clearTimeout(timeout); };
  }, []);

  const urbanRural = useMemo(() => new Map((data?.cohd.urbanRural || []).map((item) => [item.state.trim().toLowerCase(), item])), [data]);
  const states = useMemo(() => (data?.cohd.stateAverages || [])
    .filter((item) => item.state.toLowerCase().includes(stateQuery.trim().toLowerCase()))
    .sort((a, b) => b.averageNairaPerAdultDay - a.averageNairaPerAdultDay), [data, stateQuery]);
  const item = data?.foodPriceWatch.items.find((row) => row.item === selectedItem);
  const zoneRow = data?.foodPriceWatch.zonalPrices.find((row) => row.item === selectedItem);
  const zoneValues = zoneRow ? ZONES.map((zone) => ({ zone, value: Number(zoneRow[zone]) })).filter((row) => Number.isFinite(row.value)) : [];
  const zoneMax = Math.max(1, ...zoneValues.map((row) => row.value));

  return (
    <section className="food-affordability" aria-labelledby="food-affordability-title">
      <div className="food-affordability__heading">
        <div><span className="food-affordability__kicker">Original NBS workbooks · verified extraction</span><h3 id="food-affordability-title">What does a healthy diet cost across Nigeria?</h3><p>State-level healthy-diet costs and selected food prices, published by NBS in April and May 2026. These are dated source observations, not live market prices.</p></div>
        {data && <span className="food-affordability__retrieved">Source files retrieved {new Date(data.retrievedAt + 'T00:00:00Z').toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</span>}
      </div>
      {status === 'loading' && <p className="food-affordability__state">Loading the original NBS food affordability tables…</p>}
      {status === 'unavailable' && <p className="food-affordability__state">The food affordability dataset is unavailable. No substitute figures are displayed.</p>}
      {data && status === 'ready' && <>
        <div className="food-affordability__summary">
          <article><span>National CoHD · April 2026</span><strong>{naira(data.cohd.nationalAverageNairaPerAdultDay)}</strong><p>Per adult, per day · lower-bound healthy-diet basket</p></article>
          <article><span>State coverage</span><strong>36 + FCT</strong><p>All 37 state/FCT jurisdictions, with urban and rural figures</p></article>
          <article><span>Food Price Watch · May 2026</span><strong>{data.foodPriceWatch.items.length} items</strong><p>National prices and six geopolitical-zone comparisons</p></article>
        </div>

        <div className="food-affordability__panels">
          <article className="food-affordability__panel">
            <div className="food-affordability__panel-head"><div><span>01 / Healthy diet basket</span><h4>Cost by state and FCT</h4></div><small>April 2026 · ₦ / adult / day</small></div>
            <p className="food-affordability__definition">The CoHD is the least expensive combination of locally available foods that meets the NBS healthy-diet basket. It excludes transport and meal preparation; it is not actual household spending.</p>
            <label className="food-affordability__search">Find a state or FCT<input type="search" value={stateQuery} onChange={(event) => setStateQuery(event.target.value)} placeholder="Search jurisdiction…" /></label>
            <div className="food-affordability__table-wrap">
              <table><thead><tr><th>State / FCT</th><th>Average</th><th>Urban</th><th>Rural</th></tr></thead>
                <tbody>{states.map((row) => {
                  const split = urbanRural.get(row.state.trim().toLowerCase());
                  return <tr key={row.state}><th scope="row">{row.state}</th><td>{naira(row.averageNairaPerAdultDay)}</td><td>{split ? naira(split.urbanNairaPerAdultDay) : '—'}</td><td>{split ? naira(split.ruralNairaPerAdultDay) : '—'}</td></tr>;
                })}</tbody>
              </table>
              {!states.length && <p className="food-affordability__empty">No state matches that search.</p>}
            </div>
            <div className="food-affordability__zones"><strong>Regional healthy-diet averages</strong><div>{data.cohd.zonalAverages.map((zone) => <span key={zone.zone}><b>{zone.zone}</b><b>{naira(zone.averageNairaPerAdultDay)}</b></span>)}</div></div>
            <p className="food-affordability__footnote">NBS state averages can conceal substantial differences between local markets and households. No LGA-level CoHD estimate is published in this workbook.</p>
          </article>

          <article className="food-affordability__panel">
            <div className="food-affordability__panel-head"><div><span>02 / Market basket items</span><h4>Selected food prices</h4></div><small>May 2026 · ₦</small></div>
            <label className="food-affordability__search">Choose an NBS food item<select value={selectedItem} onChange={(event) => setSelectedItem(event.target.value)}>{data.foodPriceWatch.items.map((row) => <option key={row.item} value={row.item}>{row.item}</option>)}</select></label>
            {item && <>
              <div className="food-affordability__price-main"><span>National average · {item.item}</span><strong>{naira(item.may2026Naira)}</strong><p>May 2025: {naira(item.may2025Naira)} <i>·</i> April 2026: {naira(item.april2026Naira)}</p></div>
              <div className="food-affordability__changes"><div><span>Month-on-month</span><strong className={item.monthOnMonthPct > 0 ? 'is-up' : item.monthOnMonthPct < 0 ? 'is-down' : ''}>{signed(item.monthOnMonthPct)}</strong></div><div><span>Year-on-year</span><strong className={item.yearOnYearPct > 0 ? 'is-up' : item.yearOnYearPct < 0 ? 'is-down' : ''}>{signed(item.yearOnYearPct)}</strong></div></div>
              <div className="food-affordability__extremes"><span>Highest state reported <b>{item.highestState}</b></span><span>Lowest state reported <b>{item.lowestState}</b></span></div>
              <div className="food-affordability__zone-prices"><strong>Average price by geopolitical zone</strong>{zoneValues.map((row) => <div className="food-affordability__zone-row" key={row.zone}><span>{row.zone}</span><div><i style={{ width: (row.value / zoneMax * 100).toFixed(1) + '%' }} /></div><b>{naira(row.value)}</b></div>)}</div>
            </>}
            <p className="food-affordability__footnote">NBS item labels are kept as published. Package sizes and units differ between items; do not assume every figure is a price per kilogram or litre. State figures shown are only the report's highest/lowest summaries, not a complete state-by-item table.</p>
          </article>
        </div>

        <details className="food-affordability__provenance"><summary>Source files, extraction method and limitations</summary>
          <p>{data.methodology}</p>
          <div><article><b>{data.sources.cohd.title}</b><span>Published {data.sources.cohd.publicationDate} · <a href={data.sources.cohd.catalogueUrl} target="_blank" rel="noopener noreferrer">NBS catalogue</a></span><code>ZIP SHA-256 · {data.sources.cohd.archiveSha256}</code><code>XLSX SHA-256 · {data.sources.cohd.workbookSha256}</code></article>
          <article><b>{data.sources.foodPriceWatch.title}</b><span>Published {data.sources.foodPriceWatch.publicationDate} · <a href={data.sources.foodPriceWatch.catalogueUrl} target="_blank" rel="noopener noreferrer">NBS catalogue</a></span><code>ZIP SHA-256 · {data.sources.foodPriceWatch.archiveSha256}</code><code>XLSX SHA-256 · {data.sources.foodPriceWatch.workbookSha256}</code></article></div>
          <ul>{[...data.cohd.limitations, ...data.foodPriceWatch.limitations].map((limit) => <li key={limit}>{limit}</li>)}</ul>
        </details>
      </>}
    </section>
  );
}
