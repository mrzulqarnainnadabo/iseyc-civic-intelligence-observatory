import { describe, expect, it } from "vitest";
import handler from "../api/evidence/food-affordability.js";

function request(method = "GET") {
  const res = {
    statusCode: 200,
    headers: {},
    body: "",
    setHeader(name, value) { this.headers[name] = value; },
    end(body = "") { this.body = body; },
  };
  handler({ method, url: "/api/evidence/food-affordability" }, res);
  return { statusCode: res.statusCode, headers: res.headers, body: res.body ? JSON.parse(res.body) : null, raw: res.body };
}

describe("retired food affordability compatibility endpoint", () => {
  it("returns no data and directs consumers to canonical NDEO", () => {
    const response = request();
    expect(response.statusCode).toBe(410);
    expect(response.body.status).toBe("deprecated");
    expect(response.body.error).toBe("LEGACY_EVIDENCE_ROUTE_RETIRED");
    expect(response.body.records).toEqual([]);
    expect(response.body.note).toContain("/api/evidence/canonical-records?dataset=ndeo-nbs-food-affordability-2026");
    expect(response.headers["Cache-Control"]).toBe("no-store");
    expect(response.raw).not.toContain("1589.46");
  });

  it("keeps preflight and rejects writes", () => {
    expect(request("OPTIONS").statusCode).toBe(204);
    expect(request("POST").statusCode).toBe(405);
  });
});
