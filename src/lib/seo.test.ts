import { describe, expect, it } from "vitest";
import { getSeoMetadata } from "./seo";

describe("NDEO route metadata", () => {
  it("uses distinct metadata for public routes", () => {
    const home = getSeoMetadata("/");
    const education = getSeoMetadata("/departments/education");
    const health = getSeoMetadata("/departments/health");
    expect(home.indexable).toBe(true);
    expect(education.title).not.toBe(health.title);
    expect(education.description.length).toBeLessThanOrEqual(160);
    expect(health.description.length).toBeLessThanOrEqual(160);
  });
  it("keeps thin observations and unknown paths out of the index", () => {
    expect(getSeoMetadata("/observations").indexable).toBe(false);
    expect(getSeoMetadata("/not-a-route").indexable).toBe(false);
  });
  it("normalizes trailing slashes", () => {
    expect(getSeoMetadata("/evidence/").title).toBe(getSeoMetadata("/evidence").title);
  });
});
