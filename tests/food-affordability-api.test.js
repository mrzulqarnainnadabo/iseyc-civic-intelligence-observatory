import { describe, expect, it } from "vitest";
import handler from "../api/evidence/food-affordability.js";

function request(url = "/api/evidence/food-affordability", method = "GET") {
  const res = {
    statusCode: 200,
    headers: {},
    body: "",
    setHeader(name, value) { this.headers[name] = value; },
    end(body = "") { this.body = body; },
  };
  handler({ method, url }, res);
  return { statusCode: res.statusCode, headers: res.headers, body: res.body ? JSON.parse(res.body) : null };
}

describe("NBS food affordability endpoint", () => {
  it("returns the independently extracted CoHD and Food Price Watch tables", () => {
    const response = request();
    expect(response.statusCode).toBe(200);
    expect(response.body.contractVersion).toBe("1.0.0");
    expect(response.body.status).toBe("curated");
    expect(response.body.source).toBe("iseyc-observatory-nbs-food-affordability-v1");
    expect(response.body.data.cohd.stateAverages).toHaveLength(37);
    expect(response.body.data.cohd.urbanRural).toHaveLength(37);
    expect(response.body.data.cohd.zonalAverages).toHaveLength(6);
    expect(response.body.data.foodPriceWatch.items).toHaveLength(42);
    expect(response.body.data.foodPriceWatch.zonalPrices).toHaveLength(42);
  });

  it("preserves the first NBS commodity row and maps every item to a zone row", () => {
    const data = request().body.data.foodPriceWatch;
    expect(data.items[0].item).toBe("Agric hen eggs,");
    expect(data.items.every((item) => data.zonalPrices.some((zone) => zone.item === item.item))).toBe(true);
    expect(data.zonalPrices.find((row) => row.item === "Smoked fish (Mackerel)").sourceItemLabel).toBe("Smoked fish");
  });

  it("returns verified source hashes and the expected headline CoHD value", () => {
    const data = request().body.data;
    expect(data.cohd.nationalAverageNairaPerAdultDay).toBeCloseTo(1589.4645300175655, 6);
    for (const source of Object.values(data.sources)) {
      expect(source.archiveSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(source.workbookSha256).toMatch(/^[a-f0-9]{64}$/);
    }
  });

  it("handles preflight, rejects unsupported methods and sets public response headers", () => {
    const response = request();
    expect(response.headers["Access-Control-Allow-Origin"]).toBe("*");
    expect(response.headers["Cache-Control"]).toContain("s-maxage=3600");
    expect(request("/api/evidence/food-affordability", "POST").statusCode).toBe(405);
    expect(request("/api/evidence/food-affordability", "OPTIONS").statusCode).toBe(204);
  });
});
