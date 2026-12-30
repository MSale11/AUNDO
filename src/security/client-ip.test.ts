import { describe, expect, it } from "vitest";
import { getClientIp, parseTrustedProxies } from "./client-ip";

describe("parseTrustedProxies", () => {
  it("uses loopback by default and parses comma-separated CIDR ranges", () => {
    expect(parseTrustedProxies(undefined)).toEqual(["127.0.0.1"]);
    expect(parseTrustedProxies("127.0.0.1, 10.0.0.0/8, ::1")).toEqual([
      "127.0.0.1",
      "10.0.0.0/8",
      "::1",
    ]);
  });

  it("rejects invalid proxy entries", () => {
    expect(() => parseTrustedProxies("127.0.0.1, not-an-ip")).toThrow(
      "TRUSTED_PROXIES contains invalid entries",
    );
  });
});

describe("getClientIp", () => {
  it("walks a forwarded chain from the right and skips trusted proxies", () => {
    const headers = new Headers({
      "x-forwarded-for": "198.51.100.10, 203.0.113.5, 127.0.0.1",
    });

    expect(
      getClientIp(headers, ["127.0.0.1", "203.0.113.0/24"]),
    ).toBe("198.51.100.10");
  });

  it("uses the rightmost untrusted address instead of a spoofed leftmost one", () => {
    const headers = new Headers({
      "x-forwarded-for": "192.0.2.1, 198.51.100.10, 127.0.0.1",
    });

    expect(getClientIp(headers, ["127.0.0.1"])).toBe("198.51.100.10");
  });

  it("rejects ambiguous or invalid forwarded chains", () => {
    expect(
      getClientIp(
        new Headers({ "x-forwarded-for": "192.0.2.1, 198.51.100.10" }),
        [],
      ),
    ).toBeNull();
    expect(
      getClientIp(new Headers({ "x-forwarded-for": "invalid" }), [
        "127.0.0.1",
      ]),
    ).toBeNull();
    expect(
      getClientIp(new Headers({ "x-forwarded-for": "127.0.0.1" }), [
        "127.0.0.1",
      ]),
    ).toBeNull();
  });

  it("normalizes IPv6 clients to their /64 subnet", () => {
    const first = getClientIp(
      new Headers({ "x-forwarded-for": "2001:db8:1:2:aaaa::1" }),
      ["127.0.0.1"],
    );
    const second = getClientIp(
      new Headers({ "x-forwarded-for": "2001:db8:1:2:bbbb::2" }),
      ["127.0.0.1"],
    );

    expect(first).toBe("2001:0db8:0001:0002:0000:0000:0000:0000");
    expect(second).toBe(first);
  });
});
