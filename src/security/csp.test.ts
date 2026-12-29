import { describe, expect, it } from "vitest";
import { buildContentSecurityPolicy } from "./csp";

describe("content security policy", () => {
  it("uses a request nonce and strict dynamic scripts in production", () => {
    const csp = buildContentSecurityPolicy("abc123_-", false);

    expect(csp).toContain("script-src 'self' 'nonce-abc123_-' 'strict-dynamic'");
    expect(csp).toContain("style-src 'self' 'nonce-abc123_-'");
    expect(csp).toContain("connect-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");
  });

  it("allows only the documented development exceptions", () => {
    const csp = buildContentSecurityPolicy("development1", true);

    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
    expect(csp).toContain("script-src 'self' 'nonce-development1' 'strict-dynamic'");
  });

  it("rejects invalid nonce characters", () => {
    expect(() => buildContentSecurityPolicy("bad<nonce>", false)).toThrow(
      "invalid characters",
    );
  });
});
