import {
  findInvalidTrustedProxies,
  getIPFromHeader,
} from "@better-auth/core/utils/ip";

export function parseTrustedProxies(value: string | undefined): string[] {
  const entries = (value ?? "127.0.0.1")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  const invalid = findInvalidTrustedProxies(entries);

  if (invalid.length > 0) {
    throw new Error(`TRUSTED_PROXIES contains invalid entries: ${invalid.join(", ")}`);
  }

  return entries;
}

export function getTrustedProxies(): string[] {
  return parseTrustedProxies(process.env.TRUSTED_PROXIES);
}

export function getClientIp(
  headers: Headers,
  trustedProxies = getTrustedProxies(),
): string | null {
  return getIPFromHeader(headers.get("x-forwarded-for") ?? "", {
    trustedProxies,
    ipv6Subnet: 64,
  });
}
