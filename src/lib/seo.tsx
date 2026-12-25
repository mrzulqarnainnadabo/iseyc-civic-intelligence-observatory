import { useEffect } from "react";

export type PageSeo = { title: string; description: string; indexable: boolean };

const ROUTE_SEO: Record<string, PageSeo> = {
  "/": { title: "NDEO | Nigeria Development & Evidence Observatory", description: "Explore traceable public evidence and published community records on Nigeria development. Coverage varies by source and geography.", indexable: true },
  "/evidence": { title: "Public Evidence & Sources | NDEO", description: "Browse source-linked evidence, public records and indicator snapshots used by the Nigeria Development & Evidence Observatory.", indexable: true },
  "/observations": { title: "Community Observations | NDEO", description: "Read public community observations and their evidence status. Coverage and verification vary by source and location.", indexable: false },
  "/geography": { title: "Nigeria Geography & Evidence | NDEO", description: "Explore geography-linked public evidence and community records across Nigeria. Coverage varies by source and location.", indexable: true },
  "/departments": { title: "Department Evidence | NDEO", description: "Explore public evidence and published community records across ISEYC departments.", indexable: true },
  "/departments/education": { title: "Education Evidence in Nigeria | NDEO", description: "Explore public evidence and published community records related to education in Nigeria. Coverage varies by source.", indexable: true },
  "/departments/health": { title: "Health Evidence in Nigeria | NDEO", description: "Explore public evidence and published community records related to health in Nigeria. Coverage varies by source.", indexable: true },
  "/departments/software-technology": { title: "Technology Evidence in Nigeria | NDEO", description: "Explore public evidence and community records related to software, technology and innovation in Nigeria.", indexable: true },
  "/departments/civic": { title: "Civic Affairs Evidence | NDEO", description: "Explore public evidence and community records related to civic affairs, institutions and accountability.", indexable: true },
  "/accountability": { title: "Public Accountability Evidence | NDEO", description: "Explore public evidence, community records and accountability information. Sources and geographic coverage vary.", indexable: true },
  "/briefs": { title: "Civic Intelligence Briefs | NDEO", description: "Read civic briefs with visible sources, geographic coverage notes and documented limitations.", indexable: true },
  "/issues": { title: "Nigeria Development Issues | NDEO", description: "Explore public-interest development issues and the evidence, sources and geographic context associated with them.", indexable: true }
};

export function getSeoMetadata(pathname: string): PageSeo {
  const path = pathname.replace(/\/+$/, "") || "/";
  return ROUTE_SEO[path] ?? { title: "Page not found | NDEO", description: "The requested Observatory page could not be found.", indexable: false };
}

function setMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>("meta[" + attribute + "=\"" + key + "\"]");
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

export function SeoMetadata({ pathname }: { pathname: string }) {
  useEffect(() => {
    const normalizedPath = pathname.replace(/\\/+$/, "") || "/";
    const metadata = getSeoMetadata(normalizedPath);
    const canonical = new URL(normalizedPath, window.location.origin).toString();
    document.title = metadata.title;
    setMeta("name", "description", metadata.description);
    setMeta("name", "robots", metadata.indexable ? "index,follow,max-image-preview:large" : "noindex,follow");
    setMeta("property", "og:title", metadata.title);
    setMeta("property", "og:description", metadata.description);
    setMeta("property", "og:url", canonical);
    setMeta("name", "twitter:title", metadata.title);
    setMeta("name", "twitter:description", metadata.description);
    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical;
  }, [pathname]);
  return null;
}
