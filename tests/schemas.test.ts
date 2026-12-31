import { describe, expect, it } from "vitest";
import { LoginSchema, RegisterSchema } from "../src/schemas";

describe("schemas", () => {
  it("normalizes email addresses", () => {
    const result = LoginSchema.parse({ email: "  Some.One@Example.COM ", password: "x" });
    expect(result.email).toBe("some.one@example.com");
  });

  it("rejects passwords bcrypt would truncate", () => {
    const user = { email: "a@example.com", name: "A" };
    expect(RegisterSchema.safeParse({ ...user, password: "x".repeat(72) }).success).toBe(true);
    expect(RegisterSchema.safeParse({ ...user, password: "x".repeat(73) }).success).toBe(false);
  });
});
