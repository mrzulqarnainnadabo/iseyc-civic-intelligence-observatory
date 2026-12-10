import assert from 'node:assert/strict';
import fs from 'node:fs';

const route = fs.readFileSync('src/main.tsx', 'utf8');
const layout = fs.readFileSync('src/design/layout.tsx', 'utf8');
const page = fs.readFileSync('src/pages/Methodology.tsx', 'utf8');

assert.match(route, /path="methodology" element={<Methodology \/>}/);
assert.match(layout, /to: '\/methodology', label: 'Methodology'/);
for (const section of ['How evidence enters the Observatory', 'Source selection and attribution', 'Geographic coverage', 'How to read indicators', 'Conflicting information and corrections', 'Community records are a separate evidence stream', 'What this Observatory cannot establish']) {
  assert.ok(page.includes(section), 'missing methodology section: ' + section);
}
assert.match(page, /unknown—not zero/);
assert.match(page, /iseycglobal@gmail\.com/);
assert.match(page, /2027-street-mandate\.vercel\.app\/methodology/);
assert.match(page, /hfr\.fmohconnect\.gov\.ng\/developers/);
assert.match(page, /fmohconnect\.gov\.ng\/msdat/);
assert.match(page, /fmohconnect\.gov\.ng\/nhmis-annual-reports/);
assert.match(page, /nascp\.gov\.ng\/data-and-dashboards/);
console.log('Public methodology route, content and correction path checks passed.');
