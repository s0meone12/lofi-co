import { describe, expect, it } from "vitest";
import { clientIp, rateLimit } from "../src/lib/rate-limit";

describe("rateLimit", () => {
  it("blocks past the limit and allows again after the window", () => {
    expect(rateLimit("a", 2, 1000, 0)).toBe(true);
    expect(rateLimit("a", 2, 1000, 10)).toBe(true);
    expect(rateLimit("a", 2, 1000, 20)).toBe(false);
    expect(rateLimit("a", 2, 1000, 1001)).toBe(true);
  });

  it("counts keys separately", () => {
    expect(rateLimit("b", 1, 1000, 0)).toBe(true);
    expect(rateLimit("c", 1, 1000, 0)).toBe(true);
  });
});

describe("clientIp", () => {
  it("uses the first forwarded address", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
