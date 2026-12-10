import { Link } from 'react-router-dom';
import { Card, PageHeader, Section } from '../design/layout';

export default function Methodology() {
  return <>
    <PageHeader title="Methodology" lead="How the Nigeria Development & Evidence Observatory selects, interprets and corrects public evidence." />
    <p className="lead">The Observatory organizes public information so people can examine what is known about Nigeria, where the evidence comes from, what it can support and what remains uncertain.</p>

    <Section title="Our role and boundaries" id="purpose">
      <p>The Nigeria Development &amp; Evidence Observatory (NDEO) is ISEYC's cross-departmental public-interest evidence infrastructure. It serves all ISEYC departments and public audiences. It is not a government agency, an official producer of national statistics, or a live feed for every source.</p>
      <p className="muted">A registered source is not necessarily an ingested dataset. A published indicator is not automatically current, complete or independently verified.</p>
    </Section>

    <Section title="How sources are assessed" id="source-assessment" note="Source quality is assessed for each dataset and claim.">
      <div className="workspace-grid">
        <Card title="Official sources"><p>Original statistics, laws, budgets, administrative records and publications from the institution responsible for producing them.</p></Card>
        <Card title="Independent research"><p>Research and analysis with identifiable authors, methods, reference periods and limitations.</p></Card>
        <Card title="Credible reporting"><p>Journalism and institutional reporting used for context or leads, with the original underlying source preferred whenever available.</p></Card>
        <Card title="Community evidence"><p>Published community reports and experiences, clearly distinguished from official statistics and population estimates.</p></Card>
      </div>
      <p>For each source we record its publisher, URL, publication or update date, reference period, geography, method, update frequency, reuse conditions and known limitations where available. Repeated copies of the same announcement are not independent corroboration.</p>
    </Section>

    <Section title="How to read evidence status" id="evidence-status">
      <ul className="plain">
        <li><strong>Officially reported:</strong> published by the institution identified as the source. This describes provenance, not independent verification.</li>
        <li><strong>Independently corroborated:</strong> supported by sufficiently independent evidence, not merely repeated copies of the same release.</li>
        <li><strong>Community reported:</strong> a documented experience or demand. Human review checks publication suitability; it does not prove the underlying claim.</li>
        <li><strong>Under review:</strong> evidence is incomplete, conflicting or awaiting source clarification.</li>
        <li><strong>Unknown:</strong> available evidence is insufficient. Unknown does not mean zero.</li>
      </ul>
    </Section>

    <Section title="Geography and coverage" id="geography">
      <p>Every finding must retain the geographic level actually supported by its source: national, state, LGA, facility, community or another defined area. A national figure is not copied into a state or LGA field. State coverage is not inferred from a national average, and a missing state observation is not treated as zero.</p>
      <p className="muted">The platform is designed to cover all 36 states and the FCT, but the availability and quality of evidence vary by subject and location. Coverage indicators describe what has been located and reviewed, not the completeness of development data in Nigeria.</p>
    </Section>

    <Section title="Dates, indicators and comparisons" id="indicators">
      <p>Publication date, source update date and reference period are different. A report published in December may describe conditions in October. Each observation should preserve its unit, period, methodology, geography and relevant base year.</p>
      <p>Comparisons are made only when definitions, denominators, periods and methods are sufficiently compatible. Rebased statistical series, different budget classifications and survey estimates are not combined without an explicit methodological bridge.</p>
    </Section>

    <Section title="Public finance and institutional responsibility" id="public-finance">
      <p>Budget appropriation, release, cash disbursement, expenditure, procurement, physical output and public outcome are separate stages. An allocation is not proof of spending; spending is not proof of completion; completion is not proof of service quality or improved outcomes.</p>
      <p>Institutional responsibility is mapped from published mandates and relevant legal or administrative sources. Where responsibility is shared, unclear or disputed, the Observatory says so rather than assigning certainty it does not have.</p>
    </Section>

    <Section title="Community records, privacy and corrections" id="community-records">
      <p>Only authorized, human-reviewed published community records may appear in public evidence views. Private submissions and personal contact details are not public evidence. Published community records are not a representative survey, public-opinion measure or estimate of how common a problem is.</p>
      <p>Conflicting source statements are preserved and described; they are not silently reconciled. To request a correction, include the page or observation link, the exact claim in question and the supporting source.</p>
      <p><a href="mailto:iseycglobal@gmail.com?subject=NDEO%20evidence%20correction">Request an evidence correction from ISEYC</a></p>
    </Section>

    <Section title="What the Observatory cannot establish" id="limitations">
      <ul className="plain">
        <li>Complete or equally current data for every Nigerian state, LGA or community.</li>
        <li>Local conditions from national statistics alone.</li>
        <li>Causation from correlation or a single observation.</li>
        <li>That a government announcement, budget line or expenditure produced a verified outcome.</li>
        <li>That published community reports represent all residents or the prevalence of a problem.</li>
        <li>Legal findings, institutional decisions or predictions of future events.</li>
      </ul>
      <p className="muted">Methodology version 1.0 · Reviewed 10 December 2026. Source-specific dates and limitations remain attached to individual records.</p>
    </Section>

    <p className="muted"><Link to="/evidence">Return to the evidence catalogue</Link> · <a href="https://2027-street-mandate.vercel.app/methodology" target="_blank" rel="noopener noreferrer">Civic Mandate methodology</a> · <a href="https://iseyc-civic-brain.vercel.app" target="_blank" rel="noopener noreferrer">Civic Brain</a></p>
  </>;
}
