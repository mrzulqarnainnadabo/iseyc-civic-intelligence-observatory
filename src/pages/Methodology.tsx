import { Link } from 'react-router-dom';
import { PageHeader, Section, Card } from '../design/layout';

const SOURCES = [
  { label: 'National Bureau of Statistics — Microdata Catalogue', href: 'https://microdata.nigerianstat.gov.ng/index.php/catalog', note: 'Official statistical studies, metadata and report downloads.' },
  { label: 'Budget Office of the Federation — 2026 Budget Implementation Reports', href: 'https://budgetoffice.gov.ng/index.php/resources/internal-resources/reports/quarterly-budget-implementation/2026-budget-implementation-reports', note: 'Federal quarterly budget implementation documents.' },
  { label: 'Integrated Data Sharing Portal', href: 'https://www.nigeriadata.gov.ng/', note: 'A multi-MDA catalogue; dataset access and reuse conditions vary.' },
  { label: 'Nigeria Health Facility Registry — API documentation', href: 'https://hfr.fmohconnect.gov.ng/developers', note: 'Read-only JSON/FHIR interfaces; API key approval is required.' },
  { label: 'Federal Ministry of Health — MSDAT', href: 'https://fmohconnect.gov.ng/msdat/', note: 'Multi-source health indicator dashboard; data source and method vary by measure.' },
  { label: 'Federal Ministry of Health — NHMIS annual reports', href: 'https://fmohconnect.gov.ng/nhmis-annual-reports/', note: 'Routine health information reports and reporting framework.' },
  { label: 'NASCP — Public data and dashboards', href: 'https://www.nascp.gov.ng/data-and-dashboards/', note: 'Public aggregate HIV programme indicators; internal patient-level systems are restricted.' },
  { label: 'Nigeria SDG Data Portal', href: 'https://sdgs-nigeria.github.io/', note: 'National SDG indicator bundle with its own stated update date.' },
  { label: 'UN Global SDG Indicators Database', href: 'https://unstats.un.org/sdgs/indicators/en/', note: 'Global series and indicator metadata for cross-checking.' },
];

export default function Methodology() {
  return <>
    <PageHeader title="Methodology" lead="How the Observatory collects, interprets and qualifies public evidence." />
    <p className="muted">The Observatory is an ISEYC public-interest evidence service. It is not a national statistics office, a real-time government feed or a substitute for the original publisher.</p>

    <Section title="How evidence enters the Observatory" id="collection">
      <Card title="Source first, observation second">
        <ol>
          <li>Identify the original publisher and the public question the dataset can help answer.</li>
          <li>Review the actual dataset or document—not only the institution's home page or catalogue listing.</li>
          <li>Record publication date, retrieval date, reference period, geography, methodology, units, denominators, update frequency, reuse conditions and limitations.</li>
          <li>Validate the extracted rows and preserve the original source URL, table/page reference and any transformation.</li>
          <li>Publish only after the source, value, period and geographic scope have been reviewed.</li>
        </ol>
        <p className="muted">A source in the registry is a discovery lead. It does not mean the dataset has been acquired, checked or integrated.</p>
      </Card>
    </Section>

    <Section title="Source selection and attribution" id="sources">
      <p>We prefer original government publishers, official statistical agencies and primary research institutions. Secondary research may be used when clearly labelled and when the underlying primary data are unavailable or require independent analysis.</p>
      <p>Each observation should identify its publisher, exact source, reference period, retrieval date, geographic coverage, measurement type and limitations. An official report is attributable official evidence; it is not automatically independently corroborated.</p>
      <ul>{SOURCES.map((source) => <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer">{source.label}</a> — {source.note}</li>)}</ul>
    </Section>

    <Section title="Geographic coverage" id="geography">
      <p>We show an observation only at the geographic level supported by its source. A national value is not a state, LGA, ward, facility or community value. State comparisons must display their actual denominator and exclusions. The FCT is tracked separately where the source does so.</p>
      <p>Missing, unreviewed or unavailable data are unknown—not zero. We do not fill geographic gaps with national averages or estimates unless the source itself provides a clearly labelled estimate and method.</p>
    </Section>

    <Section title="How to read indicators" id="indicators">
      <p>Every indicator should retain its definition, unit, numerator and denominator where relevant, reference period, geography and measurement type. We distinguish measured, estimated, modelled and derived values. The date we retrieved a value is not the period it measures.</p>
      <p>Appropriation is not release; release is not expenditure; expenditure is not verified project completion or service delivery. Administrative counts, survey estimates and community reports are different evidence classes and must not be combined as if they measured the same thing.</p>
    </Section>

    <Section title="Conflicting information and corrections" id="conflicts">
      <p>When credible sources disagree, we preserve each source's value and definition, explain the difference and mark the issue unresolved until it can be reconciled. We do not silently average, select a preferred number or erase a published discrepancy.</p>
      <p>To request a correction, email <a href="mailto:iseycglobal@gmail.com?subject=Observatory%20correction%20request">iseycglobal@gmail.com</a>. Include the page or observation, the exact statement or value, the source you believe is missing or incorrect, and supporting material. A request is not an accepted correction or a promise of publication; ISEYC reviews it before changing a public record.</p>
    </Section>

    <Section title="Community records are a separate evidence stream" id="community">
      <p>Civic Mandate Nigeria owns community submissions and their publication lifecycle. The Observatory may consume only records that have been explicitly published through the authorised public interface. Private submissions and unpublished submitter information are not public evidence.</p>
      <p>Publication follows human review, but does not independently verify every reported condition. Community records are not a representative survey, do not establish prevalence or national opinion, and do not prove that an institution received, accepted or resolved a demand.</p>
      <p><a href="https://2027-street-mandate.vercel.app/methodology" target="_blank" rel="noopener noreferrer">Read Civic Mandate's publication and review methodology ↗</a></p>
    </Section>

    <Section title="What this Observatory cannot establish" id="limits">
      <ul>
        <li>It cannot infer local conditions from national aggregates or claim complete national coverage when datasets are partial.</li>
        <li>It cannot establish implementation, project completion, quality or outcomes from an announcement, budget allocation or payment record alone.</li>
        <li>It cannot turn a source catalogue into an integrated dataset or a published community report into a verified statistic.</li>
        <li>It cannot replace the original publisher, an audit, a representative survey, legal advice or on-the-ground verification.</li>
      </ul>
      <p className="muted">The source inventory and observation set change as original materials are acquired, reviewed and corrected. Always inspect the source and period attached to the specific observation.</p>
    </Section>

    <p className="muted"><Link to="/evidence">Explore published evidence</Link> · <Link to="/geography">Explore geographic coverage</Link> · <Link to="/">Return to overview</Link></p>
  </>;
}
