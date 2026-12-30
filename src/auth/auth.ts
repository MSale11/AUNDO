import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";
import { getAppUrl } from "@/payments/config";
import { getTrustedProxies } from "@/security/client-ip";

const appUrl = getAppUrl();

export const auth = betterAuth({
  appName: "Sale’s FCE",
  baseURL: appUrl,
  trustedOrigins: [appUrl],
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  rateLimit: {
    enabled: true,
    storage: "memory",
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
    },
  },
  advanced: {
    ipAddress: {
      trustedProxies: getTrustedProxies(),
      ipv6Subnet: 64,
    },
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    requireEmailVerification: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
});
