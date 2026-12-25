import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");
const BASE = "https://iseyc-ndeo.vercel.app";
const THIS_FILE = fileURLToPath(import.meta.url);

export const ROUTES = [
  { path: "/", title: "NDEO | Nigeria Development & Evidence Observatory", description: "Explore traceable public evidence and published community records on Nigeria development. Coverage varies by source and geography.", heading: "Nigeria Development & Evidence Observatory", intro: "Explore traceable public evidence, published community records and development information from the Initiative for Sustainable Evolution for Youth and Community (ISEYC). Coverage varies by source and geography.", indexable: true },
  { path: "/evidence", title: "Public Evidence & Sources | NDEO", description: "Browse public records, indicators and source notes published by ISEYC's Nigeria Development & Evidence Observatory. Coverage varies by source.", heading: "Public Evidence & Sources", intro: "Browse public records, indicator snapshots and source notes. Each item should be read with its source, date, geography and stated limitations.", indexable: true },
  { path: "/geography", title: "Nigeria Geography & Evidence | NDEO", description: "Explore geography-linked evidence and published community records across Nigeria. Coverage varies by source and location.", heading: "Nigeria Geography & Evidence", intro: "Explore geography-linked public evidence and published community records. Geographic coverage is uneven and depends on the underlying source.", indexable: true },
  { path: "/departments", title: "Department Evidence | NDEO", description: "Explore evidence and published community records across ISEYC's Education, Health, Technology and Civic Affairs departments.", heading: "Department Evidence", intro: "Explore public evidence and published community records across ISEYC's Education and Capacity Building, Health and Well-being, Software and Technology, and Civic Affairs areas.", indexable: true },
  { path: "/departments/education", title: "Education Evidence in Nigeria | NDEO", description: "Explore public evidence and published community records related to education in Nigeria. Coverage varies by source and geography.", heading: "Education Evidence in Nigeria", intro: "Explore public evidence and published community records related to education. Records reflect available sources and are not a complete national education dataset.", indexable: true },
  { path: "/departments/health", title: "Health Evidence in Nigeria | NDEO", description: "Explore public evidence and published community records related to health in Nigeria. Coverage varies by source and geography.", heading: "Health Evidence in Nigeria", intro: "Explore public evidence and published community records related to health. Records reflect available sources and are not a complete national health dataset.", indexable: true },
  { path: "/departments/software-technology", title: "Technology Evidence in Nigeria | NDEO", description: "Explore public evidence and published community records related to software and technology in Nigeria. Coverage varies by source.", heading: "Software & Technology Evidence", intro: "Explore public evidence and published community records related to software, technology and digital innovation. Coverage varies by source.", indexable: true },
  { path: "/departments/civic", title: "Civic Affairs Evidence | NDEO", description: "Explore public evidence and published community records related to civic affairs, institutions and accountability.", heading: "Civic Affairs Evidence", intro: "Explore public evidence and published community records related to civic affairs, institutions and accountability. Read each record with its source and limitations.", indexable: true },
  { path: "/accountability", title: "Public Accountability Evidence | NDEO", description: "Explore public evidence and community records related to accountability and public institutions in Nigeria.", heading: "Public Accountability Evidence", intro: "Explore public evidence and community records relevant to accountability and public institutions. Source coverage and verification status vary.", indexable: true },
  { path: "/briefs", title: "Civic Intelligence Briefs | NDEO", description: "Read civic briefs with visible sources, geographic coverage notes and documented limitations.", heading: "Civic Intelligence Briefs", intro: "Read briefs that organize published evidence and community records with visible sources, geographic coverage notes and documented limitations.", indexable: true },
  { path: "/issues", title: "Nigeria Development Issues | NDEO", description: "Explore public-interest development issues and the evidence, sources and geographic context associated with them.", heading: "Nigeria Development Issues", intro: "Explore public-interest development issues alongside the evidence, source references and geographic context available for each topic.", indexable: true },
  { path: "/observations", title: "Community Observations | NDEO", description: "Read public community observations and their evidence status. Coverage and verification vary by source and location.", heading: "Community Observations", intro: "Community observations are limited by their available evidence and verification status. They are not a substitute for independently verified public records.", indexable: false }
];

const escapeHtml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const nav = ROUTES.filter((route) => route.indexable).map((route) => `<a href="${route.path}">${escapeHtml(route.heading)}</a>`).join("\n");

function replaceMeta(html, attribute, key, value) {
  const pattern = new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`, "i");
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `    ${tag}\n  </head>`);
}

async function main() {
  const template = await readFile(path.join(DIST, "index.html"), "utf8");
  for (const route of ROUTES) {
    let html = template.replace(/<noscript>[\\s\\S]*?<\\/noscript>/i, "");
    const canonical = BASE + (route.path === "/" ? "/" : route.path);
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);
    html = replaceMeta(html, "name", "description", route.description);
    html = replaceMeta(html, "name", "robots", route.indexable ? "index,follow,max-image-preview:large" : "noindex,follow");
    html = replaceMeta(html, "property", "og:title", route.title);
    html = replaceMeta(html, "property", "og:description", route.description);
    html = replaceMeta(html, "property", "og:url", canonical);
    html = replaceMeta(html, "name", "twitter:title", route.title);
    html = replaceMeta(html, "name", "twitter:description", route.description);
    html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/i, `<link rel="canonical" href="${canonical}" />`);
    const content = `<main class="seo-prerender"><p>NDEO · ISEYC</p><h1>${escapeHtml(route.heading)}</h1><p>${escapeHtml(route.intro)}</p><nav aria-label="Public Observatory pages">${nav}</nav><p>Coverage, verification and detail vary by source and geography. Consult the original source and the limitations shown with each record.</p></main>`;
    html = html.replace('<div id="root"></div>', `<div id="root">${content}</div>`);
    const output = route.path === "/" ? path.join(DIST, "index.html") : path.join(DIST, route.path.slice(1), "index.html");
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, html, "utf8");
  }
  console.log(`Prerendered ${ROUTES.length} route-specific NDEO HTML documents.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === THIS_FILE) await main();
