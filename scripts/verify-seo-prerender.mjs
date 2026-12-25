import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.join(process.cwd(), "dist");
const checks = [
  ["/", "NDEO | Nigeria Development &amp; Evidence Observatory", "index,follow", "Nigeria Development &amp; Evidence Observatory"],
  ["/evidence", "Public Evidence &amp; Sources | NDEO", "index,follow", "Public Evidence &amp; Sources"],
  ["/departments/education", "Education Evidence in Nigeria | NDEO", "index,follow", "Education Evidence in Nigeria"],
  ["/observations", "Community Observations | NDEO", "noindex,follow", "Community Observations"],
];
for (const [route, title, robots, heading] of checks) {
  const file = route === "/" ? path.join(root, "index.html") : path.join(root, route.slice(1), "index.html");
  const html = await readFile(file, "utf8");
  assert.ok(html.includes(`<title>${title}</title>`), route + " title");
  assert.ok(html.includes(`name="robots" content="${robots}`), route + " robots policy");
  assert.ok(html.includes(`<h1>${heading}</h1>`), route + " prerendered H1");
  assert.ok(html.includes('rel="canonical"'), route + " canonical");
}
console.log("NDEO route-specific static HTML, canonical and noindex checks passed.");
