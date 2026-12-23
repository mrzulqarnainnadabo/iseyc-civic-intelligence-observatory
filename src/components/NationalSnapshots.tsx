import { useEffect, useState } from 'react';
import '../styles/national-snapshots.css';

type CanonicalRecord = {
  recordId: string;
  title: string;
  publisher: string;
  sourceUrl: string;
  referencePeriod: string;
  geography: { level: string; label: string };
  value: number | string | null;
  unit: string;
  evidenceType: string;
  limitations: string[];
};
type DatasetResult = {
  contractVersion: string;
  status: 'published' | 'not_published' | 'empty' | 'invalid' | 'error';
  datasetId: string;
  dataset?: { title?: string; publisher?: string; referencePeriods?: string[] };
  publicationStatus?: string;
  recordCount: number;
  records: CanonicalRecord[];
  note?: string;
  error?: string;
  limitations?: string[];
};
type DatasetIndex = {
  contractVersion: string;
  status: string;
  datasets: Array<{ datasetId: string; title: string; publisher: string; publicationStatus: string; referencePeriods?: string[] }>;
};

function formatValue(value: CanonicalRecord['value'], unit: string): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'Value not available';
  return new Intl.NumberFormat('en-NG', { maximumFractionDigits: 3 }).format(value) + (unit ? ' ' + unit : '');
}

export default function NationalSnapshots({ departmentId, compact = false }: { departmentId?: string; compact?: boolean }) {
  const [datasets, setDatasets] = useState<DatasetResult[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    async function load() {
      try {
        const indexResponse = await fetch('/api/evidence/canonical-records?index=1', {
          headers: { Accept: 'application/json' }, cache: 'no-store', signal: controller.signal,
        });
        const index = await indexResponse.json() as DatasetIndex;
        if (!indexResponse.ok || index.contractVersion !== '2.0.0' || !Array.isArray(index.datasets)) {
          throw new Error('Canonical NDEO index unavailable');
        }
        const results = await Promise.all(index.datasets.map(async (item) => {
          const response = await fetch('/api/evidence/canonical-records?dataset=' + encodeURIComponent(item.datasetId), {
            headers: { Accept: 'application/json' }, cache: 'no-store', signal: controller.signal,
          });
          const data = await response.json() as DatasetResult;
          if (!response.ok || data.contractVersion !== '2.0.0' || !Array.isArray(data.records)) {
            throw new Error('Canonical NDEO dataset unavailable');
          }
          return data;
        }));
        if (alive) { setDatasets(results); setStatus('ready'); }
      } catch {
        if (alive) { setDatasets([]); setStatus('unavailable'); }
      } finally {
        clearTimeout(timeout);
      }
    }
    void load();
    return () => { alive = false; controller.abort(); clearTimeout(timeout); };
  }, []);

  const published = datasets.filter((item) => item.status === 'published');
  const records = published.flatMap((item) => item.records);
  const notPublished = datasets.filter((item) => item.status === 'not_published' || item.status === 'empty');
  const heading = departmentId ? 'Evidence context for this department' : 'NDEO canonical evidence';

  return (
    <section className={compact ? 'national-snapshots national-snapshots--compact' : 'national-snapshots'} aria-label={heading}>
      <div className="national-snapshots__head">
        <div><span className="national-snapshots__kicker">Nigeria Development &amp; Evidence Observatory</span><h2>{heading}</h2></div>
        <span className="national-snapshots__meta">{status === 'loading' ? 'Checking publication register' : status === 'unavailable' ? 'Canonical source unavailable' : published.length + ' published datasets'}</span>
      </div>
      {status === 'loading' ? <p className="national-snapshots__empty">Checking the canonical publication register…</p> :
       status === 'unavailable' ? <p className="national-snapshots__empty">NDEO could not be reached. No legacy snapshot or local fallback is displayed.</p> :
       <>
         {notPublished.length > 0 && <p className="national-snapshots__empty">Some datasets have passed preparation checks but have not completed independent review and approval. Their values are intentionally withheld from public display.</p>}
         {records.length > 0 ? <div className="national-snapshot-grid">
           {records.map((record) => (
             <article className="national-snapshot" key={record.recordId}>
               <div className="national-snapshot__top"><span>{record.evidenceType.replaceAll('_', ' ')}</span><span>{record.referencePeriod}</span></div>
               <h3>{record.title}</h3>
               <strong className="national-snapshot__value">{formatValue(record.value, record.unit)}</strong>
               <p className="national-snapshot__period">{record.geography.label} · {record.geography.level} · {record.referencePeriod}</p>
               <p className="national-snapshot__publisher">{record.publisher}</p>
               <p><a href={record.sourceUrl} target="_blank" rel="noopener noreferrer">Original publisher source ↗</a></p>
               {record.limitations?.length ? <details><summary>Limitations and interpretation</summary><ul>{record.limitations.map((item) => <li key={item}>{item}</li>)}</ul></details> : null}
             </article>
           ))}
         </div> : <div className="national-snapshots__empty">
           <strong>No canonical evidence is currently published.</strong>
           <p>Evidence is not public until the NDEO publication register records the required independent reviewer and approver decisions. This is an intentional control, not a zero-value finding.</p>
         </div>}
         <div className="national-snapshots__note">
           {datasets.map((item) => <p key={item.datasetId}><strong>{item.dataset?.title || item.datasetId}:</strong> {item.status === 'published' ? item.recordCount + ' published records.' : item.status === 'not_published' ? 'Not published; values withheld.' : item.status === 'invalid' ? 'Validation failed; no records returned.' : item.status === 'error' ? 'Unavailable; no records returned.' : 'No published records.'}</p>)}
           <p>National evidence does not establish state, LGA, facility or household conditions unless the published source explicitly reports that geography.</p>
         </div>
       </>}
    </section>
  );
}
