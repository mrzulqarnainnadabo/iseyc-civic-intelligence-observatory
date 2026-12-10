import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("ISEYC institutional brand", () => {
  it("uses the supplied seal in the approved full wordmark and Observatory shell", () => {
    const wordmark = readFileSync("public/iseyc-wordmark.svg", "utf8");
    const seal = readFileSync("public/iseyc-seal.svg", "utf8");
    const shell = readFileSync("src/design/layout.tsx", "utf8");
    const overview = readFileSync("src/pages/Overview.tsx", "utf8");
    const html = readFileSync("index.html", "utf8");
    const readme = readFileSync("README.md", "utf8");
    const guide = readFileSync("docs/ISEYC-BRAND-SYSTEM.md", "utf8");
    const architecture = readFileSync("public/iseyc-system-architecture.svg", "utf8");
    expect(wordmark).toContain('href="data:image/png;base64,');
    expect(wordmark).toContain("Empowering Youth, Shaping Communities");
    expect(seal).toContain("ISEYC official seal");
    expect(shell).toContain('src="/iseyc-wordmark.svg"');
    expect(shell).toContain("Nigeria Development &amp; Evidence Observatory");
    expect(overview).toContain("Understand Nigeria. Examine the evidence. Follow the changes.");
    expect(html).toContain("<title>Nigeria Development & Evidence Observatory | ISEYC</title>");
    expect(html).toContain('"name": "Nigeria Development & Evidence Observatory"');
    expect(html).toContain("/iseyc-wordmark.svg");
    expect(readme).toContain("# Nigeria Development & Evidence Observatory");
    expect(readme).toContain("Nigeria Development & Evidence Observatory | Public evidence catalogue");
    expect(guide).toContain("The supplied official seal is the source of truth");
    for (const label of ["Civic Mandate", "Intelligence Observatory", "Civic Brain", "Education", "Health", "Software", "Civic Department", "Digital Operations Centre"]) expect(architecture).toContain(label);
  });
});
