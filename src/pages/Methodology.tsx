import { Link } from 'react-router-dom';
import { PageHeader, Section, Card } from '../design/layout';

const principles = [
  ['Source first', 'Every published observation must point to an identifiable publisher and original source. A source registry entry is a discovery lead, not evidence that a dataset has been acquired.'],
  ['Keep the period visible', 'Record the publication or retrieval date separately from the period measured. A recent webpage can contain an older observation.'],
  ['Respect geography', 'Label evidence at the geography actually supported by the source. National aggregates do not establish state, LGA, ward, facility or community conditions.'],
  ['Preserve the method', 'Keep the unit, denominator, definition, reference period and known limitations with the observation. Do not compare measures with different definitions as if they were the same.'],
  ['Show what is unknown', 'Empty, missing, stale, partial, unavailable and invalid are different states. Missing information is not zero and must not be silently filled with an estimate.'],
  ['Separate reporting from outcomes', 'An announcement is not implementation; an allocation is not expenditure; expenditure is not verified delivery; and delivery is not automatically an improved outcome.'],
];

export default function Methodology() {
  return <>
    <PageHeader title="How the evidence is built" lead="Public methodology · Nigeria Development & Evidence Observatory">
      <p>ISEYC documents what a source says, what the evidence can support, and what remains uncertain. The Observatory is an early-stage public-interest evidence workspace — not a national statistics office, representative survey or government performance regulator.</p>
    </PageHeader>

    <Section title="Our evidence rules" note="Applied across sectors and departments">
      <div className="workspace-grid">
        {principles.map(([title, body], index) => <Card key={title} title={'0' + (index + 1) + ' · ' + title}><p>{body}</p></Card>)}
      </div>
    </Section>

    <Section title="From source to published observation" note="A source is not automatically an integrated dataset">
      <ol className="method-steps">
        <li><strong>Discover.</strong> Identify the original publisher and locate the dataset, report, official notice or public record.</li>
        <li><strong>Assess access.</strong> Record whether the material is structured, a public document, authenticated, request-only, catalogue-only or not confirmed.</li>
        <li><strong>Extract and validate.</strong> Preserve the source's exact measure, unit, period, geography, denominator and definitions. Check totals, duplicates and internal consistency.</li>
        <li><strong>Classify.</strong> Distinguish official-source reporting, published research, independently corroborated material and community reports. Keep disputed or insufficient evidence visible as such.</li>
        <li><strong>Publish with limits.</strong> Show attribution, reference period, geographic scope, retrieval or review date, limitations and a link to the original source.</li>
        <li><strong>Correct and version.</strong> Record corrections and material revisions; do not silently replace a disputed value or erase its provenance.</li>
      </ol>
    </Section>

    <Section title="Coverage and what it means" note="Coverage is dataset-specific">
      <p>The national source registry is a catalogue of assessed source leads. It is not a count of integrated datasets. Current state-budget source discovery is incomplete: the 12 November 2026 review located 15 official state portals and three additional official state budget documents; 18 states remained unreviewed. These are source-discovery results, not a claim that the other states lack data.</p>
      <p>Published comparative sources also have different denominators: the reviewed Agora Policy 2025 analysis covers 35 states; BudgIT H1 2026 revenue and health comparisons cover 34 states; fiscal-information scores cover all 36 states. The FCT is tracked separately. Every comparison must retain its own coverage and exclusions.</p>
      <p>Read the <a href="https://github.com/mrzulqarnainnadabo/iseyc-civic-intelligence-observatory/blob/main/docs/NATIONAL-SOURCE-READINESS-2026-11.md" target="_blank" rel="noopener noreferrer">national source-readiness assessment</a> and <a href="https://github.com/mrzulqarnainnadabo/iseyc-civic-intelligence-observatory/blob/main/docs/STATE-BUDGET-SOURCE-READINESS-2026-11.md" target="_blank" rel="noopener noreferrer">state-budget source review</a> for dataset-level detail.</p>
    </Section>

    <Section title="How we handle conflict and uncertainty">
      <p>When credible sources disagree, we preserve the publisher, value, period and definition for each source, explain the discrepancy and identify what would resolve it. We do not average conflicting figures or select a preferred value without a documented basis. Where an official source cannot be accessed or a denominator is unclear, the observation remains unavailable, partial or under review.</p>
      <p>Published community records and community observations are separate evidence streams. Publication means the record passed the relevant human-review gate; it does not establish that the underlying claim is independently verified or representative of public opinion. Personal or private submission information is not part of the public evidence feed.</p>
    </Section>

    <Section title="What the Observatory cannot establish">
      <ul className="method-list">
        <li>It cannot infer local conditions from national or state aggregates.</li>
        <li>It cannot establish that a budget allocation was spent or that spending produced a service outcome.</li>
        <li>It cannot treat a community submission as a representative survey or prevalence estimate.</li>
        <li>It cannot determine legal responsibility from a named office in a community report alone.</li>
        <li>It cannot treat an AI-generated brief as an institutional finding or approved decision.</li>
      </ul>
    </Section>

    <Section title="Corrections and questions">
      <p>Corrections should identify the affected observation or source, the specific issue, and the original material that supports the correction. ISEYC should preserve the prior version and record the review decision where a material correction is accepted.</p>
      <p>For source or methodology questions, contact <a href="mailto:iseycglobal@gmail.com">iseycglobal@gmail.com</a>.</p>
      <p><Link to="/evidence">Explore published evidence</Link> · <Link to="/">Return to the Observatory</Link></p>
    </Section>
  </>;
}
